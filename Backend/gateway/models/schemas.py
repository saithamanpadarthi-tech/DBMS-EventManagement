from datetime import datetime
from pydantic import BaseModel

class SignupSchema(BaseModel):
    fullname: str
    phone: str | None = None
    email: str
    password: str
    retypepassword: str | None = None
    role: int = 3

class SigninSchema(BaseModel):
    username: str
    password: str
    
class UserSchema(BaseModel):
    id: int | None = None
    fullname: str
    phone: str | None = None
    email: str
    password: str | None = None
    role: int
    status: int

class EventCreateSchema(BaseModel):
    title: str
    description: str | None = None
    location: str | None = None
    interest: str | None = None
    start_at: datetime
    end_at: datetime
