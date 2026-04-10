import os
import shutil
from fastapi import APIRouter, UploadFile, File, HTTPException
from utils.pdf_loader import load_and_split_pdf
from services.vector_store import add_documents_to_store

router = APIRouter(prefix="/ingest", tags=["Ingestion"])

@router.post("/pdf")
async def ingest_pdf(file: UploadFile = File(...)):
    """
    Endpoint to upload and process a PDF file for the knowledge base.
    """
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
    
    # Save file temporarily
    temp_path = f"temp_{file.filename}"
    try:
        with open(temp_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Load and split
        chunks = load_and_split_pdf(temp_path)
        
        # Add metadata to chunks (source file name)
        for chunk in chunks:
            chunk.metadata["source"] = file.filename
        
        # Add to vector store
        result = add_documents_to_store(chunks)
        
        return {
            "message": "File processed successfully",
            "chunks_processed": len(chunks),
            "vector_store_status": result
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
    finally:
        # Cleanup
        if os.path.exists(temp_path):
            os.remove(temp_path)
