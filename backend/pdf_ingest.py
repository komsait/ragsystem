import os
from langchain_community.document_loaders import PyPDFLoader
from langchain_community.vectorstores import Chroma
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_community.embeddings import HuggingFaceEmbeddings

def ingest_pdf(pdf_path: str, persist_dir: str = "./chroma_db"):
    """Ingest PDF into Chroma DB"""
    
    try:
        # Load PDF
        loader = PyPDFLoader(pdf_path)
        documents = loader.load()
        
        if not documents:
            raise ValueError(f"No content found in PDF: {pdf_path}")
        
        # Split into chunks
        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,
            chunk_overlap=100,
        )
        chunks = text_splitter.split_documents(documents)
        
        print(f"Split {len(documents)} documents into {len(chunks)} chunks from {pdf_path}")
        
        # Initialize embeddings
        embeddings = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")
        
        # Check if Chroma DB already exists
        if os.path.exists(persist_dir):
            # Load existing vectorstore and add new documents
            vectordb = Chroma(
                persist_directory=persist_dir,
                embedding_function=embeddings
            )
            
            # Add new chunks to existing collection
            vectordb.add_documents(chunks)
            vectordb.persist()
            
            print(f"Added {len(chunks)} new chunks to existing Chroma DB")
        else:
            # Create new vectorstore
            vectordb = Chroma.from_documents(
                documents=chunks,
                embedding=embeddings,
                persist_directory=persist_dir
            )
            vectordb.persist()
            
            print(f"Created new Chroma DB with {len(chunks)} chunks")
        
        return len(chunks)
        
    except Exception as e:
        print(f"Error ingesting PDF {pdf_path}: {e}")
        raise e

def get_document_count(persist_dir: str = "./chroma_db") -> int:
    """Get the number of documents in the Chroma DB"""
    try:
        if not os.path.exists(persist_dir):
            return 0
        
        embeddings = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")
        vectordb = Chroma(
            persist_directory=persist_dir,
            embedding_function=embeddings
        )
        
        # Get collection info
        collection = vectordb._collection
        count = collection.count()
        
        return count
        
    except Exception as e:
        print(f"Error getting document count: {e}")
        return 0

