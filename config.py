from pydantic_settings import BaseSettings, SettingsConfigDict
from functools import lru_cache

class Settings(BaseSettings):
    # API Keys
    GROQ_API_KEY: str
    PINECONE_API_KEY: str
    
    # Names and Paths
    PINECONE_INDEX_NAME: str = "deep-tutor"
    # Using the offline downloaded exact path
    EMBEDDING_MODEL_NAME: str = "./models/all-MiniLM-L6-v2"
    GROQ_MODEL_NAME: str = "llama-3.3-70b-versatile"

    # Enforce strictly reading from the current directory .env file
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

@lru_cache()
def get_settings() -> Settings:
    return Settings()
