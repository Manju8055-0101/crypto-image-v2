import base64
import hashlib
import os
import secrets
import smtplib
from datetime import datetime, timedelta
from email.message import EmailMessage
from typing import Optional, List

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from jose import jwt, JWTError
from passlib.context import CryptContext
from pydantic import BaseModel, EmailStr, ConfigDict
from sqlalchemy import Column, Integer, String, DateTime, LargeBinary, Text, select, text
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import declarative_base, sessionmaker

load_dotenv()

DB_USER = os.getenv("DB_USER", "root")
DB_PASSWORD = os.getenv("DB_PASSWORD", "")
DB_HOST = os.getenv("DB_HOST", "127.0.0.1")
DB_PORT = os.getenv("DB_PORT", "3306")
DB_NAME = os.getenv("DB_NAME", "crypto_image")
DATABASE_URL = os.getenv("DATABASE_URL", "").strip()

if not DATABASE_URL:
  if DB_PASSWORD:
    DATABASE_URL = f"mysql+aiomysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
  else:
    # Dev fallback: run without MySQL when credentials are not configured.
    DATABASE_URL = "sqlite+aiosqlite:///./crypto_image.db"
    print("DB_PASSWORD not set; using local SQLite database at backend/crypto_image.db")

JWT_SECRET = os.getenv("JWT_SECRET", "change-me-in-production-please")
JWT_ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")
JWT_EXPIRE_MINUTES = int(os.getenv("JWT_EXPIRE_MINUTES", "60"))
RESET_TOKEN_EXPIRE_MINUTES = int(os.getenv("RESET_TOKEN_EXPIRE_MINUTES", "30"))
FRONTEND_BASE_URL = os.getenv("FRONTEND_BASE_URL", "http://localhost:5173").rstrip("/")

SMTP_HOST = os.getenv("SMTP_HOST", "")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER", "")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
SMTP_FROM_EMAIL = os.getenv("SMTP_FROM_EMAIL", SMTP_USER or "no-reply@crypto-image.local")
SMTP_USE_TLS = os.getenv("SMTP_USE_TLS", "true").lower() in {"1", "true", "yes"}

pwd_context = CryptContext(
  # Keep bcrypt verification for old rows, but use pbkdf2_sha256 for new hashes.
  schemes=["pbkdf2_sha256", "bcrypt"],
  deprecated="auto",
)

Base = declarative_base()
engine = create_async_engine(DATABASE_URL, echo=False, future=True)
AsyncSessionLocal = sessionmaker(engine, expire_on_commit=False, class_=AsyncSession)


async def get_db():
  async with AsyncSessionLocal() as session:
    yield session


class User(Base):
  __tablename__ = "users"

  id = Column(Integer, primary_key=True, index=True, autoincrement=True)
  email = Column(String(255), unique=True, index=True, nullable=False)
  password_hash = Column(String(255), nullable=False)
  full_name = Column(String(100), nullable=True)
  reset_token_hash = Column(String(64), nullable=True, index=True)
  reset_token_expires_at = Column(DateTime, nullable=True)
  created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
  updated_at = Column(DateTime, default=datetime.utcnow, nullable=False)


class EncryptionHistory(Base):
  __tablename__ = "encryption_history"

  id = Column(Integer, primary_key=True, index=True, autoincrement=True)
  user_id = Column(Integer, nullable=False, index=True)
  original_filename = Column(String(255), nullable=True)
  algorithm = Column(String(50), nullable=False, default="LSB")
  image_data = Column(LargeBinary, nullable=False)
  created_at = Column(DateTime, default=datetime.utcnow, nullable=False)


class OperationHistory(Base):
  __tablename__ = "operation_history"

  id = Column(Integer, primary_key=True, index=True, autoincrement=True)
  user_id = Column(Integer, nullable=False, index=True)
  operation_type = Column(String(100), nullable=False)
  status = Column(String(50), nullable=False, default="success")
  payload_json = Column(Text, nullable=True)
  created_at = Column(DateTime, default=datetime.utcnow, nullable=False)


class UserCreate(BaseModel):
  email: EmailStr
  password: str
  full_name: Optional[str] = None


class UserOut(BaseModel):
  id: int
  email: EmailStr
  full_name: Optional[str] = None

  model_config = ConfigDict(from_attributes=True)


class Token(BaseModel):
  access_token: str
  token_type: str = "bearer"


class EncryptionCreate(BaseModel):
  image_data_url: str
  original_filename: Optional[str] = None
  algorithm: Optional[str] = "LSB"


class EncryptionOut(BaseModel):
  id: int
  original_filename: Optional[str] = None
  algorithm: str
  created_at: datetime

  model_config = ConfigDict(from_attributes=True)


