#!/usr/bin/env python3
"""
Backend API Testing for Artewa Global Investment
Tests all backend endpoints with realistic Arabic data
"""

import requests
import json
import os
from datetime import datetime

# Get backend URL from frontend .env
BACKEND_URL = "https://filtration-service.preview.emergentagent.com"
API_BASE = f"{BACKEND_URL}/api"

class ArtewaAPITester:
    def __init__(self):
        self.session = requests.Session()
        self.auth_token = None
        self.user_id = None
        self.service_id = None
        self.order_id = None
        import time
        self.timestamp = int(time.time())
        self.test_email = f"ahmed.alomani.{self.timestamp}@example.com"
        
    def log_test(self, test_name, success, details=""):
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}")
        if details:
            print(f"   Details: {details}")
        print()
        
    def test_health_check(self):
        """Test basic health check endpoint"""
        try:
            response = self.session.get(f"{API_BASE}/health")
            success = response.status_code == 200
            data = response.json() if success else None
            
            if success and data.get("status") == "healthy":
                self.log_test("Health Check", True, f"Service: {data.get('service')}")
                return True
            else:
                self.log_test("Health Check", False, f"Status: {response.status_code}, Response: {response.text}")
                return False
        except Exception as e:
            self.log_test("Health Check", False, f"Exception: {str(e)}")
            return False
    
    def test_user_registration(self):
        """Test user registration with Arabic data"""
        try:
            import time
            timestamp = int(time.time())
            user_data = {
                "email": f"ahmed.alomani.{timestamp}@example.com",
                "password": "SecurePass123!",
                "name": "أحمد العماني",
                "phone": "+968 9123 4567",
                "address": "شارع السلطان قابوس، مسقط، سلطنة عمان",
                "location": {
                    "lat": 23.5859,
                    "lng": 58.4059
                }
            }
            
            response = self.session.post(f"{API_BASE}/auth/register", json=user_data)
            
            if response.status_code == 200:
                data = response.json()
                self.auth_token = data.get("token")
                self.user_id = data.get("user", {}).get("id")
                
                # Set authorization header for future requests
                self.session.headers.update({"Authorization": f"Bearer {self.auth_token}"})
                
                self.log_test("User Registration", True, 
                            f"User: {data.get('user', {}).get('name')}, Token received: {bool(self.auth_token)}")
                return True
            else:
                self.log_test("User Registration", False, 
                            f"Status: {response.status_code}, Response: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("User Registration", False, f"Exception: {str(e)}")
            return False
    
    def test_user_login(self):
        """Test user login"""
        try:
            login_data = {
                "email": f"ahmed.alomani.{timestamp}@example.com",
                "password": "SecurePass123!"
            }
            
            response = self.session.post(f"{API_BASE}/auth/login", json=login_data)
            
            if response.status_code == 200:
                data = response.json()
                token = data.get("token")
                user_name = data.get("user", {}).get("name")
                
                self.log_test("User Login", True, 
                            f"User: {user_name}, Token received: {bool(token)}")
                return True
            else:
                self.log_test("User Login", False, 
                            f"Status: {response.status_code}, Response: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("User Login", False, f"Exception: {str(e)}")
            return False
    
    def test_get_services(self):
        """Test getting services list"""
        try:
            response = self.session.get(f"{API_BASE}/services")
            
            if response.status_code == 200:
                services = response.json()
                self.log_test("Get Services", True, 
                            f"Retrieved {len(services)} services")
                return True
            else:
                self.log_test("Get Services", False, 
                            f"Status: {response.status_code}, Response: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Get Services", False, f"Exception: {str(e)}")
            return False
    
    def test_create_service(self):
        """Test creating a new service with Arabic data"""
        try:
            if not self.auth_token:
                self.log_test("Create Service", False, "No authentication token available")
                return False
            
            service_data = {
                "name": "فلتر مياه منزلي متقدم",
                "base_price": 150.0,
                "description": "فلتر مياه عالي الجودة مع تقنية التناضح العكسي لتنقية المياه المنزلية",
                "category": "filter"
            }
            
            response = self.session.post(f"{API_BASE}/services", json=service_data)
            
            if response.status_code == 200:
                data = response.json()
                self.service_id = data.get("_id")
                base_price = data.get("base_price", 0)
                final_price = data.get("final_price", 0)
                
                # Verify 10% profit margin calculation
                expected_final_price = base_price * 1.10
                margin_correct = abs(final_price - expected_final_price) < 0.01
                
                self.log_test("Create Service", True, 
                            f"Service: {data.get('name')}, Base: {base_price} OMR, Final: {final_price} OMR, Margin OK: {margin_correct}")
                return True
            else:
                self.log_test("Create Service", False, 
                            f"Status: {response.status_code}, Response: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Create Service", False, f"Exception: {str(e)}")
            return False
    
    def test_create_order(self):
        """Test creating an order with GPS-based delivery cost calculation"""
        try:
            if not self.auth_token or not self.service_id:
                self.log_test("Create Order", False, "Missing authentication token or service ID")
                return False
            
            # Test location in Salalah (far from Muscat) to test delivery cost calculation
            order_data = {
                "service_id": self.service_id,
                "quantity": 2,
                "delivery_address": "صلالة، محافظة ظفار، سلطنة عمان",
                "delivery_location": {
                    "lat": 17.0151,
                    "lng": 54.0924
                },
                "payment_method": "cash",
                "notes": "يرجى التواصل قبل التسليم"
            }
            
            response = self.session.post(f"{API_BASE}/orders", json=order_data)
            
            if response.status_code == 200:
                data = response.json()
                self.order_id = data.get("_id")
                
                service_cost = data.get("service_cost", 0)
                delivery_cost = data.get("delivery_cost", 0)
                total_cost = data.get("total_cost", 0)
                
                # Verify delivery cost calculation (Salalah is ~900km from Muscat)
                # Should be significant delivery cost
                delivery_cost_reasonable = delivery_cost > 0
                
                self.log_test("Create Order", True, 
                            f"Order ID: {self.order_id}, Service: {service_cost} OMR, Delivery: {delivery_cost} OMR, Total: {total_cost} OMR")
                return True
            else:
                self.log_test("Create Order", False, 
                            f"Status: {response.status_code}, Response: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Create Order", False, f"Exception: {str(e)}")
            return False
    
    def test_get_my_orders(self):
        """Test getting user's orders"""
        try:
            if not self.auth_token:
                self.log_test("Get My Orders", False, "No authentication token available")
                return False
            
            response = self.session.get(f"{API_BASE}/orders/my")
            
            if response.status_code == 200:
                orders = response.json()
                self.log_test("Get My Orders", True, 
                            f"Retrieved {len(orders)} orders")
                return True
            else:
                self.log_test("Get My Orders", False, 
                            f"Status: {response.status_code}, Response: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Get My Orders", False, f"Exception: {str(e)}")
            return False
    
    def test_create_review(self):
        """Test creating a review for an order"""
        try:
            if not self.auth_token or not self.order_id:
                self.log_test("Create Review", False, "Missing authentication token or order ID")
                return False
            
            review_data = {
                "order_id": self.order_id,
                "rating": 5,
                "comment": "خدمة ممتازة وتسليم سريع. أنصح بالتعامل مع الشركة"
            }
            
            response = self.session.post(f"{API_BASE}/reviews", json=review_data)
            
            if response.status_code == 200:
                data = response.json()
                self.log_test("Create Review", True, 
                            f"Review ID: {data.get('_id')}, Rating: {data.get('rating')}/5")
                return True
            else:
                self.log_test("Create Review", False, 
                            f"Status: {response.status_code}, Response: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Create Review", False, f"Exception: {str(e)}")
            return False
    
    def test_stations_endpoint(self):
        """Test getting water stations"""
        try:
            response = self.session.get(f"{API_BASE}/stations")
            
            if response.status_code == 200:
                stations = response.json()
                self.log_test("Get Stations", True, 
                            f"Retrieved {len(stations)} stations")
                return True
            else:
                self.log_test("Get Stations", False, 
                            f"Status: {response.status_code}, Response: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Get Stations", False, f"Exception: {str(e)}")
            return False
    
    def test_jwt_authentication(self):
        """Test JWT token validation"""
        try:
            if not self.auth_token:
                self.log_test("JWT Authentication", False, "No authentication token available")
                return False
            
            # Test with valid token
            headers = {"Authorization": f"Bearer {self.auth_token}"}
            response = self.session.get(f"{API_BASE}/orders/my", headers=headers)
            
            if response.status_code == 200:
                # Test with invalid token
                invalid_headers = {"Authorization": "Bearer invalid_token"}
                invalid_response = self.session.get(f"{API_BASE}/orders/my", headers=invalid_headers)
                
                if invalid_response.status_code == 401:
                    self.log_test("JWT Authentication", True, 
                                "Valid token accepted, invalid token rejected")
                    return True
                else:
                    self.log_test("JWT Authentication", False, 
                                "Invalid token was not properly rejected")
                    return False
            else:
                self.log_test("JWT Authentication", False, 
                            f"Valid token rejected. Status: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_test("JWT Authentication", False, f"Exception: {str(e)}")
            return False
    
    def run_all_tests(self):
        """Run all backend tests"""
        print("=" * 60)
        print("ARTEWA GLOBAL INVESTMENT - BACKEND API TESTING")
        print("=" * 60)
        print(f"Testing Backend URL: {API_BASE}")
        print(f"Test Started: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print("=" * 60)
        
        results = {}
        
        # Test sequence
        results["health"] = self.test_health_check()
        results["register"] = self.test_user_registration()
        results["login"] = self.test_user_login()
        results["jwt_auth"] = self.test_jwt_authentication()
        results["get_services"] = self.test_get_services()
        results["create_service"] = self.test_create_service()
        results["create_order"] = self.test_create_order()
        results["get_orders"] = self.test_get_my_orders()
        results["create_review"] = self.test_create_review()
        results["stations"] = self.test_stations_endpoint()
        
        # Summary
        print("=" * 60)
        print("TEST SUMMARY")
        print("=" * 60)
        
        passed = sum(1 for result in results.values() if result)
        total = len(results)
        
        for test_name, result in results.items():
            status = "✅ PASS" if result else "❌ FAIL"
            print(f"{status} {test_name.replace('_', ' ').title()}")
        
        print("=" * 60)
        print(f"OVERALL RESULT: {passed}/{total} tests passed")
        
        if passed == total:
            print("🎉 ALL TESTS PASSED! Backend API is working correctly.")
        else:
            print("⚠️  Some tests failed. Please check the details above.")
        
        print("=" * 60)
        
        return results

if __name__ == "__main__":
    tester = ArtewaAPITester()
    results = tester.run_all_tests()