from sqlalchemy.orm import Session

from app.models.user import User
from app.schemas.auth import SignupRequest
from app.core.security import (hash_password,create_access_token,verify_password)
def create_user(signup_data: SignupRequest,db: Session):

    existing_user = (
        db.query(User)
        .filter(
            User.email == signup_data.email
        )
        .first()
    )

    if existing_user:
        raise ValueError(
            "Email already registered"
        )

    user = User(
        name=signup_data.name,
        email=signup_data.email,
        password_hash=hash_password(
            signup_data.password
        )
    )

    db.add(user)

    db.commit()

    db.refresh(user)

    return user

def login_user(email: str,password: str,db: Session):
    user = (db.query(User).filter(User.email == email).first())

    if not user:
        raise ValueError("Invalid credentials")

    if not verify_password(password,user.password_hash):
        raise ValueError("Invalid credentials")
    token = create_access_token({
        "user_id": user.id,
        "email": user.email})
    
    return token
