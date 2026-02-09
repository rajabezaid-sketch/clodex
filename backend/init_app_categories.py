#!/usr/bin/env python3
"""
Script to initialize default Android app categories
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
import uuid
from datetime import datetime, timezone

# Get MongoDB connection info from environment
MONGO_URL = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
DB_NAME = os.environ.get('DB_NAME', 'test_database')

# Default Android App Categories
DEFAULT_APP_CATEGORIES = [
    {"name": "Games", "slug": "games", "icon": "🎮"},
    {"name": "Social", "slug": "social", "icon": "💬"},
    {"name": "Tools", "slug": "tools", "icon": "🔧"},
    {"name": "Entertainment", "slug": "entertainment", "icon": "🎬"},
    {"name": "Education", "slug": "education", "icon": "📚"},
    {"name": "Photography", "slug": "photography", "icon": "📷"},
    {"name": "Productivity", "slug": "productivity", "icon": "📊"},
    {"name": "Music", "slug": "music", "icon": "🎵"},
    {"name": "Health & Fitness", "slug": "health", "icon": "💪"},
    {"name": "Shopping", "slug": "shopping", "icon": "🛒"},
]

async def init_app_categories():
    """Initialize default Android app categories"""
    client = AsyncIOMotorClient(MONGO_URL)
    db = client[DB_NAME]
    
    try:
        # Check if categories already exist
        existing_count = await db.app_categories.count_documents({})
        
        if existing_count > 0:
            print(f"✓ Android app categories already exist ({existing_count} categories)")
            return
        
        # Insert default categories
        categories = []
        for cat in DEFAULT_APP_CATEGORIES:
            category = {
                "id": str(uuid.uuid4()),
                "name": cat["name"],
                "slug": cat["slug"],
                "icon": cat["icon"],
                "count": 0,
                "created_at": datetime.now(timezone.utc).isoformat()
            }
            categories.append(category)
        
        await db.app_categories.insert_many(categories)
        print(f"✓ Created {len(categories)} default Android app categories")
        
        # Print categories
        print("\nCreated categories:")
        for cat in categories:
            print(f"  - {cat['icon']} {cat['name']} ({cat['slug']})")
        
    except Exception as e:
        print(f"✗ Error initializing app categories: {e}")
    finally:
        client.close()

if __name__ == "__main__":
    print("Initializing Android app categories...")
    asyncio.run(init_app_categories())
    print("\nDone!")