class ForgotPasswordRequest(BaseModel):
  email: EmailStr


class ForgotPasswordResponse(BaseModel):
  detail: str


class ResetPasswordRequest(BaseModel):
  token: str
  new_password: str


class OperationEventCreate(BaseModel):
  operation_type: str
  status: str = "success"
  payload_json: Optional[str] = None


class OperationEventOut(BaseModel):
  id: int
  operation_type: str
  status: str
  payload_json: Optional[str] = None
  created_at: datetime

  model_config = ConfigDict(from_attributes=True)


def hash_password(password: str) -> str:
  return pwd_context.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
  return pwd_context.verify(plain, hashed)


def create_access_token(data: dict, expires_minutes: int = JWT_EXPIRE_MINUTES) -> str:
  to_encode = data.copy()
  if "sub" in to_encode:
    to_encode["sub"] = str(to_encode["sub"])
  expire = datetime.utcnow() + timedelta(minutes=expires_minutes)
  to_encode.update({"exp": expire})
  return jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)


def hash_reset_token(token: str) -> str:
  return hashlib.sha256(token.encode("utf-8")).hexdigest()


def send_password_reset_email(recipient: str, reset_token: str) -> None:
  reset_link = f"{FRONTEND_BASE_URL}/reset-password?token={reset_token}"
  message = EmailMessage()
  message["Subject"] = "Reset your Crypto Image password"
  message["From"] = SMTP_FROM_EMAIL
  message["To"] = recipient
  message.set_content(
    "You requested a password reset.\n\n"
    f"Use this link to reset your password:\n{reset_link}\n\n"
    f"This link expires in {RESET_TOKEN_EXPIRE_MINUTES} minutes."
  )

  # Fall back to console output in development if SMTP is not configured.
  if not SMTP_HOST:
    print(f"[Password Reset Link] {recipient}: {reset_link}")
    return

  with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=15) as server:
    if SMTP_USE_TLS:
      server.starttls()
    if SMTP_USER and SMTP_PASSWORD:
      server.login(SMTP_USER, SMTP_PASSWORD)
    server.send_message(message)


async def get_current_user_from_header(
  authorization: str = Header(..., alias="Authorization"),
  db: AsyncSession = Depends(get_db),
) -> User:
  if not authorization.startswith("Bearer "):
    raise HTTPException(status_code=401, detail="Invalid auth header")
  token = authorization.split(" ", 1)[1]

  try:
    payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    user_id_raw = payload.get("sub")
    if user_id_raw is None:
      raise HTTPException(status_code=401, detail="Invalid token")
    user_id = int(user_id_raw)
  except JWTError:
    raise HTTPException(status_code=401, detail="Invalid or expired token")
  except (TypeError, ValueError):
    raise HTTPException(status_code=401, detail="Invalid token subject")

  result = await db.execute(select(User).where(User.id == user_id))
  user = result.scalars().first()
  if not user:
    raise HTTPException(status_code=401, detail="User not found")
  return user


app = FastAPI(title="Crypto Image Auth API")

allowed_origins_env = os.getenv("CORS_ALLOW_ORIGINS", "http://localhost:5173")
allowed_origins = [origin.strip() for origin in allowed_origins_env.split(",") if origin.strip()]

app.add_middleware(
  CORSMiddleware,
  allow_origins=allowed_origins,
  allow_credentials=True,
  allow_methods=["*"],
  allow_headers=["*"],
)


@app.on_event("startup")
async def on_startup() -> None:
  async with engine.begin() as conn:
    await conn.run_sync(Base.metadata.create_all)
    try:
      await conn.execute(
        text("ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token_hash VARCHAR(64) NULL")
      )
      await conn.execute(
        text("ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token_expires_at DATETIME NULL")
      )
    except Exception:
      # Some databases/drivers don't support this ALTER TABLE syntax.
      # The columns are created by Base.metadata.create_all for new databases.
      pass


@app.post("/api/auth/signup", response_model=UserOut)
async def signup(user_in: UserCreate, db: AsyncSession = Depends(get_db)) -> UserOut:
  result = await db.execute(select(User).where(User.email == user_in.email))
  existing = result.scalars().first()
  if existing:
    raise HTTPException(status_code=400, detail="Email already registered")

  user = User(
    email=user_in.email,
    password_hash=hash_password(user_in.password),
    full_name=user_in.full_name,
  )
  db.add(user)
  await db.commit()
  await db.refresh(user)
  return user  # type: ignore[return-value]


@app.post("/api/auth/login", response_model=Token)
async def login(
  form_data: OAuth2PasswordRequestForm = Depends(),
  db: AsyncSession = Depends(get_db),
) -> Token:
  result = await db.execute(select(User).where(User.email == form_data.username))
  user = result.scalars().first()
  if not user or not verify_password(form_data.password, user.password_hash):
    raise HTTPException(status_code=401, detail="Invalid email or password")

  token = create_access_token({"sub": user.id})
  return Token(access_token=token)


