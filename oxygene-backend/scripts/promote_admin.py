import asyncio
import sys
import os

# Add the parent directory to sys.path to allow importing from app
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.database import database

async def promote_admin(email: str):
    users_collection = database["users"]
    result = await users_collection.update_one(
        {"email": email.lower()},
        {"$set": {"role": "admin"}}
    )
    
    if result.matched_count == 0:
        print(f"User with email {email} not found.")
    elif result.modified_count == 0:
        print(f"User with email {email} is already an admin.")
    else:
        print(f"Successfully promoted {email} to admin.")

if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Usage: python promote_admin.py <user_email>")
        sys.exit(1)
    
    email = sys.argv[1]
    asyncio.run(promote_admin(email))
