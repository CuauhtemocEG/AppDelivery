import requests
import sys
import json
from datetime import datetime

class DeliveryAppAPITester:
    def __init__(self, base_url="https://d389ebba-ad6f-4819-a776-476a2f9d2d58.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.customer_token = None
        self.store_owner_token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.customer_id = None
        self.store_owner_id = None
        self.store_id = None
        self.menu_item_id = None
        self.order_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, token=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        if token:
            headers['Authorization'] = f'Bearer {token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PATCH':
                response = requests.patch(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    if isinstance(response_data, dict) and len(str(response_data)) < 500:
                        print(f"   Response: {response_data}")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_health_check(self):
        """Test API health check"""
        success, response = self.run_test(
            "API Health Check",
            "GET",
            "",
            200
        )
        return success

    def test_customer_registration(self):
        """Test customer registration"""
        customer_data = {
            "email": "customer@test.com",
            "name": "Test Customer",
            "phone": "+1234567890",
            "password": "test123",
            "user_type": "customer"
        }
        
        success, response = self.run_test(
            "Customer Registration",
            "POST",
            "auth/register",
            200,
            data=customer_data
        )
        
        if success and 'access_token' in response:
            self.customer_token = response['access_token']
            return True
        return False

    def test_store_owner_registration(self):
        """Test store owner registration"""
        owner_data = {
            "email": "owner@test.com",
            "name": "Test Store Owner",
            "phone": "+1234567891",
            "password": "test123",
            "user_type": "store_owner"
        }
        
        success, response = self.run_test(
            "Store Owner Registration",
            "POST",
            "auth/register",
            200,
            data=owner_data
        )
        
        if success and 'access_token' in response:
            self.store_owner_token = response['access_token']
            return True
        return False

    def test_customer_login(self):
        """Test customer login"""
        login_data = {
            "email": "customer@test.com",
            "password": "test123",
            "user_type": "customer"
        }
        
        success, response = self.run_test(
            "Customer Login",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        
        if success and 'access_token' in response:
            self.customer_token = response['access_token']
            return True
        return False

    def test_store_owner_login(self):
        """Test store owner login"""
        login_data = {
            "email": "owner@test.com",
            "password": "test123",
            "user_type": "store_owner"
        }
        
        success, response = self.run_test(
            "Store Owner Login",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        
        if success and 'access_token' in response:
            self.store_owner_token = response['access_token']
            return True
        return False

    def test_get_current_user(self, user_type):
        """Test getting current user info"""
        token = self.customer_token if user_type == "customer" else self.store_owner_token
        
        success, response = self.run_test(
            f"Get Current User ({user_type})",
            "GET",
            "auth/me",
            200,
            token=token
        )
        
        if success and 'id' in response:
            if user_type == "customer":
                self.customer_id = response['id']
            else:
                self.store_owner_id = response['id']
            return True
        return False

    def test_create_store(self):
        """Test creating a store"""
        store_data = {
            "name": "Test Restaurant",
            "description": "A test restaurant for delivery",
            "address": "123 Test Street, Test City",
            "phone": "+1234567892",
            "latitude": 40.7128,
            "longitude": -74.0060
        }
        
        success, response = self.run_test(
            "Create Store",
            "POST",
            "stores",
            200,
            data=store_data,
            token=self.store_owner_token
        )
        
        if success and 'id' in response:
            self.store_id = response['id']
            return True
        return False

    def test_get_stores(self):
        """Test getting all stores"""
        success, response = self.run_test(
            "Get All Stores",
            "GET",
            "stores",
            200
        )
        return success

    def test_get_store_by_id(self):
        """Test getting a specific store"""
        if not self.store_id:
            print("❌ Skipping - No store ID available")
            return False
            
        success, response = self.run_test(
            "Get Store by ID",
            "GET",
            f"stores/{self.store_id}",
            200
        )
        return success

    def test_get_stores_by_owner(self):
        """Test getting stores by owner"""
        if not self.store_owner_id:
            print("❌ Skipping - No store owner ID available")
            return False
            
        success, response = self.run_test(
            "Get Stores by Owner",
            "GET",
            f"stores/owner/{self.store_owner_id}",
            200,
            token=self.store_owner_token
        )
        return success

    def test_create_menu_item(self):
        """Test creating a menu item"""
        if not self.store_id:
            print("❌ Skipping - No store ID available")
            return False
            
        menu_item_data = {
            "name": "Test Burger",
            "description": "A delicious test burger",
            "price": 12.99,
            "category": "Main Course",
            "image_url": "https://example.com/burger.jpg"
        }
        
        success, response = self.run_test(
            "Create Menu Item",
            "POST",
            f"stores/{self.store_id}/menu",
            200,
            data=menu_item_data,
            token=self.store_owner_token
        )
        
        if success and 'id' in response:
            self.menu_item_id = response['id']
            return True
        return False

    def test_get_menu(self):
        """Test getting store menu"""
        if not self.store_id:
            print("❌ Skipping - No store ID available")
            return False
            
        success, response = self.run_test(
            "Get Store Menu",
            "GET",
            f"stores/{self.store_id}/menu",
            200
        )
        return success

    def test_create_order(self):
        """Test creating an order"""
        if not self.store_id or not self.menu_item_id:
            print("❌ Skipping - No store ID or menu item ID available")
            return False
            
        order_data = {
            "store_id": self.store_id,
            "items": [
                {
                    "menu_item_id": self.menu_item_id,
                    "quantity": 2,
                    "price": 12.99
                }
            ],
            "delivery_address": "456 Customer Street, Customer City",
            "delivery_latitude": 40.7589,
            "delivery_longitude": -73.9851
        }
        
        success, response = self.run_test(
            "Create Order",
            "POST",
            "orders",
            200,
            data=order_data,
            token=self.customer_token
        )
        
        if success and 'id' in response:
            self.order_id = response['id']
            return True
        return False

    def test_get_customer_orders(self):
        """Test getting customer orders"""
        success, response = self.run_test(
            "Get Customer Orders",
            "GET",
            "orders/customer",
            200,
            token=self.customer_token
        )
        return success

    def test_get_store_orders(self):
        """Test getting store orders"""
        if not self.store_id:
            print("❌ Skipping - No store ID available")
            return False
            
        success, response = self.run_test(
            "Get Store Orders",
            "GET",
            f"orders/store/{self.store_id}",
            200,
            token=self.store_owner_token
        )
        return success

    def test_get_order_by_id(self):
        """Test getting order by ID"""
        if not self.order_id:
            print("❌ Skipping - No order ID available")
            return False
            
        success, response = self.run_test(
            "Get Order by ID",
            "GET",
            f"orders/{self.order_id}",
            200,
            token=self.customer_token
        )
        return success

    def test_update_order_status(self):
        """Test updating order status"""
        if not self.order_id:
            print("❌ Skipping - No order ID available")
            return False
            
        success, response = self.run_test(
            "Update Order Status",
            "PATCH",
            f"orders/{self.order_id}/status?status=confirmed",
            200,
            token=self.store_owner_token
        )
        return success

def main():
    print("🚀 Starting Delivery App API Tests")
    print("=" * 50)
    
    tester = DeliveryAppAPITester()
    
    # Test sequence
    tests = [
        ("Health Check", tester.test_health_check),
        ("Customer Registration", tester.test_customer_registration),
        ("Store Owner Registration", tester.test_store_owner_registration),
        ("Customer Login", tester.test_customer_login),
        ("Store Owner Login", tester.test_store_owner_login),
        ("Get Current User (Customer)", lambda: tester.test_get_current_user("customer")),
        ("Get Current User (Store Owner)", lambda: tester.test_get_current_user("store_owner")),
        ("Create Store", tester.test_create_store),
        ("Get All Stores", tester.test_get_stores),
        ("Get Store by ID", tester.test_get_store_by_id),
        ("Get Stores by Owner", tester.test_get_stores_by_owner),
        ("Create Menu Item", tester.test_create_menu_item),
        ("Get Store Menu", tester.test_get_menu),
        ("Create Order", tester.test_create_order),
        ("Get Customer Orders", tester.test_get_customer_orders),
        ("Get Store Orders", tester.test_get_store_orders),
        ("Get Order by ID", tester.test_get_order_by_id),
        ("Update Order Status", tester.test_update_order_status),
    ]
    
    # Run all tests
    for test_name, test_func in tests:
        try:
            test_func()
        except Exception as e:
            print(f"❌ {test_name} failed with exception: {str(e)}")
    
    # Print final results
    print("\n" + "=" * 50)
    print(f"📊 Final Results:")
    print(f"   Tests Run: {tester.tests_run}")
    print(f"   Tests Passed: {tester.tests_passed}")
    print(f"   Tests Failed: {tester.tests_run - tester.tests_passed}")
    print(f"   Success Rate: {(tester.tests_passed/tester.tests_run*100):.1f}%" if tester.tests_run > 0 else "0%")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print("⚠️  Some tests failed. Check the details above.")
        return 1

if __name__ == "__main__":
    sys.exit(main())