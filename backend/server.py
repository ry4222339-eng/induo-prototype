from fastapi import FastAPI, APIRouter, HTTPException, Depends, Header
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timedelta
from bson import ObjectId
import random
import string

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

# ============ MODELS ============

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    phone: str
    name: Optional[str] = None
    language: str = "en"  # en or hi
    referral_code: str = Field(default_factory=lambda: ''.join(random.choices(string.ascii_uppercase + string.digits, k=6)))
    referred_by: Optional[str] = None
    rewards: float = 0.0
    created_at: datetime = Field(default_factory=datetime.utcnow)

class UserCreate(BaseModel):
    phone: str
    name: str
    language: str = "en"
    referred_by: Optional[str] = None

class Product(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name_en: str
    name_hi: str
    description_en: str
    description_hi: str
    image_base64: str
    normal_price: float
    group_price: float
    group_size: int
    category: str
    unit: str  # kg, piece, etc
    stock: int
    active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)

class ProductCreate(BaseModel):
    name_en: str
    name_hi: str
    description_en: str
    description_hi: str
    image_base64: str
    normal_price: float
    group_price: float
    group_size: int
    category: str
    unit: str
    stock: int

class Group(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    product_id: str
    created_by: str  # user_id
    members: List[str] = []  # user_ids
    required_count: int
    current_count: int = 0
    status: str = "active"  # active, completed, expired
    expires_at: datetime
    created_at: datetime = Field(default_factory=datetime.utcnow)

class GroupCreate(BaseModel):
    product_id: str
    user_id: str

class GroupJoin(BaseModel):
    group_id: str
    user_id: str

class Order(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    group_id: str
    product_id: str
    quantity: int
    amount: float
    payment_method: str  # upi, cod
    payment_status: str = "pending"  # pending, verified, failed
    delivery_status: str = "pending"  # pending, assigned, delivered
    pickup_point_id: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

class OrderCreate(BaseModel):
    user_id: str
    group_id: str
    product_id: str
    quantity: int
    amount: float
    payment_method: str
    pickup_point_id: Optional[str] = None

class PickupPoint(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    address: str
    village: str
    agent_name: str
    agent_phone: str
    active: bool = True

class PickupPointCreate(BaseModel):
    name: str
    address: str
    village: str
    agent_name: str
    agent_phone: str

class FlashDeal(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    product_id: str
    discount_percent: float
    start_time: datetime
    end_time: datetime
    quantity_limit: int
    active: bool = True

class FlashDealCreate(BaseModel):
    product_id: str
    discount_percent: float
    start_time: datetime
    end_time: datetime
    quantity_limit: int

# ============ USER ENDPOINTS ============

@api_router.post("/users", response_model=User)
async def create_user(user_data: UserCreate):
    # Check if user exists
    existing = await db.users.find_one({"phone": user_data.phone})
    if existing:
        return User(**existing)
    
    user = User(**user_data.dict())
    await db.users.insert_one(user.dict())
    return user

@api_router.get("/users/phone/{phone}", response_model=User)
async def get_user_by_phone(phone: str):
    user = await db.users.find_one({"phone": phone})
    if not user:
        raise HTTPException(404, "User not found")
    return User(**user)

@api_router.get("/users/{user_id}", response_model=User)
async def get_user(user_id: str):
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(404, "User not found")
    return User(**user)

@api_router.put("/users/{user_id}")
async def update_user(user_id: str, name: Optional[str] = None, language: Optional[str] = None):
    update_data = {}
    if name:
        update_data["name"] = name
    if language:
        update_data["language"] = language
    
    await db.users.update_one({"id": user_id}, {"$set": update_data})
    return {"success": True}

# ============ PRODUCT ENDPOINTS ============

@api_router.get("/products", response_model=List[Product])
async def get_products(skip: int = 0, limit: int = 20, category: Optional[str] = None):
    query = {"active": True}
    if category:
        query["category"] = category
    
    products = await db.products.find(query).skip(skip).limit(limit).to_list(limit)
    return [Product(**p) for p in products]

@api_router.get("/products/{product_id}", response_model=Product)
async def get_product(product_id: str):
    product = await db.products.find_one({"id": product_id})
    if not product:
        raise HTTPException(404, "Product not found")
    return Product(**product)

@api_router.post("/products", response_model=Product)
async def create_product(product_data: ProductCreate):
    product = Product(**product_data.dict())
    await db.products.insert_one(product.dict())
    return product

@api_router.put("/products/{product_id}")
async def update_product(product_id: str, update_data: dict):
    await db.products.update_one({"id": product_id}, {"$set": update_data})
    return {"success": True}

# ============ GROUP ENDPOINTS ============

@api_router.post("/groups", response_model=Group)
async def create_group(group_data: GroupCreate):
    # Get product to know group size
    product = await db.products.find_one({"id": group_data.product_id})
    if not product:
        raise HTTPException(404, "Product not found")
    
    # Check if user already has an active group for this product
    existing = await db.groups.find_one({
        "product_id": group_data.product_id,
        "created_by": group_data.user_id,
        "status": "active"
    })
    if existing:
        return Group(**existing)
    
    group = Group(
        product_id=group_data.product_id,
        created_by=group_data.user_id,
        members=[group_data.user_id],
        required_count=product["group_size"],
        current_count=1,
        expires_at=datetime.utcnow() + timedelta(hours=24)
    )
    
    await db.groups.insert_one(group.dict())
    return group

@api_router.post("/groups/join")
async def join_group(join_data: GroupJoin):
    # Get group with atomic operation
    group = await db.groups.find_one({"id": join_data.group_id})
    if not group:
        raise HTTPException(404, "Group not found")
    
    if group["status"] != "active":
        raise HTTPException(400, "Group is not active")
    
    if join_data.user_id in group["members"]:
        return {"success": True, "message": "Already a member", "group": Group(**group)}
    
    if group["current_count"] >= group["required_count"]:
        raise HTTPException(400, "Group is full")
    
    # Atomic update to prevent race condition
    result = await db.groups.update_one(
        {
            "id": join_data.group_id,
            "current_count": {"$lt": group["required_count"]},
            "status": "active"
        },
        {
            "$push": {"members": join_data.user_id},
            "$inc": {"current_count": 1}
        }
    )
    
    if result.modified_count == 0:
        raise HTTPException(400, "Failed to join group (may be full)")
    
    # Check if group is now complete
    updated_group = await db.groups.find_one({"id": join_data.group_id})
    if updated_group["current_count"] >= updated_group["required_count"]:
        await db.groups.update_one(
            {"id": join_data.group_id},
            {"$set": {"status": "completed"}}
        )
        updated_group["status"] = "completed"
    
    return {"success": True, "message": "Joined successfully", "group": Group(**updated_group)}

@api_router.get("/groups/{group_id}", response_model=Group)
async def get_group(group_id: str):
    group = await db.groups.find_one({"id": group_id})
    if not group:
        raise HTTPException(404, "Group not found")
    return Group(**group)

@api_router.get("/groups/product/{product_id}", response_model=List[Group])
async def get_product_groups(product_id: str, status: str = "active"):
    groups = await db.groups.find({
        "product_id": product_id,
        "status": status
    }).to_list(100)
    return [Group(**g) for g in groups]

@api_router.get("/groups/user/{user_id}", response_model=List[Group])
async def get_user_groups(user_id: str):
    groups = await db.groups.find({
        "members": user_id
    }).to_list(100)
    return [Group(**g) for g in groups]

# ============ ORDER ENDPOINTS ============

@api_router.post("/orders", response_model=Order)
async def create_order(order_data: OrderCreate):
    order = Order(**order_data.dict())
    await db.orders.insert_one(order.dict())
    return order

@api_router.get("/orders/user/{user_id}", response_model=List[Order])
async def get_user_orders(user_id: str):
    orders = await db.orders.find({"user_id": user_id}).sort("created_at", -1).to_list(100)
    return [Order(**o) for o in orders]

@api_router.get("/orders/{order_id}", response_model=Order)
async def get_order(order_id: str):
    order = await db.orders.find_one({"id": order_id})
    if not order:
        raise HTTPException(404, "Order not found")
    return Order(**order)

@api_router.put("/orders/{order_id}/payment-status")
async def update_payment_status(order_id: str, status: str):
    await db.orders.update_one(
        {"id": order_id},
        {"$set": {"payment_status": status}}
    )
    return {"success": True}

@api_router.put("/orders/{order_id}/delivery-status")
async def update_delivery_status(order_id: str, status: str, pickup_point_id: Optional[str] = None):
    update_data = {"delivery_status": status}
    if pickup_point_id:
        update_data["pickup_point_id"] = pickup_point_id
    
    await db.orders.update_one(
        {"id": order_id},
        {"$set": update_data}
    )
    return {"success": True}

@api_router.get("/orders", response_model=List[Order])
async def get_all_orders(skip: int = 0, limit: int = 50):
    orders = await db.orders.find().sort("created_at", -1).skip(skip).limit(limit).to_list(limit)
    return [Order(**o) for o in orders]

# ============ PICKUP POINT ENDPOINTS ============

@api_router.post("/pickup-points", response_model=PickupPoint)
async def create_pickup_point(point_data: PickupPointCreate):
    point = PickupPoint(**point_data.dict())
    await db.pickup_points.insert_one(point.dict())
    return point

@api_router.get("/pickup-points", response_model=List[PickupPoint])
async def get_pickup_points():
    points = await db.pickup_points.find({"active": True}).to_list(100)
    return [PickupPoint(**p) for p in points]

@api_router.get("/pickup-points/{point_id}", response_model=PickupPoint)
async def get_pickup_point(point_id: str):
    point = await db.pickup_points.find_one({"id": point_id})
    if not point:
        raise HTTPException(404, "Pickup point not found")
    return PickupPoint(**point)

# ============ FLASH DEAL ENDPOINTS ============

@api_router.post("/flash-deals", response_model=FlashDeal)
async def create_flash_deal(deal_data: FlashDealCreate):
    deal = FlashDeal(**deal_data.dict())
    await db.flash_deals.insert_one(deal.dict())
    return deal

@api_router.get("/flash-deals/active", response_model=List[FlashDeal])
async def get_active_flash_deals():
    now = datetime.utcnow()
    deals = await db.flash_deals.find({
        "active": True,
        "start_time": {"$lte": now},
        "end_time": {"$gte": now}
    }).to_list(100)
    return [FlashDeal(**d) for d in deals]

# ============ ADMIN/ANALYTICS ENDPOINTS ============

@api_router.get("/admin/stats")
async def get_stats():
    total_users = await db.users.count_documents({})
    total_products = await db.products.count_documents({"active": True})
    total_orders = await db.orders.count_documents({})
    completed_groups = await db.groups.count_documents({"status": "completed"})
    active_groups = await db.groups.count_documents({"status": "active"})
    
    # Calculate revenue
    pipeline = [
        {"$match": {"payment_status": "verified"}},
        {"$group": {"_id": None, "total": {"$sum": "$amount"}}}
    ]
    revenue_result = await db.orders.aggregate(pipeline).to_list(1)
    total_revenue = revenue_result[0]["total"] if revenue_result else 0
    
    return {
        "total_users": total_users,
        "total_products": total_products,
        "total_orders": total_orders,
        "completed_groups": completed_groups,
        "active_groups": active_groups,
        "total_revenue": total_revenue
    }

@api_router.get("/")
async def root():
    return {"message": "Induo API v1.0", "status": "running"}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
