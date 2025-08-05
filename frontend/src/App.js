import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import './App.css';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Badge } from './components/ui/badge';
import { Separator } from './components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Textarea } from './components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';
import { toast } from 'sonner';
import { MapPin, Clock, Star, Phone, ShoppingCart, Store, Users, Package, Plus, Edit, Eye } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Auth Context
const AuthContext = createContext(null);

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchCurrentUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchCurrentUser = async () => {
    try {
      const response = await axios.get(`${API}/auth/me`);
      setUser(response.data);
    } catch (error) {
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password, userType) => {
    try {
      const response = await axios.post(`${API}/auth/login`, {
        email,
        password,
        user_type: userType
      });
      
      const { access_token } = response.data;
      localStorage.setItem('token', access_token);
      setToken(access_token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
      
      toast.success('¡Inicio de sesión exitoso!');
      return true;
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error en el inicio de sesión');
      return false;
    }
  };

  const register = async (userData) => {
    try {
      const response = await axios.post(`${API}/auth/register`, userData);
      
      const { access_token } = response.data;
      localStorage.setItem('token', access_token);
      setToken(access_token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
      
      toast.success('¡Registro exitoso!');
      return true;
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error en el registro');
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    delete axios.defaults.headers.common['Authorization'];
    toast.success('Sesión cerrada');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Landing Page Component
const LandingPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-gray-200/50 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Store className="h-8 w-8 text-blue-600" />
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                DeliveryApp
              </span>
            </div>
            <div className="flex space-x-4">
              <Button variant="ghost" asChild>
                <a href="#login">Iniciar Sesión</a>
              </Button>
              <Button asChild>
                <a href="#register">Registrarse</a>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <Badge className="w-fit bg-blue-100 text-blue-700 hover:bg-blue-100">
                  🚀 La mejor plataforma de delivery
                </Badge>
                <h1 className="text-5xl lg:text-7xl font-bold leading-tight">
                  <span className="bg-gradient-to-r from-gray-900 via-blue-800 to-indigo-800 bg-clip-text text-transparent">
                    Conecta
                  </span>
                  <br />
                  <span className="text-gray-800">
                    Restaurantes
                  </span>
                  <br />
                  <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    y Clientes
                  </span>
                </h1>
                <p className="text-xl text-gray-600 leading-relaxed max-w-lg">
                  Plataforma completa de delivery que permite a los restaurantes gestionar sus pedidos 
                  y a los clientes hacer seguimiento en tiempo real con Google Maps.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" className="h-14 px-8 text-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
                  <a href="#register">Comenzar Ahora</a>
                </Button>
                <Button size="lg" variant="outline" className="h-14 px-8 text-lg border-2">
                  Ver Demo
                </Button>
              </div>

              <div className="flex items-center space-x-8 pt-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">500+</div>
                  <div className="text-gray-600">Restaurantes</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">10K+</div>
                  <div className="text-gray-600">Pedidos</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">4.9⭐</div>
                  <div className="text-gray-600">Calificación</div>
                </div>
              </div>
            </div>
            
            <div className="relative">
              <div className="relative z-10">
                <img 
                  src="https://images.unsplash.com/photo-1617347454431-f49d7ff5c3b1?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Nzd8MHwxfHNlYXJjaHwxfHxmb29kJTIwZGVsaXZlcnl8ZW58MHx8fHwxNzU0MzYwMjc5fDA&ixlib=rb-4.1.0&q=85"
                  alt="Delivery person" 
                  className="w-full h-auto rounded-3xl shadow-2xl"
                />
              </div>
              <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full blur-3xl opacity-30"></div>
              <div className="absolute -top-4 -left-4 w-24 h-24 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full blur-2xl opacity-20"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-white/50">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-indigo-100 text-indigo-700">
              Características
            </Badge>
            <h2 className="text-4xl font-bold mb-4">
              Todo lo que necesitas para tu delivery
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Plataforma completa con todas las herramientas para gestionar tu negocio de delivery
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="relative overflow-hidden group hover:shadow-2xl transition-all duration-300 border-0 bg-gradient-to-br from-white to-blue-50/50">
              <CardHeader>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-200 transition-colors">
                  <Store className="h-6 w-6 text-blue-600" />
                </div>
                <CardTitle>Gestión de Restaurantes</CardTitle>
                <CardDescription>
                  Registra tu restaurante, gestiona tu menú y precios de forma intuitiva
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="relative overflow-hidden group hover:shadow-2xl transition-all duration-300 border-0 bg-gradient-to-br from-white to-green-50/50">
              <CardHeader>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-green-200 transition-colors">
                  <ShoppingCart className="h-6 w-6 text-green-600" />
                </div>
                <CardTitle>Pedidos Inteligentes</CardTitle>
                <CardDescription>
                  Sistema completo de pedidos con seguimiento en tiempo real para clientes
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="relative overflow-hidden group hover:shadow-2xl transition-all duration-300 border-0 bg-gradient-to-br from-white to-purple-50/50">
              <CardHeader>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-purple-200 transition-colors">
                  <MapPin className="h-6 w-6 text-purple-600" />
                </div>
                <CardTitle>Google Maps</CardTitle>
                <CardDescription>
                  Seguimiento en vivo del delivery con integración completa de Google Maps
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Auth Section */}
      <section id="register" className="py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Únete a DeliveryApp</h2>
            <p className="text-xl text-gray-600">Elige tu tipo de cuenta y comienza hoy</p>
          </div>
          
          <AuthTabs />
        </div>
      </section>
    </div>
  );
};

// Auth Tabs Component
const AuthTabs = () => {
  const { login, register } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [activeTab, setActiveTab] = useState('customer');

  const handleSubmit = async (e, userType) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    if (isLogin) {
      await login(data.email, data.password, userType);
    } else {
      await register({
        email: data.email,
        name: data.name,
        phone: data.phone,
        password: data.password,
        user_type: userType
      });
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Tabs defaultValue="customer" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-8">
          <TabsTrigger value="customer" className="flex items-center space-x-2">
            <Users className="h-4 w-4" />
            <span>Cliente</span>
          </TabsTrigger>
          <TabsTrigger value="store_owner" className="flex items-center space-x-2">
            <Store className="h-4 w-4" />
            <span>Dueño de Restaurante</span>
          </TabsTrigger>
        </TabsList>

        <div className="flex justify-center mb-6">
          <div className="flex bg-gray-100 rounded-lg p-1">
            <Button 
              variant={isLogin ? "default" : "ghost"} 
              size="sm"
              onClick={() => setIsLogin(true)}
            >
              Iniciar Sesión
            </Button>
            <Button 
              variant={!isLogin ? "default" : "ghost"} 
              size="sm"
              onClick={() => setIsLogin(false)}
            >
              Registrarse
            </Button>
          </div>
        </div>

        <TabsContent value="customer">
          <Card>
            <CardHeader>
              <CardTitle>Cliente - {isLogin ? 'Iniciar Sesión' : 'Registro'}</CardTitle>
              <CardDescription>
                {isLogin ? 'Accede a tu cuenta de cliente' : 'Crea tu cuenta de cliente para hacer pedidos'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={(e) => handleSubmit(e, 'customer')} className="space-y-4" key={`customer-${isLogin}`}>
                {!isLogin && (
                  <>
                    <div>
                      <Label htmlFor="customer-name">Nombre Completo</Label>
                      <Input id="customer-name" name="name" required />
                    </div>
                    <div>
                      <Label htmlFor="customer-phone">Teléfono</Label>
                      <Input id="customer-phone" name="phone" required />
                    </div>
                  </>
                )}
                <div>
                  <Label htmlFor="customer-email">Email</Label>
                  <Input id="customer-email" name="email" type="email" required />
                </div>
                <div>
                  <Label htmlFor="customer-password">Contraseña</Label>
                  <Input id="customer-password" name="password" type="password" required />
                </div>
                <Button type="submit" className="w-full">
                  {isLogin ? 'Iniciar Sesión' : 'Registrarse'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="store_owner">
          <Card>
            <CardHeader>
              <CardTitle>Dueño de Restaurante - {isLogin ? 'Iniciar Sesión' : 'Registro'}</CardTitle>
              <CardDescription>
                {isLogin ? 'Accede a tu panel de administración' : 'Registra tu restaurante en la plataforma'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={(e) => handleSubmit(e, 'store_owner')} className="space-y-4" key={`store-owner-${isLogin}`}>
                {!isLogin && (
                  <>
                    <div>
                      <Label htmlFor="owner-name">Nombre Completo</Label>
                      <Input id="owner-name" name="name" required />
                    </div>
                    <div>
                      <Label htmlFor="owner-phone">Teléfono</Label>
                      <Input id="owner-phone" name="phone" required />
                    </div>
                  </>
                )}
                <div>
                  <Label htmlFor="owner-email">Email</Label>
                  <Input id="owner-email" name="email" type="email" required />
                </div>
                <div>
                  <Label htmlFor="owner-password">Contraseña</Label>
                  <Input id="owner-password" name="password" type="password" required />
                </div>
                <Button type="submit" className="w-full">
                  {isLogin ? 'Iniciar Sesión' : 'Registrarse'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

// Customer Dashboard
const CustomerDashboard = () => {
  const [stores, setStores] = useState([]);
  const [orders, setOrders] = useState([]);
  const [selectedStore, setSelectedStore] = useState(null);
  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState([]);

  useEffect(() => {
    fetchStores();
    fetchOrders();
  }, []);

  const fetchStores = async () => {
    try {
      const response = await axios.get(`${API}/stores`);
      setStores(response.data);
    } catch (error) {
      toast.error('Error cargando restaurantes');
    }
  };

  const fetchOrders = async () => {
    try {
      const response = await axios.get(`${API}/orders/customer`);
      setOrders(response.data);
    } catch (error) {
      toast.error('Error cargando pedidos');
    }
  };

  const fetchMenu = async (storeId) => {
    try {
      const response = await axios.get(`${API}/stores/${storeId}/menu`);
      setMenu(response.data);
    } catch (error) {
      toast.error('Error cargando menú');
    }
  };

  const addToCart = (item) => {
    const existingItem = cart.find(cartItem => cartItem.menu_item_id === item.id);
    if (existingItem) {
      setCart(cart.map(cartItem => 
        cartItem.menu_item_id === item.id 
          ? { ...cartItem, quantity: cartItem.quantity + 1 }
          : cartItem
      ));
    } else {
      setCart([...cart, { 
        menu_item_id: item.id, 
        quantity: 1, 
        price: item.price,
        name: item.name
      }]);
    }
    toast.success('Producto agregado al carrito');
  };

  const placeOrder = async () => {
    if (cart.length === 0) {
      toast.error('El carrito está vacío');
      return;
    }

    try {
      const orderData = {
        store_id: selectedStore.id,
        items: cart.map(item => ({
          menu_item_id: item.menu_item_id,
          quantity: item.quantity,
          price: item.price
        })),
        delivery_address: "Dirección de ejemplo", // En una app real, esto vendría de un formulario
      };

      await axios.post(`${API}/orders`, orderData);
      toast.success('Pedido realizado exitosamente');
      setCart([]);
      fetchOrders();
    } catch (error) {
      toast.error('Error realizando pedido');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Panel de Cliente</h1>
          <p className="text-gray-600">Explora restaurantes y haz tus pedidos</p>
        </div>

        <Tabs defaultValue="restaurants" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="restaurants">Restaurantes</TabsTrigger>
            <TabsTrigger value="cart">Carrito ({cart.length})</TabsTrigger>
            <TabsTrigger value="orders">Mis Pedidos</TabsTrigger>
          </TabsList>

          <TabsContent value="restaurants" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {stores.map(store => (
                <Card key={store.id} className="hover:shadow-lg transition-shadow cursor-pointer"
                      onClick={() => {
                        setSelectedStore(store);
                        fetchMenu(store.id);
                      }}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>{store.name}</CardTitle>
                      <Badge variant="secondary">
                        <Star className="h-4 w-4 mr-1" />
                        4.5
                      </Badge>
                    </div>
                    <CardDescription>{store.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center text-sm text-gray-600 space-x-4">
                      <div className="flex items-center">
                        <MapPin className="h-4 w-4 mr-1" />
                        {store.address}
                      </div>
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        30-45 min
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {selectedStore && (
              <Card>
                <CardHeader>
                  <CardTitle>Menú - {selectedStore.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-4">
                    {menu.map(item => (
                      <Card key={item.id}>
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="font-semibold">{item.name}</h3>
                            <Badge>${item.price}</Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-3">{item.description}</p>
                          <Button 
                            size="sm" 
                            onClick={() => addToCart(item)}
                            className="w-full"
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Agregar al Carrito
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="cart">
            <Card>
              <CardHeader>
                <CardTitle>Tu Carrito</CardTitle>
              </CardHeader>
              <CardContent>
                {cart.length === 0 ? (
                  <p className="text-gray-600">Tu carrito está vacío</p>
                ) : (
                  <div className="space-y-4">
                    {cart.map(item => (
                      <div key={item.menu_item_id} className="flex justify-between items-center p-4 border rounded">
                        <div>
                          <h4 className="font-semibold">{item.name}</h4>
                          <p className="text-sm text-gray-600">Cantidad: {item.quantity}</p>
                        </div>
                        <Badge>${(item.price * item.quantity).toFixed(2)}</Badge>
                      </div>
                    ))}
                    <Separator />
                    <div className="flex justify-between items-center font-semibold text-lg">
                      <span>Total:</span>
                      <span>${cart.reduce((total, item) => total + (item.price * item.quantity), 0).toFixed(2)}</span>
                    </div>
                    <Button onClick={placeOrder} className="w-full">
                      Realizar Pedido
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="orders">
            <div className="space-y-4">
              {orders.map(order => (
                <Card key={order.id}>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-semibold">Pedido #{order.id.slice(0, 8)}</h3>
                        <p className="text-sm text-gray-600">
                          {new Date(order.created_at).toLocaleString()}
                        </p>
                      </div>
                      <Badge variant={
                        order.status === 'delivered' ? 'default' :
                        order.status === 'out_for_delivery' ? 'secondary' : 'outline'
                      }>
                        {order.status}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Total: ${order.total_amount}</span>
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4 mr-2" />
                        Ver Detalles
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

// Store Owner Dashboard
const StoreOwnerDashboard = () => {
  const [stores, setStores] = useState([]);
  const [selectedStore, setSelectedStore] = useState(null);
  const [menu, setMenu] = useState([]);
  const [orders, setOrders] = useState([]);
  const [showCreateStore, setShowCreateStore] = useState(false);
  const [showCreateMenuItem, setShowCreateMenuItem] = useState(false);

  useEffect(() => {
    fetchMyStores();
  }, []);

  const fetchMyStores = async () => {
    try {
      const userResponse = await axios.get(`${API}/auth/me`);
      const response = await axios.get(`${API}/stores/owner/${userResponse.data.id}`);
      setStores(response.data);
      if (response.data.length > 0) {
        setSelectedStore(response.data[0]);
        fetchMenu(response.data[0].id);
        fetchStoreOrders(response.data[0].id);
      }
    } catch (error) {
      toast.error('Error cargando tiendas');
    }
  };

  const fetchMenu = async (storeId) => {
    try {
      const response = await axios.get(`${API}/stores/${storeId}/menu`);
      setMenu(response.data);
    } catch (error) {
      toast.error('Error cargando menú');
    }
  };

  const fetchStoreOrders = async (storeId) => {
    try {
      const response = await axios.get(`${API}/orders/store/${storeId}`);
      setOrders(response.data);
    } catch (error) {
      toast.error('Error cargando pedidos');
    }
  };

  const createStore = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    try {
      await axios.post(`${API}/stores`, data);
      toast.success('Tienda creada exitosamente');
      setShowCreateStore(false);
      fetchMyStores();
    } catch (error) {
      toast.error('Error creando tienda');
    }
  };

  const createMenuItem = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    data.price = parseFloat(data.price);
    
    try {
      await axios.post(`${API}/stores/${selectedStore.id}/menu`, data);
      toast.success('Producto agregado exitosamente');
      setShowCreateMenuItem(false);
      fetchMenu(selectedStore.id);
    } catch (error) {
      toast.error('Error agregando producto');
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      await axios.patch(`${API}/orders/${orderId}/status?status=${status}`);
      toast.success('Estado del pedido actualizado');
      fetchStoreOrders(selectedStore.id);
    } catch (error) {
      toast.error('Error actualizando estado');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold mb-2">Panel de Administración</h1>
            <p className="text-gray-600">Gestiona tus restaurantes y pedidos</p>
          </div>
          <Button onClick={() => setShowCreateStore(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Nueva Tienda
          </Button>
        </div>

        {stores.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Store className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No tienes tiendas registradas</h3>
              <p className="text-gray-600 mb-4">Crea tu primera tienda para comenzar</p>
              <Button onClick={() => setShowCreateStore(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Crear Primera Tienda
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Tabs defaultValue="menu" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="menu">Menú</TabsTrigger>
              <TabsTrigger value="orders">Pedidos</TabsTrigger>
              <TabsTrigger value="settings">Configuración</TabsTrigger>
            </TabsList>

            <TabsContent value="menu" className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold">
                  Menú - {selectedStore?.name}
                </h2>
                <Button onClick={() => setShowCreateMenuItem(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Nuevo Producto
                </Button>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {menu.map(item => (
                  <Card key={item.id}>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-semibold">{item.name}</h3>
                        <Badge>${item.price}</Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{item.description}</p>
                      <div className="flex space-x-2">
                        <Button size="sm" variant="outline">
                          <Edit className="h-4 w-4 mr-1" />
                          Editar
                        </Button>
                        <Badge variant={item.is_available ? 'default' : 'secondary'}>
                          {item.is_available ? 'Disponible' : 'No disponible'}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="orders">
              <div className="space-y-4">
                <h2 className="text-xl font-semibold">Pedidos Recientes</h2>
                {orders.map(order => (
                  <Card key={order.id}>
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="font-semibold">Pedido #{order.id.slice(0, 8)}</h3>
                          <p className="text-sm text-gray-600">
                            {new Date(order.created_at).toLocaleString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">${order.total_amount}</p>
                          <Badge>{order.status}</Badge>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Select onValueChange={(value) => updateOrderStatus(order.id, value)}>
                          <SelectTrigger className="w-48">
                            <SelectValue placeholder="Cambiar estado" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="confirmed">Confirmado</SelectItem>
                            <SelectItem value="preparing">Preparando</SelectItem>
                            <SelectItem value="out_for_delivery">En camino</SelectItem>
                            <SelectItem value="delivered">Entregado</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button variant="outline" size="sm">
                          Ver Detalles
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="settings">
              <Card>
                <CardHeader>
                  <CardTitle>Configuración de la Tienda</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <Label>Nombre de la tienda</Label>
                      <Input defaultValue={selectedStore?.name} />
                    </div>
                    <div>
                      <Label>Descripción</Label>
                      <Textarea defaultValue={selectedStore?.description} />
                    </div>
                    <div>
                      <Label>Dirección</Label>
                      <Input defaultValue={selectedStore?.address} />
                    </div>
                    <Button>Guardar Cambios</Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}

        {/* Create Store Dialog */}
        <Dialog open={showCreateStore} onOpenChange={setShowCreateStore}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Crear Nueva Tienda</DialogTitle>
              <DialogDescription>
                Completa la información de tu restaurante
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={createStore} className="space-y-4">
              <div>
                <Label htmlFor="name">Nombre del Restaurante</Label>
                <Input id="name" name="name" required />
              </div>
              <div>
                <Label htmlFor="description">Descripción</Label>
                <Textarea id="description" name="description" required />
              </div>
              <div>
                <Label htmlFor="address">Dirección</Label>
                <Input id="address" name="address" required />
              </div>
              <div>
                <Label htmlFor="phone">Teléfono</Label>
                <Input id="phone" name="phone" required />
              </div>
              <Button type="submit" className="w-full">Crear Tienda</Button>
            </form>
          </DialogContent>
        </Dialog>

        {/* Create Menu Item Dialog */}
        <Dialog open={showCreateMenuItem} onOpenChange={setShowCreateMenuItem}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Agregar Producto</DialogTitle>
              <DialogDescription>
                Agrega un nuevo producto a tu menú
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={createMenuItem} className="space-y-4">
              <div>
                <Label htmlFor="item-name">Nombre del Producto</Label>
                <Input id="item-name" name="name" required />
              </div>
              <div>
                <Label htmlFor="item-description">Descripción</Label>
                <Textarea id="item-description" name="description" required />
              </div>
              <div>
                <Label htmlFor="item-price">Precio</Label>
                <Input id="item-price" name="price" type="number" step="0.01" required />
              </div>
              <div>
                <Label htmlFor="item-category">Categoría</Label>
                <Input id="item-category" name="category" required />
              </div>
              <div>
                <Label htmlFor="item-image">URL de Imagen (opcional)</Label>
                <Input id="item-image" name="image_url" />
              </div>
              <Button type="submit" className="w-full">Agregar Producto</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

// Main App Component
function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={
            user ? (
              user.user_type === 'customer' ? <CustomerDashboard /> : <StoreOwnerDashboard />
            ) : (
              <LandingPage />
            )
          } />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

// App with Auth Provider
export default function AppWithAuth() {
  return (
    <AuthProvider>
      <App />
    </AuthProvider>
  );
}