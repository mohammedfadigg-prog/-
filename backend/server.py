from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from pymongo import MongoClient
from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime, timedelta
from bson import ObjectId
import jwt
import bcrypt
import os
from dotenv import load_dotenv
import math
from geopy.distance import geodesic

load_dotenv()

app = FastAPI(title="Artewa Global Investment API")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB connection
client = MongoClient(os.getenv("MONGO_URL"))
db = client.artewa_db

# JWT Secret
JWT_SECRET = "your-secret-key"
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24

security = HTTPBearer()

# Pydantic models
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    phone: str
    address: str
    location: Optional[dict] = None  # {"lat": float, "lng": float}

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class ServiceItem(BaseModel):
    name: str
    base_price: float
    description: str
    category: str  # "filter", "maintenance", "delivery"
    image_base64: Optional[str] = None

class OrderCreate(BaseModel):
    service_id: str
    quantity: int
    delivery_address: str
    delivery_location: dict  # {"lat": float, "lng": float}
    payment_method: str  # "cash", "card"
    notes: Optional[str] = None

class ReviewCreate(BaseModel):
    order_id: str
    rating: int  # 1-5
    comment: Optional[str] = None

# Helper functions
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed_password.encode('utf-8'))

def create_jwt_token(user_id: str) -> str:
    payload = {
        "user_id": user_id,
        "exp": datetime.utcnow() + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def verify_jwt_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = payload.get("user_id")
        if user_id is None:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
        return user_id
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

def calculate_delivery_cost(user_location: dict) -> float:
    """Calculate delivery cost based on distance from Muscat"""
    muscat_coords = (23.5859, 58.4059)  # Muscat coordinates
    user_coords = (user_location["lat"], user_location["lng"])
    
    distance_km = geodesic(muscat_coords, user_coords).kilometers
    
    # Base delivery cost
    base_cost = 0
    
    # Add 35 OMR for every 50km beyond Muscat
    if distance_km > 50:
        extra_segments = math.ceil((distance_km - 50) / 50)
        base_cost += extra_segments * 35
    
    return base_cost

def calculate_final_price(base_price: float) -> float:
    """Add 10% profit margin"""
    return base_price * 1.10

# Routes
@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "service": "Artewa Global Investment API"}

@app.post("/api/auth/register")
async def register(user_data: UserCreate):
    # Check if user already exists
    existing_user = db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="User already exists")
    
    # Hash password
    hashed_password = hash_password(user_data.password)
    
    # Create user
    user_doc = {
        "email": user_data.email,
        "password": hashed_password,
        "name": user_data.name,
        "phone": user_data.phone,
        "address": user_data.address,
        "location": user_data.location,
        "created_at": datetime.utcnow(),
        "role": "customer"
    }
    
    result = db.users.insert_one(user_doc)
    token = create_jwt_token(str(result.inserted_id))
    
    return {
        "message": "User registered successfully",
        "token": token,
        "user": {
            "id": str(result.inserted_id),
            "name": user_data.name,
            "email": user_data.email
        }
    }

@app.post("/api/auth/login")
async def login(login_data: UserLogin):
    # Find user
    user = db.users.find_one({"email": login_data.email})
    if not user or not verify_password(login_data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_jwt_token(str(user["_id"]))
    
    return {
        "message": "Login successful",
        "token": token,
        "user": {
            "id": str(user["_id"]),
            "name": user["name"],
            "email": user["email"]
        }
    }

@app.get("/api/services")
async def get_services():
    services = list(db.services.find())
    for service in services:
        service["_id"] = str(service["_id"])
        service["final_price"] = calculate_final_price(service["base_price"])
    return services

@app.post("/api/services")
async def create_service(service: ServiceItem, user_id: str = Depends(verify_jwt_token)):
    # Only admin can create services (for now, any authenticated user)
    service_doc = service.dict()
    service_doc["created_at"] = datetime.utcnow()
    service_doc["final_price"] = calculate_final_price(service.base_price)
    
    result = db.services.insert_one(service_doc)
    service_doc["_id"] = str(result.inserted_id)
    
    return service_doc

@app.post("/api/orders")
async def create_order(order_data: OrderCreate, user_id: str = Depends(verify_jwt_token)):
    # Get service details
    service = db.services.find_one({"_id": ObjectId(order_data.service_id)})
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")
    
    # Get user details
    user = db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Calculate costs
    service_cost = calculate_final_price(service["base_price"]) * order_data.quantity
    delivery_cost = calculate_delivery_cost(order_data.delivery_location)
    total_cost = service_cost + delivery_cost
    
    # Create order
    order_doc = {
        "user_id": user_id,
        "service_id": order_data.service_id,
        "service_name": service["name"],
        "quantity": order_data.quantity,
        "service_cost": service_cost,
        "delivery_cost": delivery_cost,
        "total_cost": total_cost,
        "delivery_address": order_data.delivery_address,
        "delivery_location": order_data.delivery_location,
        "payment_method": order_data.payment_method,
        "notes": order_data.notes,
        "status": "pending",
        "created_at": datetime.utcnow()
    }
    
    result = db.orders.insert_one(order_doc)
    order_doc["_id"] = str(result.inserted_id)
    
    return order_doc

@app.get("/api/orders/my")
async def get_my_orders(user_id: str = Depends(verify_jwt_token)):
    orders = list(db.orders.find({"user_id": user_id}).sort("created_at", -1))
    for order in orders:
        order["_id"] = str(order["_id"])
    return orders

@app.post("/api/reviews")
async def create_review(review_data: ReviewCreate, user_id: str = Depends(verify_jwt_token)):
    # Check if order exists and belongs to user
    order = db.orders.find_one({"_id": ObjectId(review_data.order_id), "user_id": user_id})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    # Check if review already exists
    existing_review = db.reviews.find_one({"order_id": review_data.order_id, "user_id": user_id})
    if existing_review:
        raise HTTPException(status_code=400, detail="Review already exists")
    
    review_doc = {
        "order_id": review_data.order_id,
        "user_id": user_id,
        "rating": review_data.rating,
        "comment": review_data.comment,
        "created_at": datetime.utcnow()
    }
    
    result = db.reviews.insert_one(review_doc)
    review_doc["_id"] = str(result.inserted_id)
    
    return review_doc

@app.get("/api/stations")
async def get_stations():
    """Get water stations based on license plates (مناطق حسب اللوحة)"""
    stations = [
        {"id": "1", "name": "محافظة مسقط", "plate_code": "مسقط", "coverage_area": "مسقط والمناطق المجاورة"},
        {"id": "2", "name": "محافظة ظفار", "plate_code": "ظفار", "coverage_area": "صلالة وظفار"},
        {"id": "3", "name": "محافظة الداخلية", "plate_code": "نزوى", "coverage_area": "نزوى والداخلية"},
        {"id": "4", "name": "محافظة الشمالية", "plate_code": "صحار", "coverage_area": "صحار والباطنة الشمالية"},
        {"id": "5", "name": "محافظة الجنوبية", "plate_code": "الرستاق", "coverage_area": "الباطنة الجنوبية"}
    ]
    return stations

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)