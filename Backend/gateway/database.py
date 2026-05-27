from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from dotenv import load_dotenv

# Ensure .env values override any existing environment variables
load_dotenv(override=True)

# PostgreSQL Database URL
# Format: postgresql://username:password@host:port/database
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://postgres:srilu@localhost:5432/dbms"
)
print(f"Using DATABASE_URL={DATABASE_URL}")

# Create engine with pool_pre_ping to handle connection drops
try:
    engine = create_engine(
        DATABASE_URL,
        echo=False,
        pool_pre_ping=True,
        pool_recycle=3600
    )
    print(f"✅ Database connection successful: {DATABASE_URL.split('@')[1]}")
except Exception as e:
    print(f"⚠️ Database connection error: {str(e)}")
    engine = None

# Create session factory
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
) if engine else None

# Create base class for models
Base = declarative_base()

# Import ORM models so SQLAlchemy metadata includes all tables
import db_models


def get_db():
    """Get database session"""
    if SessionLocal is None:
        return None
    db = SessionLocal()
    try:
        yield db
    except Exception as e:
        print(f"Database session error: {e}")
        db.rollback()
        raise
    finally:
        db.close()


def create_tables():
    """Create all tables"""
    if engine:
        try:
            Base.metadata.create_all(bind=engine)
            print("✅ Database tables created successfully")
        except Exception as e:
            print(f"⚠️ Error creating tables: {str(e)}")
    else:
        print("⚠️ Database not connected, skipping table creation")

