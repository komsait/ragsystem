from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import uvicorn
import os

from rag import get_rag_chain
from sentiment import analyze_sentiment
from pdf_ingest import ingest_pdf, get_document_count
from advanced_summarizer import summarize_text, load_summarizer

app = FastAPI(title="RAG System API", version="1.0.0")

# CORS middleware for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],  # Vite default ports
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize RAG chain
rag_chain = get_rag_chain()

# Initialize summarizer model
load_summarizer()

# Request/Response models
class QueryRequest(BaseModel):
    query: str

class QueryResponse(BaseModel):
    answer: str
    sources: List[str]

class SentimentRequest(BaseModel):
    text: str

class SentimentResponse(BaseModel):
    sentiment: str
    confidence: Optional[float] = None

class SummarizeRequest(BaseModel):
    text: str

class SummarizeResponse(BaseModel):
    summary: str

class DatabaseStatusResponse(BaseModel):
    document_count: int
    is_empty: bool

@app.get("/")
async def root():
    return {"message": "RAG System API is running"}

@app.get("/database-status", response_model=DatabaseStatusResponse)
async def get_database_status():
    """Check the status of the ChromaDB"""
    try:
        count = get_document_count()
        return DatabaseStatusResponse(
            document_count=count,
            is_empty=(count == 0)
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error checking database status: {str(e)}")

@app.post("/ask", response_model=QueryResponse)
async def ask_question(request: QueryRequest):
    """Ask a question using RAG system"""
    try:
        # Check if database is empty before processing
        doc_count = get_document_count()
        if doc_count == 0:
            return QueryResponse(
                answer="I don't have any documents in my knowledge base to answer this question. Please upload relevant documents first using the upload feature.",
                sources=[]
            )
        
        result = rag_chain.invoke(request.query)
        
        # Check if we have any source documents from the retrieval
        source_documents = result.get("source_documents", [])
        if not source_documents:
            # No relevant documents found for this specific query
            return QueryResponse(
                answer="I couldn't find relevant information in my knowledge base to answer this specific question. The documents I have might not contain information about this topic.",
                sources=[]
            )
        
        # Extract sources from metadata
        sources = []
        for doc in source_documents:
            source = doc.metadata.get("source", "Unknown")
            if source not in sources:
                sources.append(source)
        
        return QueryResponse(
            answer=result["result"],
            sources=sources
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing query: {str(e)}")

@app.post("/analyze-sentiment", response_model=SentimentResponse)
async def analyze_text_sentiment(request: SentimentRequest):
    """Analyze sentiment of text using BERT model"""
    try:
        sentiment_result = analyze_sentiment(request.text)
        return SentimentResponse(
            sentiment=sentiment_result["sentiment"],
            confidence=sentiment_result.get("confidence")
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error analyzing sentiment: {str(e)}")

@app.post("/upload-pdf")
async def upload_pdf(file: UploadFile = File(...)):
    """Upload and ingest PDF into Chroma DB"""
    try:
        # Validate file type
        if not file.filename.endswith('.pdf'):
            raise HTTPException(status_code=400, detail="Only PDF files are allowed")
        
        # Save uploaded file temporarily
        temp_path = f"temp_{file.filename}"
        with open(temp_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)
        
        # Ingest into Chroma DB
        result = ingest_pdf(temp_path)
        
        # Clean up temp file
        os.remove(temp_path)
        
        return {"message": f"PDF '{file.filename}' successfully ingested", "chunks_added": result}
    except Exception as e:
        # Clean up temp file if it exists
        temp_path = f"temp_{file.filename}"
        if os.path.exists(temp_path):
            os.remove(temp_path)
        raise HTTPException(status_code=500, detail=f"Error uploading PDF: {str(e)}")

@app.post("/summarize", response_model=SummarizeResponse)
async def summarize(request: SummarizeRequest):
    """Summarize text using advanced BART model"""
    try:
        summary = summarize_text(request.text)
        return SummarizeResponse(summary=summary)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=f"Invalid input: {str(e)}")
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=f"Service unavailable: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error summarizing text: {str(e)}")

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)

