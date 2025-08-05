from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Union
import uuid
from datetime import datetime, timedelta
import jwt
from passlib.hash import bcrypt
from enum import Enum


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT configuration
JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key')
JWT_ALGORITHM = 'HS256'
JWT_EXPIRATION_HOURS = 24

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Security
security = HTTPBearer()

# Enums
class UserType(str, Enum):
    CUSTOMER = "customer"
    STORE_OWNER = "store_owner"

class OrderStatus(str, Enum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    PREPARING = "preparing"
    OUT_FOR_DELIVERY = "out_for_delivery"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"

# Pydantic Models
class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    name: str
    phone: str
    user_type: UserType
    password_hash: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    is_active: bool = True

class UserCreate(BaseModel):
    email: EmailStr
    name: str
    phone: str
    password: str
    user_type: UserType

class UserLogin(BaseModel):
    email: EmailStr
    password: str
    user_type: UserType

class Store(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    owner_id: str
    name: str
    description: str
    address: str
    phone: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)

class StoreCreate(BaseModel):
    name: str
    description: str
    address: str
    phone: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class MenuItem(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    store_id: str
    name: str
    description: str
    price: float
    image_url: Optional[str] = None
    is_available: bool = True
    category: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

class MenuItemCreate(BaseModel):
    name: str
    description: str
    price: float
    image_url: Optional[str] = None
    category: str

class OrderItem(BaseModel):
    menu_item_id: str
    quantity: int
    price: float

class Order(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    customer_id: str
    store_id: str
    items: List[OrderItem]
    total_amount: float
    status: OrderStatus = OrderStatus.PENDING
    delivery_address: str
    delivery_latitude: Optional[float] = None
    delivery_longitude: Optional[float] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    estimated_delivery: Optional[datetime] = None

class OrderCreate(BaseModel):
    store_id: str
    items: List[OrderItem]
    delivery_address: str
    delivery_latitude: Optional[float] = None
    delivery_longitude: Optional[float] = None

class Token(BaseModel):
    access_token: str
    token_type: str

# Utility functions
def hash_password(password: str) -> str:
    return bcrypt.hash(password)

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.verify(password, hashed)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(hours=JWT_EXPIRATION_HOURS)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id: str = payload.get("sub")
        user_type: str = payload.get("user_type")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        return {"user_id": user_id, "user_type": user_type}
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

# Authentication endpoints
@api_router.post("/auth/register", response_model=Token)
async def register(user_data: UserCreate):
    # Check if user already exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create new user
    user_dict = user_data.dict()
    user_dict["password_hash"] = hash_password(user_data.password)
    del user_dict["password"]
    
    user = User(**user_dict)
    await db.users.insert_one(user.dict())
    
    # Create access token
    access_token = create_access_token({
        "sub": user.id,
        "user_type": user.user_type.value
    })
    
    return {"access_token": access_token, "token_type": "bearer"}

@api_router.post("/auth/login", response_model=Token)
async def login(user_data: UserLogin):
    # Find user by email and type
    user_doc = await db.users.find_one({
        "email": user_data.email,
        "user_type": user_data.user_type.value
    })
    
    if not user_doc:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    user = User(**user_doc)
    
    # Verify password
    if not verify_password(user_data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Create access token
    access_token = create_access_token({
        "sub": user.id,
        "user_type": user.user_type.value
    })
    
    return {"access_token": access_token, "token_type": "bearer"}

# Store endpoints
@api_router.post("/stores", response_model=Store)
async def create_store(store_data: StoreCreate, token_data: dict = Depends(verify_token)):
    if token_data["user_type"] != UserType.STORE_OWNER.value:
        raise HTTPException(status_code=403, detail="Only store owners can create stores")
    
    store_dict = store_data.dict()
    store_dict["owner_id"] = token_data["user_id"]
    
    store = Store(**store_dict)
    await db.stores.insert_one(store.dict())
    return store

@api_router.get("/stores", response_model=List[Store])
async def get_stores():
    stores = await db.stores.find({"is_active": True}).to_list(1000)
    return [Store(**store) for store in stores]

@api_router.get("/stores/{store_id}", response_model=Store)
async def get_store(store_id: str):
    store_doc = await db.stores.find_one({"id": store_id, "is_active": True})
    if not store_doc:
        raise HTTPException(status_code=404, detail="Store not found")
    return Store(**store_doc)

@api_router.get("/stores/owner/{owner_id}", response_model=List[Store])
async def get_stores_by_owner(owner_id: str, token_data: dict = Depends(verify_token)):
    if token_data["user_id"] != owner_id and token_data["user_type"] != UserType.STORE_OWNER.value:
        raise HTTPException(status_code=403, detail="Access denied")
    
    stores = await db.stores.find({"owner_id": owner_id, "is_active": True}).to_list(1000)
    return [Store(**store) for store in stores]

# Menu endpoints
@api_router.post("/stores/{store_id}/menu", response_model=MenuItem)
async def create_menu_item(store_id: str, item_data: MenuItemCreate, token_data: dict = Depends(verify_token)):
    if token_data["user_type"] != UserType.STORE_OWNER.value:
        raise HTTPException(status_code=403, detail="Only store owners can add menu items")
    
    # Verify store ownership
    store = await db.stores.find_one({"id": store_id, "owner_id": token_data["user_id"]})
    if not store:
        raise HTTPException(status_code=404, detail="Store not found or not owned by you")
    
    item_dict = item_data.dict()
    item_dict["store_id"] = store_id
    
    menu_item = MenuItem(**item_dict)
    await db.menu_items.insert_one(menu_item.dict())
    return menu_item

@api_router.get("/stores/{store_id}/menu", response_model=List[MenuItem])
async def get_menu(store_id: str):
    items = await db.menu_items.find({"store_id": store_id, "is_available": True}).to_list(1000)
    return [MenuItem(**item) for item in items]

# Order endpoints
@api_router.post("/orders", response_model=Order)
async def create_order(order_data: OrderCreate, token_data: dict = Depends(verify_token)):
    if token_data["user_type"] != UserType.CUSTOMER.value:
        raise HTTPException(status_code=403, detail="Only customers can place orders")
    
    # Calculate total amount
    total_amount = sum(item.quantity * item.price for item in order_data.items)
    
    order_dict = order_data.dict()
    order_dict["customer_id"] = token_data["user_id"]
    order_dict["total_amount"] = total_amount
    order_dict["estimated_delivery"] = datetime.utcnow() + timedelta(minutes=30)
    
    order = Order(**order_dict)
    await db.orders.insert_one(order.dict())
    return order

@api_router.get("/orders/customer", response_model=List[Order])
async def get_customer_orders(token_data: dict = Depends(verify_token)):
    if token_data["user_type"] != UserType.CUSTOMER.value:
        raise HTTPException(status_code=403, detail="Only customers can view their orders")
    
    orders = await db.orders.find({"customer_id": token_data["user_id"]}).to_list(1000)
    return [Order(**order) for order in orders]

@api_router.get("/orders/store/{store_id}", response_model=List[Order])
async def get_store_orders(store_id: str, token_data: dict = Depends(verify_token)):
    if token_data["user_type"] != UserType.STORE_OWNER.value:
        raise HTTPException(status_code=403, detail="Only store owners can view store orders")
    
    # Verify store ownership
    store = await db.stores.find_one({"id": store_id, "owner_id": token_data["user_id"]})
    if not store:
        raise HTTPException(status_code=404, detail="Store not found or not owned by you")
    
    orders = await db.orders.find({"store_id": store_id}).to_list(1000)
    return [Order(**order) for order in orders]

@api_router.patch("/orders/{order_id}/status")
async def update_order_status(order_id: str, status: OrderStatus, token_data: dict = Depends(verify_token)):
    if token_data["user_type"] != UserType.STORE_OWNER.value:
        raise HTTPException(status_code=403, detail="Only store owners can update order status")
    
    result = await db.orders.update_one(
        {"id": order_id},
        {"$set": {"status": status.value}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    
    return {"message": "Order status updated successfully"}

@api_router.get("/orders/{order_id}", response_model=Order)
async def get_order(order_id: str, token_data: dict = Depends(verify_token)):
    order_doc = await db.orders.find_one({"id": order_id})
    if not order_doc:
        raise HTTPException(status_code=404, detail="Order not found")
    
    order = Order(**order_doc)
    
    # Check if user can access this order
    if token_data["user_type"] == UserType.CUSTOMER.value and order.customer_id != token_data["user_id"]:
        raise HTTPException(status_code=403, detail="Access denied")
    elif token_data["user_type"] == UserType.STORE_OWNER.value:
        # Verify store ownership
        store = await db.stores.find_one({"id": order.store_id, "owner_id": token_data["user_id"]})
        if not store:
            raise HTTPException(status_code=403, detail="Access denied")
    
    return order

# User profile endpoint
@api_router.get("/auth/me")
async def get_current_user(token_data: dict = Depends(verify_token)):
    user_doc = await db.users.find_one({"id": token_data["user_id"]})
    if not user_doc:
        raise HTTPException(status_code=404, detail="User not found")
    
    user = User(**user_doc)
    # Remove password hash from response
    user_dict = user.dict()
    del user_dict["password_hash"]
    return user_dict

# Health check
@api_router.get("/")
async def root():
    return {"message": "Delivery App API", "status": "healthy"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()