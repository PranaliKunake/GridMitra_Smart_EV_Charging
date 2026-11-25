from typing import Optional
from pydantic import BaseModel, EmailStr, Field

class RegisterSchema(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)
    role: str = Field(default="RESIDENT", pattern="^(RESIDENT|SOCIETY_ADMIN|SIMULATION_OPERATOR)$")
    society_id: Optional[int] = None
    flat_number: Optional[str] = Field(default=None, max_length=50)
    phone_number: Optional[str] = Field(default=None, max_length=20)

class LoginSchema(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1)

class RefreshTokenSchema(BaseModel):
    refresh_token: str
