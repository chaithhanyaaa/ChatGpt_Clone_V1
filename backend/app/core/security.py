from datetime import datetime
from datetime import timedelta

from passlib.context import CryptContext
from app.core.config import settings
from jose import jwt
from jose import JWTError
pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)

def hash_password(password: str):
    print("reached here")
    print(password)
    print(type(password))

    hashed_password=pwd_context.hash(password)
    print("hashpass:")
    print(hashed_password)
    return hashed_password

def verify_password(
    plain_password: str,
    hashed_password: str
):

    return pwd_context.verify(
        plain_password,
        hashed_password
    )



from datetime import datetime, timedelta, timezone
from jose import JWTError, jwt # Or 'import jwt' depending on your library

def create_access_token(data: dict):
    payload = data.copy()
    
    expire = datetime.now(timezone.utc) + timedelta(
        minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
    )
    
    payload["exp"] = expire
    
    token = jwt.encode(
        payload, 
        settings.JWT_SECRET, 
        algorithm=settings.JWT_ALGORITHM
    )
    return token

def decode_access_token(token: str):
    try:
        payload = jwt.decode(
            token, 
            settings.JWT_SECRET, 
            algorithms=[settings.JWT_ALGORITHM]
        )
        return payload
    except JWTError as e :
        print(f"JWT Decoding failed error: {e}")
        return None
