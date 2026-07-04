import asyncio
import sys
import os

# Add the parent directory to sys.path to allow importing from app
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.database import database
from app.core.security import hash_password
from app.repositories.user_repository import create_user, get_user_by_email
from pymongo.errors import DuplicateKeyError

async def add_admin_account(email: str, name: str, password: str):
    existing_user = await get_user_by_email(email)
    if existing_user:
        print(f"User with email {email} already exists. Skipping creation.")
        return

    hashed_pw = hash_password(password)
    
    try:
        # Create user via repository (will have role="user" initially)
        user = await create_user(
            name=name,
            email=email,
            hashed_password=hashed_pw,
            is_email_verified=True,
        )
        
        # Promote to admin manually
        users_collection = database["users"]
        await users_collection.update_one(
            {"_id": user["_id"]},
            {"$set": {"role": "admin"}}
        )
        
        print(f"Successfully created admin account for {email}")
        
    except DuplicateKeyError:
        print("A user with this email or name already exists.")
    except Exception as e:
        print(f"An error occurred: {e}")

if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("Usage: python scripts/add_admin.py <email> <name>")
        print("Example: python scripts/add_admin.py admin@oxygene.fm Admin")
        sys.exit(1)
    
    email = sys.argv[1]
    name = sys.argv[2]
    # Hardcoded password as requested
    password = "[PASSWORD]"
    
    print(f"Creating admin account for {email}...")
    asyncio.run(add_admin_account(email, name, password))
