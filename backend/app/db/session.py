from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from app.config import settings

engine = create_engine(
    settings.DATABASE_URL,
    echo=False,
    connect_args={"check_same_thread": False}
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    expire_on_commit=False,
    bind=engine
)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_db():
    from app.db import models  # noqa
    Base.metadata.create_all(bind=engine)
    # Ensure backwards compatibility with existing sqlite database files
    with engine.connect() as conn:
        try:
            res = conn.exec_driver_sql("PRAGMA table_info(papers);").fetchall()
            existing_cols = {row[1] for row in res}
            if "s2_id" not in existing_cols:
                conn.exec_driver_sql("ALTER TABLE papers ADD COLUMN s2_id VARCHAR(100);")
            if "source_url" not in existing_cols:
                conn.exec_driver_sql("ALTER TABLE papers ADD COLUMN source_url VARCHAR(1024);")
            conn.commit()
        except Exception as e:
            pass
