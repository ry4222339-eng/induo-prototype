import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from pathlib import Path
import uuid
from datetime import datetime

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Sample base64 image (1x1 pixel placeholder - in production use real images)
SAMPLE_IMAGE = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="

async def seed_database():
    # MongoDB connection
    mongo_url = os.environ['MONGO_URL']
    client = AsyncIOMotorClient(mongo_url)
    db = client[os.environ['DB_NAME']]
    
    print("🌱 Seeding database with sample data...")
    
    # Sample products
    products = [
        {
            "id": str(uuid.uuid4()),
            "name_en": "Fresh Potatoes",
            "name_hi": "ताज़ा आलू",
            "description_en": "Premium quality farm-fresh potatoes",
            "description_hi": "प्रीमियम गुणवत्ता ताज़ा आलू",
            "image_base64": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
            "normal_price": 50.0,
            "group_price": 35.0,
            "group_size": 5,
            "category": "vegetables",
            "unit": "kg",
            "stock": 1000,
            "active": True,
            "created_at": datetime.utcnow()
        },
        {
            "id": str(uuid.uuid4()),
            "name_en": "Fresh Tomatoes",
            "name_hi": "ताज़ा टमाटर",
            "description_en": "Red, ripe and juicy tomatoes",
            "description_hi": "लाल, पके और रसीले टमाटर",
            "image_base64": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mP8z8DwHwMDIwMjgzADAwANQQEE3JKBnAAAAABJRU5ErkJggg==",
            "normal_price": 60.0,
            "group_price": 40.0,
            "group_size": 5,
            "category": "vegetables",
            "unit": "kg",
            "stock": 500,
            "active": True,
            "created_at": datetime.utcnow()
        },
        {
            "id": str(uuid.uuid4()),
            "name_en": "Fresh Onions",
            "name_hi": "ताज़ा प्याज",
            "description_en": "High quality fresh onions",
            "description_hi": "उच्च गुणवत्ता ताज़ा प्याज",
            "image_base64": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mNkYPhfDwAFjAyMDAwAAKQBAeHZGJjwAAAAAElFTkSuQmCC",
            "normal_price": 40.0,
            "group_price": 28.0,
            "group_size": 5,
            "category": "vegetables",
            "unit": "kg",
            "stock": 800,
            "active": True,
            "created_at": datetime.utcnow()
        },
        {
            "id": str(uuid.uuid4()),
            "name_en": "Basmati Rice",
            "name_hi": "बासमती चावल",
            "description_en": "Premium quality basmati rice",
            "description_hi": "प्रीमियम गुणवत्ता बासमती चावल",
            "image_base64": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mNkYGD4DwABBgALjAyMAAABNwAc7VKESwAAAABJRU5ErkJggg==",
            "normal_price": 180.0,
            "group_price": 150.0,
            "group_size": 10,
            "category": "grocery",
            "unit": "kg",
            "stock": 300,
            "active": True,
            "created_at": datetime.utcnow()
        },
        {
            "id": str(uuid.uuid4()),
            "name_en": "Wheat Flour",
            "name_hi": "गेहूं का आटा",
            "description_en": "Pure whole wheat flour",
            "description_hi": "शुद्ध गेहूं का आटा",
            "image_base64": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mNkYGCoBwADhgGAWjR9awAAAABJRU5ErkJggg==",
            "normal_price": 45.0,
            "group_price": 35.0,
            "group_size": 8,
            "category": "grocery",
            "unit": "kg",
            "stock": 500,
            "active": True,
            "created_at": datetime.utcnow()
        },
    ]
    
    # Insert products
    existing_products = await db.products.count_documents({})
    if existing_products == 0:
        result = await db.products.insert_many(products)
        print(f"✅ Inserted {len(result.inserted_ids)} products")
    else:
        print(f"ℹ️  {existing_products} products already exist, skipping...")
    
    # Sample pickup points
    pickup_points = [
        {
            "id": str(uuid.uuid4()),
            "name": "Main Market Pickup",
            "address": "Shop #12, Main Market",
            "village": "Central Area",
            "agent_name": "Raj Kumar",
            "agent_phone": "+919876543210",
            "active": True
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Village Center Point",
            "address": "Near Village Panchayat",
            "village": "Rampur",
            "agent_name": "Sita Devi",
            "agent_phone": "+919876543211",
            "active": True
        }
    ]
    
    existing_points = await db.pickup_points.count_documents({})
    if existing_points == 0:
        result = await db.pickup_points.insert_many(pickup_points)
        print(f"✅ Inserted {len(result.inserted_ids)} pickup points")
    else:
        print(f"ℹ️  {existing_points} pickup points already exist, skipping...")
    
    print("✨ Database seeded successfully!")
    client.close()

if __name__ == "__main__":
    asyncio.run(seed_database())
