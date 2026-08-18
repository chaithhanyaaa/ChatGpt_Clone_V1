from fastapi import APIRouter
from fastapi import Depends
from fastapi import HTTPException

from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.auth import (
    SignupRequest,
    SignupResponse,
    LoginRequest,
    LoginResponse
)
from app.services.auth_service import create_user,login_user


router = APIRouter(
    prefix="/auth",
    tags=["Auth"]
)


@router.post(
    "/signup",
    response_model=SignupResponse
)
def signup(
    signup_data: SignupRequest,
    db: Session = Depends(get_db)
):

    try:

        create_user(
            signup_data=signup_data,
            db=db
        )

        return SignupResponse(
            message="User created successfully"
        )

    except ValueError as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )



@router.post("/login",response_model=LoginResponse)
def login(
    request: LoginRequest,
    db: Session = Depends(get_db)
):

    try:

        token = login_user(
            email=request.email,
            password=request.password,
            db=db
        )

        return LoginResponse(
            access_token=token,
            token_type="bearer"
        )

    except ValueError as e:

        raise HTTPException(
            status_code=401,
            detail=str(e)
        )