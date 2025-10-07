import os
from langchain_community.vectorstores import Chroma
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain.chains import RetrievalQA
from langchain_groq import ChatGroq

def get_rag_chain(persist_dir="./chroma_db"):
    """Initialize and return RAG chain with Chroma DB and Groq LLM"""
    
    # Check if Chroma DB exists, if not create it with initial PDF
    if not os.path.exists(persist_dir):
        print("Chroma DB not found. Creating initial database...")
        from pdf_ingest import ingest_pdf
        # Use relative path from backend directory to parent directory
        pdf_path = "../data/adrian_kepler_story.pdf"
        ingest_pdf(pdf_path, persist_dir)
    
    # Initialize embeddings
    embeddings = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")
    
    # Load existing Chroma DB
    vectordb = Chroma(
        persist_directory=persist_dir,
        embedding_function=embeddings
    )
    
    # Create retriever
    retriever = vectordb.as_retriever(search_kwargs={"k": 3})
    
    # Initialize Groq LLM
    # IMPORTANT: You need to set your GROQ_API_KEY environment variable
    # Get your API key from: https://console.groq.com/keys
    # Set it using: export GROQ_API_KEY="your_api_key_here"
    # Or create a .env file with: GROQ_API_KEY=your_api_key_here
    groq_api_key = os.getenv("GROQ_API_KEY")
    
    if not groq_api_key:
        raise ValueError(
            "GROQ_API_KEY environment variable is required. "
            "Please set it using: export GROQ_API_KEY='your_api_key_here' "
            "or get your API key from: https://console.groq.com/keys"
        )
    
    llm = ChatGroq(
        api_key=groq_api_key,
        model="llama-3.1-8b-instant",
        temperature=0.2
    )
    
    # Create QA chain
    qa = RetrievalQA.from_chain_type(
        llm=llm,
        retriever=retriever,
        return_source_documents=True
    )
    
    return qa
