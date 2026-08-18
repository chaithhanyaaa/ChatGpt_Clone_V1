from pydantic import BaseModel, EmailStr,Field

class SignupRequest(BaseModel):

    name: str

    email: EmailStr

    password: str = Field(
        min_length=8,
        max_length=72
    )



class SignupResponse(BaseModel):

    message: str

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class LoginResponse(BaseModel):
    access_token: str
    token_type: str