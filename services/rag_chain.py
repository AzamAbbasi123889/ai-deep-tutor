import logging
from langchain_groq import ChatGroq
from langchain_core.prompts import PromptTemplate
from langchain.chains import RetrievalQA
from services.vector_store import get_vector_store
from config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()

DEEPTUTOR_PROMPT_TEMPLATE = """You are DeepTutor, an intelligent AI tutor.

Use the provided context to answer the question. If context is empty, rely on your internal knowledge.

Context:
{context}

Question:
{question}

Instructions:
* Think step by step
* Use logical reasoning
* Explain clearly like a teacher
* Keep answer structured

Output:
* Step-by-step explanation
* Final Answer
* Optional Sources
"""

def get_llm():
    """Returns the properly configured official ChatGroq client"""
    return ChatGroq(
        api_key=settings.GROQ_API_KEY,
        model_name=settings.GROQ_MODEL_NAME,
        temperature=0.2,
        max_retries=2
    )

def query_tutor(question: str):
    """
    Query the AI tutor with a built-in fallback.
    If RAG (Pinecone/Embeddings) fails, bypasses it and queries the LLM directly.
    """
    llm = get_llm()
    
    try:
        # Step 1: Attempt standard RAG retrieval
        vector_store = get_vector_store()
        retriever = vector_store.as_retriever(search_kwargs={"k": 4})
        
        prompt = PromptTemplate(
            template=DEEPTUTOR_PROMPT_TEMPLATE,
            input_variables=["context", "question"]
        )
        
        chain = RetrievalQA.from_chain_type(
            llm=llm,
            chain_type="stuff",
            retriever=retriever,
            return_source_documents=True,
            chain_type_kwargs={"prompt": prompt}
        )
        
        response = chain.invoke({"query": question})
        
        answer = response.get("result", "No answer generated.")
        sources = list(set([
            doc.metadata.get("source", "Unknown")
            for doc in response.get("source_documents", [])
        ]))
        
        return {
            "answer": answer,
            "sources": sources,
            "mode": "rag"
        }
        
    except Exception as e:
        # Step 2: Fallback to standalone LLM query if vector DB/embeddings hit a failure
        logger.warning(f"RAG system failed, falling back to direct LLM query. Error: {e}")
        
        fallback_prompt = (
            f"You are DeepTutor, an intelligent AI tutor.\n\n"
            f"A user asked: {question}\n\n"
            f"Please think step-by-step and provide a clear, logical, and structured answer based on your internal knowledge."
        )
        
        response = llm.invoke(fallback_prompt)
        
        return {
            "answer": response.content,
            "sources": [],
            "mode": "fallback_llm",
            "warning": "Context retrieval failed temporarily. This relies entirely on base model knowledge."
        }