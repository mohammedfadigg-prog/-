import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  SafeAreaView,
  Alert,
  Platform,
  TextInput,
  KeyboardAvoidingView,
  ActivityIndicator,
  Dimensions
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';

// Types
interface User {
  id: string;
  name: string;
  email: string;
}

interface Service {
  _id: string;
  name: string;
  base_price: number;
  final_price: number;
  description: string;
  category: string;
  image_base64?: string;
}

interface Order {
  _id: string;
  service_name: string;
  quantity: number;
  total_cost: number;
  status: string;
  created_at: string;
  delivery_address: string;
}

const API_BASE_URL = process.env.EXPO_BACKEND_URL;

const ArtewaApp = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentScreen, setCurrentScreen] = useState('splash');
  const [services, setServices] = useState<Service[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);

  // Auth forms state
  const [authForm, setAuthForm] = useState({
    email: '',
    password: '',
    name: '',
    phone: '',
    address: ''
  });

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      // Request location permission
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const location = await Location.getCurrentPositionAsync({});
        setUserLocation({
          lat: location.coords.latitude,
          lng: location.coords.longitude
        });
      }

      // Check for existing token
      const token = await AsyncStorage.getItem('auth_token');
      const userData = await AsyncStorage.getItem('user_data');
      
      if (token && userData) {
        setUser(JSON.parse(userData));
        setCurrentScreen('home');
        loadServices();
      } else {
        setCurrentScreen('auth');
      }
    } catch (error) {
      console.error('Initialization error:', error);
      setCurrentScreen('auth');
    }
  };

  const makeAuthenticatedRequest = async (url: string, options: any = {}) => {
    const token = await AsyncStorage.getItem('auth_token');
    return fetch(`${API_BASE_URL}/api${url}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options.headers
      }
    });
  };

  const handleLogin = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: authForm.email,
          password: authForm.password
        })
      });

      const data = await response.json();

      if (response.ok) {
        await AsyncStorage.setItem('auth_token', data.token);
        await AsyncStorage.setItem('user_data', JSON.stringify(data.user));
        setUser(data.user);
        setCurrentScreen('home');
        loadServices();
        Alert.alert('مرحباً', `أهلاً بك ${data.user.name}`);
      } else {
        Alert.alert('خطأ', data.detail || 'فشل تسجيل الدخول');
      }
    } catch (error) {
      Alert.alert('خطأ', 'تعذر الاتصال بالخادم');
    }
    setLoading(false);
  };

  const handleRegister = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...authForm,
          location: userLocation
        })
      });

      const data = await response.json();

      if (response.ok) {
        await AsyncStorage.setItem('auth_token', data.token);
        await AsyncStorage.setItem('user_data', JSON.stringify(data.user));
        setUser(data.user);
        setCurrentScreen('home');
        loadServices();
        Alert.alert('مرحباً', 'تم إنشاء حسابك بنجاح');
      } else {
        Alert.alert('خطأ', data.detail || 'فشل إنشاء الحساب');
      }
    } catch (error) {
      Alert.alert('خطأ', 'تعذر الاتصال بالخادم');
    }
    setLoading(false);
  };

  const loadServices = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/services`);
      const data = await response.json();
      
      if (response.ok) {
        // Add default services if empty
        if (data.length === 0) {
          await createDefaultServices();
          loadServices();
        } else {
          setServices(data);
        }
      }
    } catch (error) {
      console.error('Error loading services:', error);
    }
  };

  const createDefaultServices = async () => {
    const defaultServices = [
      {
        name: 'فلتر مياه منزلي',
        base_price: 60,
        description: 'فلتر مياه عالي الجودة للاستخدام المنزلي',
        category: 'filter'
      },
      {
        name: 'صيانة فلتر مياه',
        base_price: 25,
        description: 'خدمة صيانة شاملة لفلاتر المياه',
        category: 'maintenance'
      },
      {
        name: 'توصيل مياه نقية',
        base_price: 5,
        description: 'توصيل مياه نقية إلى منزلك',
        category: 'delivery'
      },
      {
        name: 'تنظيف خزان مياه',
        base_price: 40,
        description: 'تنظيف وتعقيم خزانات المياه',
        category: 'maintenance'
      }
    ];

    for (const service of defaultServices) {
      try {
        await makeAuthenticatedRequest('/services', {
          method: 'POST',
          body: JSON.stringify(service)
        });
      } catch (error) {
        console.error('Error creating service:', error);
      }
    }
  };

  const loadMyOrders = async () => {
    try {
      const response = await makeAuthenticatedRequest('/orders/my');
      const data = await response.json();
      
      if (response.ok) {
        setOrders(data);
      }
    } catch (error) {
      console.error('Error loading orders:', error);
    }
  };

  const handleOrderService = async (service: Service) => {
    if (!userLocation) {
      Alert.alert('خطأ', 'يرجى السماح بالوصول للموقع لحساب تكلفة التوصيل');
      return;
    }

    Alert.prompt(
      'طلب خدمة',
      `هل تريد طلب ${service.name}؟\nالسعر: ${service.final_price.toFixed(2)} ريال عماني`,
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'طلب',
          onPress: async (address) => {
            if (!address || address.trim() === '') {
              Alert.alert('خطأ', 'يرجى إدخال عنوان التوصيل');
              return;
            }

            setLoading(true);
            try {
              const response = await makeAuthenticatedRequest('/orders', {
                method: 'POST',
                body: JSON.stringify({
                  service_id: service._id,
                  quantity: 1,
                  delivery_address: address,
                  delivery_location: userLocation,
                  payment_method: 'cash',
                  notes: ''
                })
              });

              const data = await response.json();

              if (response.ok) {
                Alert.alert(
                  'تم الطلب بنجاح',
                  `إجمالي التكلفة: ${data.total_cost.toFixed(2)} ريال عماني\nسيتم التواصل معك قريباً`
                );
                loadMyOrders();
              } else {
                Alert.alert('خطأ', data.detail || 'فشل في إنشاء الطلب');
              }
            } catch (error) {
              Alert.alert('خطأ', 'تعذر الاتصال بالخادم');
            }
            setLoading(false);
          }
        }
      ],
      'plain-text',
      '',
      'default'
    );
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('auth_token');
    await AsyncStorage.removeItem('user_data');
    setUser(null);
    setCurrentScreen('auth');
    setServices([]);
    setOrders([]);
  };

  // Simple water design without complex animations

  // Splash Screen
  if (currentScreen === 'splash') {
    return (
      <SafeAreaView style={styles.splashContainer}>
        {/* Water Background Elements */}
        <View style={styles.waterBg1} />
        <View style={styles.waterBg2} />
        <View style={styles.waterBg3} />
        <View style={styles.bubble1} />
        <View style={styles.bubble2} />
        <View style={styles.bubble3} />
        
        <View style={styles.splashContent}>
          {/* Water-styled Title */}
          <View style={styles.waterTitleContainer}>
            <Text style={styles.waterTitle}>ارتواء</Text>
            <View style={styles.waterDrop1} />
            <View style={styles.waterDrop2} />
          </View>
          <Text style={styles.splashSubtitle}>للاستثمار في سلطنة عمان</Text>
          <ActivityIndicator size="large" color="#0288D1" style={styles.splashLoader} />
        </View>
      </SafeAreaView>
    );
  }

  // Auth Screen
  if (currentScreen === 'auth') {
    return (
      <SafeAreaView style={styles.container}>
        {/* Water Background Elements */}
        <View style={styles.waterBg1} />
        <View style={styles.waterBg2} />
        <View style={styles.bubble1} />
        <View style={styles.bubble2} />
        
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.authContainer}
        >
          <ScrollView contentContainerStyle={styles.authContent}>
            <View style={styles.authHeader}>
              <View style={styles.waterTitleContainer}>
                <Text style={styles.waterTitle}>ارتواء</Text>
                <View style={styles.waterDrop1} />
                <View style={styles.waterDrop2} />
              </View>
              <Text style={styles.authSubtitle}>للاستثمار في سلطنة عمان</Text>
            </View>
            
            <View style={styles.authForm}>
              <TextInput
                style={styles.input}
                placeholder="البريد الإلكتروني"
                value={authForm.email}
                onChangeText={(text) => setAuthForm({...authForm, email: text})}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              
              <TextInput
                style={styles.input}
                placeholder="كلمة المرور"
                value={authForm.password}
                onChangeText={(text) => setAuthForm({...authForm, password: text})}
                secureTextEntry
              />
              
              {currentScreen === 'register' && (
                <>
                  <TextInput
                    style={styles.input}
                    placeholder="الاسم الكامل"
                    value={authForm.name}
                    onChangeText={(text) => setAuthForm({...authForm, name: text})}
                  />
                  
                  <TextInput
                    style={styles.input}
                    placeholder="رقم الهاتف"
                    value={authForm.phone}
                    onChangeText={(text) => setAuthForm({...authForm, phone: text})}
                    keyboardType="phone-pad"
                  />
                  
                  <TextInput
                    style={styles.input}
                    placeholder="العنوان"
                    value={authForm.address}
                    onChangeText={(text) => setAuthForm({...authForm, address: text})}
                    multiline
                  />
                </>
              )}
              
              <TouchableOpacity 
                style={[styles.button, loading && styles.buttonDisabled]} 
                onPress={currentScreen === 'register' ? handleRegister : handleLogin}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text style={styles.buttonText}>
                    {currentScreen === 'register' ? 'إنشاء حساب' : 'تسجيل دخول'}
                  </Text>
                )}
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.linkButton}
                onPress={() => setCurrentScreen(currentScreen === 'register' ? 'auth' : 'register')}
              >
                <Text style={styles.linkText}>
                  {currentScreen === 'register' ? 'لديك حساب؟ سجل دخول' : 'ليس لديك حساب؟ أنشئ حساب'}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  // Main App Screens
  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>ارتواء العالمية</Text>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Ionicons name="log-out-outline" size={24} color="white" />
        </TouchableOpacity>
      </View>

      {/* Navigation */}
      <View style={styles.navigation}>
        <TouchableOpacity 
          style={[styles.navButton, currentScreen === 'home' && styles.navButtonActive]}
          onPress={() => setCurrentScreen('home')}
        >
          <Ionicons name="home" size={20} color={currentScreen === 'home' ? '#0066CC' : '#666'} />
          <Text style={[styles.navText, currentScreen === 'home' && styles.navTextActive]}>الرئيسية</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.navButton, currentScreen === 'orders' && styles.navButtonActive]}
          onPress={() => {
            setCurrentScreen('orders');
            loadMyOrders();
          }}
        >
          <Ionicons name="list" size={20} color={currentScreen === 'orders' ? '#0066CC' : '#666'} />
          <Text style={[styles.navText, currentScreen === 'orders' && styles.navTextActive]}>طلباتي</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.navButton, currentScreen === 'profile' && styles.navButtonActive]}
          onPress={() => setCurrentScreen('profile')}
        >
          <Ionicons name="person" size={20} color={currentScreen === 'profile' ? '#0066CC' : '#666'} />
          <Text style={[styles.navText, currentScreen === 'profile' && styles.navTextActive]}>الملف الشخصي</Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView style={styles.content}>
        {currentScreen === 'home' && (
          <View>
            <Text style={styles.welcomeText}>مرحباً {user?.name}</Text>
            <Text style={styles.sectionTitle}>خدماتنا</Text>
            
            {services.map((service) => (
              <View key={service._id} style={styles.serviceCard}>
                <View style={styles.serviceInfo}>
                  <Text style={styles.serviceName}>{service.name}</Text>
                  <Text style={styles.serviceDescription}>{service.description}</Text>
                  <Text style={styles.servicePrice}>{service.final_price.toFixed(2)} ريال عماني</Text>
                  <Text style={styles.servicePriceNote}>(شامل ربح 10%)</Text>
                </View>
                
                <TouchableOpacity 
                  style={styles.orderButton}
                  onPress={() => handleOrderService(service)}
                >
                  <Text style={styles.orderButtonText}>اطلب الآن</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {currentScreen === 'orders' && (
          <View>
            <Text style={styles.sectionTitle}>طلباتي</Text>
            
            {orders.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="bag-outline" size={48} color="#ccc" />
                <Text style={styles.emptyStateText}>لا توجد طلبات بعد</Text>
              </View>
            ) : (
              orders.map((order) => (
                <View key={order._id} style={styles.orderCard}>
                  <View style={styles.orderHeader}>
                    <Text style={styles.orderTitle}>{order.service_name}</Text>
                    <Text style={styles.orderStatus}>{order.status}</Text>
                  </View>
                  
                  <Text style={styles.orderDetail}>الكمية: {order.quantity}</Text>
                  <Text style={styles.orderDetail}>التكلفة الإجمالية: {order.total_cost.toFixed(2)} ريال</Text>
                  <Text style={styles.orderDetail}>العنوان: {order.delivery_address}</Text>
                  <Text style={styles.orderDate}>
                    {new Date(order.created_at).toLocaleDateString('ar-SA')}
                  </Text>
                </View>
              ))
            )}
          </View>
        )}

        {currentScreen === 'profile' && (
          <View>
            <Text style={styles.sectionTitle}>الملف الشخصي</Text>
            
            <View style={styles.profileCard}>
              <Text style={styles.profileName}>{user?.name}</Text>
              <Text style={styles.profileEmail}>{user?.email}</Text>
            </View>
            
            <TouchableOpacity style={styles.logoutButtonLarge} onPress={handleLogout}>
              <Text style={styles.logoutButtonText}>تسجيل الخروج</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#0066CC" />
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  splashContainer: {
    flex: 1,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
  },
  splashContent: {
    alignItems: 'center',
  },
  splashTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
    textAlign: 'center',
  },
  splashSubtitle: {
    fontSize: 16,
    color: 'white',
    marginBottom: 32,
    textAlign: 'center',
  },
  splashLoader: {
    marginTop: 32,
  },
  authContainer: {
    flex: 1,
  },
  authContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  authHeader: {
    alignItems: 'center',
    marginBottom: 32,
  },
  authTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0066CC',
    textAlign: 'center',
    marginBottom: 8,
  },
  authSubtitle: {
    fontSize: 16,
    color: '#0288D1',
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '500',
  },
  authForm: {
    gap: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    backgroundColor: 'white',
    textAlign: 'right',
  },
  button: {
    backgroundColor: '#0066CC',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  linkButton: {
    alignItems: 'center',
    padding: 8,
  },
  linkText: {
    color: '#0066CC',
    fontSize: 14,
  },
  header: {
    backgroundColor: '#0066CC',
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  logoutButton: {
    padding: 8,
  },
  navigation: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  navButton: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
  },
  navButtonActive: {
    backgroundColor: '#f0f8ff',
  },
  navText: {
    marginTop: 4,
    fontSize: 12,
    color: '#666',
  },
  navTextActive: {
    color: '#0066CC',
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 24,
    textAlign: 'right',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    textAlign: 'right',
  },
  serviceCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  serviceInfo: {
    marginBottom: 16,
  },
  serviceName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'right',
  },
  serviceDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    textAlign: 'right',
  },
  servicePrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0066CC',
    textAlign: 'right',
  },
  servicePriceNote: {
    fontSize: 12,
    color: '#888',
    textAlign: 'right',
  },
  orderButton: {
    backgroundColor: '#0066CC',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  orderButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  orderCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  orderTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  orderStatus: {
    fontSize: 14,
    color: '#0066CC',
    fontWeight: 'bold',
  },
  orderDetail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
    textAlign: 'right',
  },
  orderDate: {
    fontSize: 12,
    color: '#888',
    marginTop: 8,
    textAlign: 'right',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
  },
  profileCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 24,
    marginBottom: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  profileEmail: {
    fontSize: 16,
    color: '#666',
  },
  logoutButtonLarge: {
    backgroundColor: '#dc3545',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  logoutButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Water Background Styles
  waterBg1: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
    backgroundColor: '#E3F2FD',
    opacity: 0.4,
  },
  waterBg2: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '40%',
    backgroundColor: '#BBDEFB',
    opacity: 0.3,
  },
  waterBg3: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '20%',
    backgroundColor: '#90CAF9',
    opacity: 0.2,
  },
  bubble1: {
    position: 'absolute',
    bottom: '30%',
    left: '10%',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#81D4FA',
    opacity: 0.3,
  },
  bubble2: {
    position: 'absolute',
    bottom: '50%',
    right: '15%',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#4FC3F7',
    opacity: 0.4,
  },
  bubble3: {
    position: 'absolute',
    bottom: '20%',
    left: '60%',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#29B6F6',
    opacity: 0.2,
  },
  // Water Title Styles
  waterTitleContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginBottom: 8,
  },
  waterTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#0288D1',
    textAlign: 'center',
    textShadowColor: 'rgba(2, 136, 209, 0.3)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
    letterSpacing: 2,
  },
  waterDrop1: {
    position: 'absolute',
    top: -5,
    right: -10,
    width: 8,
    height: 12,
    backgroundColor: '#4FC3F7',
    borderRadius: 6,
    opacity: 0.7,
    transform: [{ rotate: '15deg' }],
  },
  waterDrop2: {
    position: 'absolute',
    top: -3,
    left: -15,
    width: 6,
    height: 9,
    backgroundColor: '#29B6F6',
    borderRadius: 4,
    opacity: 0.6,
    transform: [{ rotate: '-10deg' }],
  },
});

export default ArtewaApp;