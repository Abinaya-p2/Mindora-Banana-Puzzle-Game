
from app.database.connection import SessionLocal
from app.models.user import User

db = SessionLocal()

try:
    users = db.query(User).all()

    print("\n--- REGISTERED USERS ---")

    for user in users:
        print(
            "ID:", user.user_id,
            "| Email:", repr(user.email)
        )

    print("------------------------")

finally:
    db.close()