@app.post("/api/auth/forgot-password", response_model=ForgotPasswordResponse)
async def forgot_password(
  payload: ForgotPasswordRequest,
  db: AsyncSession = Depends(get_db),
) -> ForgotPasswordResponse:
  result = await db.execute(select(User).where(User.email == payload.email))
  user = result.scalars().first()

  # Always return a generic success response to avoid email enumeration.
  response = ForgotPasswordResponse(
    detail="If that email exists, we sent a password reset link."
  )
  if not user:
    return response

  reset_token = secrets.token_urlsafe(32)
  user.reset_token_hash = hash_reset_token(reset_token)
  user.reset_token_expires_at = datetime.utcnow() + timedelta(minutes=RESET_TOKEN_EXPIRE_MINUTES)
  user.updated_at = datetime.utcnow()
  await db.commit()

  try:
    send_password_reset_email(user.email, reset_token)
  except Exception:
    # Keep response generic even when email provider fails.
    pass

  return response


@app.post("/api/auth/reset-password")
async def reset_password(
  payload: ResetPasswordRequest,
  db: AsyncSession = Depends(get_db),
):
  if len(payload.new_password) < 8:
    raise HTTPException(status_code=400, detail="New password must be at least 8 characters")

  token_hash = hash_reset_token(payload.token)
  result = await db.execute(select(User).where(User.reset_token_hash == token_hash))
  user = result.scalars().first()

  if not user or not user.reset_token_expires_at:
    raise HTTPException(status_code=400, detail="Invalid or expired reset token")

  if user.reset_token_expires_at < datetime.utcnow():
    raise HTTPException(status_code=400, detail="Invalid or expired reset token")

  user.password_hash = hash_password(payload.new_password)
  user.reset_token_hash = None
  user.reset_token_expires_at = None
  user.updated_at = datetime.utcnow()
  await db.commit()
  return {"detail": "Password updated successfully"}


@app.get("/api/auth/me", response_model=UserOut)
async def me(current_user: User = Depends(get_current_user_from_header)) -> UserOut:
  return current_user  # type: ignore[return-value]


@app.post("/api/encryptions", response_model=EncryptionOut)
async def save_encryption(
  payload: EncryptionCreate,
  current_user: User = Depends(get_current_user_from_header),
  db: AsyncSession = Depends(get_db),
) -> EncryptionOut:
  # Extract base64 from data URL or raw base64
  if "," in payload.image_data_url:
    _, b64data = payload.image_data_url.split(",", 1)
  else:
    b64data = payload.image_data_url
  try:
    image_bytes = base64.b64decode(b64data)
  except Exception:
    raise HTTPException(status_code=400, detail="Invalid image data")

  record = EncryptionHistory(
    user_id=current_user.id,
    original_filename=payload.original_filename,
    algorithm=payload.algorithm or "LSB",
    image_data=image_bytes,
  )
  db.add(record)
  await db.commit()
  await db.refresh(record)
  return record  # type: ignore[return-value]


@app.get("/api/encryptions", response_model=List[EncryptionOut])
async def list_encryptions(
  current_user: User = Depends(get_current_user_from_header),
  db: AsyncSession = Depends(get_db),
) -> List[EncryptionOut]:
  result = await db.execute(
    select(EncryptionHistory).where(EncryptionHistory.user_id == current_user.id).order_by(
      EncryptionHistory.created_at.desc()
    )
  )
  rows = result.scalars().all()
  return list(rows)  # type: ignore[return-value]


@app.post("/api/history-events", response_model=OperationEventOut)
async def create_history_event(
  payload: OperationEventCreate,
  current_user: User = Depends(get_current_user_from_header),
  db: AsyncSession = Depends(get_db),
) -> OperationEventOut:
  event = OperationHistory(
    user_id=current_user.id,
    operation_type=payload.operation_type[:100],
    status=(payload.status or "success")[:50],
    payload_json=payload.payload_json,
  )
  db.add(event)
  await db.commit()
  await db.refresh(event)
  return event  # type: ignore[return-value]


@app.get("/api/history-events", response_model=List[OperationEventOut])
async def list_history_events(
  current_user: User = Depends(get_current_user_from_header),
  db: AsyncSession = Depends(get_db),
) -> List[OperationEventOut]:
  result = await db.execute(
    select(OperationHistory)
    .where(OperationHistory.user_id == current_user.id)
    .order_by(OperationHistory.created_at.desc())
  )
  rows = result.scalars().all()
  return list(rows)  # type: ignore[return-value]

