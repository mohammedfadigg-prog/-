#!/usr/bin/env python3
"""
Debug JWT Authentication Issue
"""

import requests
import json

BACKEND_URL = "https://filtration-service.preview.emergentagent.com"
API_BASE = f"{BACKEND_URL}/api"

def test_jwt_debug():
    session = requests.Session()
    
    # First register a user
    user_data = {
        "email": "test.jwt2@example.com",
        "password": "TestPass123!",
        "name": "JWT Test User",
        "phone": "+968 9999 9999",
        "address": "Test Address",
        "location": {"lat": 23.5859, "lng": 58.4059}
    }
    
    print("1. Registering user...")
    reg_response = session.post(f"{API_BASE}/auth/register", json=user_data)
    print(f"Registration Status: {reg_response.status_code}")
    
    if reg_response.status_code == 200:
        reg_data = reg_response.json()
        token = reg_data.get("token")
        print(f"Token received: {bool(token)}")
        
        # Test with valid token
        print("\n2. Testing with valid token...")
        headers = {"Authorization": f"Bearer {token}"}
        valid_response = session.get(f"{API_BASE}/orders/my", headers=headers)
        print(f"Valid token response: {valid_response.status_code}")
        print(f"Valid token response body: {valid_response.text[:200]}")
        
        # Test with invalid token
        print("\n3. Testing with invalid token...")
        invalid_headers = {"Authorization": "Bearer invalid_token_here"}
        invalid_response = session.get(f"{API_BASE}/orders/my", headers=invalid_headers)
        print(f"Invalid token response: {invalid_response.status_code}")
        print(f"Invalid token response body: {invalid_response.text}")
        
        # Test with malformed token
        print("\n4. Testing with malformed token...")
        malformed_headers = {"Authorization": "Bearer "}
        malformed_response = session.get(f"{API_BASE}/orders/my", headers=malformed_headers)
        print(f"Malformed token response: {malformed_response.status_code}")
        print(f"Malformed token response body: {malformed_response.text}")
        
        # Test without token
        print("\n5. Testing without token...")
        no_token_response = session.get(f"{API_BASE}/orders/my")
        print(f"No token response: {no_token_response.status_code}")
        print(f"No token response body: {no_token_response.text}")
        
    else:
        print(f"Registration failed: {reg_response.text}")

if __name__ == "__main__":
    test_jwt_debug()