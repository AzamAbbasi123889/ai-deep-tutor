import logging
from pinecone import Pinecone, ServerlessSpec
from langchain_community.vectorstores import Pinecone as LangChainPinecone
from langchain_huggingface import HuggingFaceEmbeddings
from config import get_settings

settings = get_settings()
logger = logging.getLogger(__name__)

# Enforce local only to prevent Hugging Face Hub downloads dynamically
try:
    embeddings = HuggingFaceEmbeddings(
        model_name=settings.EMBEDDING_MODEL_NAME
    )
except Exception as e:
    logger.error(f"🚨 Embeddings failed to load: {e}")
    embeddings = None

# Initialize Pinecone
try:
    pc = Pinecone(api_key=settings.PINECONE_API_KEY)
except Exception as e:
    logger.error(f"🚨 Failed to initialize Pinecone client: {e}")
    pc = None

def get_vector_store():
    """
    Initializes and returns the Pinecone vector store.
    Creates the index if it doesn't exist.
    """
    if pc is None:
        raise ValueError("Pinecone client not initialized. Vector store unavailable.")
        
    if not embeddings:
        raise ValueError("Embeddings unavailable. Please check the local model path.")
        
    # Check if index exists, if not create it
    existing_indexes = [index.name for index in pc.list_indexes()]
    
    if settings.PINECONE_INDEX_NAME not in existing_indexes:
        print(f"Creating index {settings.PINECONE_INDEX_NAME}...")
        pc.create_index(
            name=settings.PINECONE_INDEX_NAME,
            dimension=384, # Dimension for sentence-transformers/all-MiniLM-L6-v2
            metric="cosine",
            spec=ServerlessSpec(
                cloud="aws",
                region="us-east-1"
            )
        )
            
    # Return LangChain Pinecone wrapper
    return LangChainPinecone.from_existing_index(
        index_name=settings.PINECONE_INDEX_NAME,
        embedding=embeddings
    )

def add_documents_to_store(documents):
    """
    Adds split documents to the Pinecone vector store.
    """
    vector_store = get_vector_store()
    vector_store.add_documents(documents)
    return f"Successfully added {len(documents)} chunks to Pinecone."

def similarity_search(query, k=4):
    """
    Performs similarity search on the Pinecone index.
    """
    vector_store = get_vector_store()
    return vector_store.similarity_search(query, k=k)
