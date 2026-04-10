from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
from routers import ingest, query

app = FastAPI(
    title="DeepTutor API",
    description="AI-powered tutor system with RAG and reasoning capabilities.",
    version="1.0.0"
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(ingest.router)
app.include_router(query.router)

@app.get("/")
async def root():
    return {
        "message": "Welcome to DeepTutor API",
        "docs": "/docs",
        "status": "Running"
    }

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
