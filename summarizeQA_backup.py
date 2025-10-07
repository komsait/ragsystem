"""
Text Summarization and Question Answering Model
Contains the core functions for text summarization and Q&A using Hugging Face transformers.
"""

from transformers import pipeline
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Global pipeline variables - loaded once at startup
summarizer = None
qa_pipeline = None

def load_models():
    """
    Load Hugging Face models globally to avoid reloading on each request.
    This function should be called once at application startup.
    """
    global summarizer, qa_pipeline
    
    try:
        logger.info("Loading summarization model...")
        # Using a smaller, faster model for summarization
        summarizer = pipeline("summarization", model="facebook/bart-large-cnn")
        
        logger.info("Loading question-answering model...")
        # Using a robust Q&A model
        qa_pipeline = pipeline("question-answering", model="distilbert-base-cased-distilled-squad")
        
        logger.info("All models loaded successfully!")
        
    except Exception as e:
        logger.error(f"Error loading models: {e}")
        raise

def summarize_text(text: str, min_length: int = 30, max_length: int = 120) -> str:
    """
    Summarize the given text using Hugging Face transformers.
    
    Args:
        text (str): The text to summarize
        min_length (int): Minimum length of the summary (default: 30)
        max_length (int): Maximum length of the summary (default: 120)
        
    Returns:
        str: The summarized text
        
    Raises:
        ValueError: If text is empty or too long
        RuntimeError: If model is not loaded
    """
    if not text or not text.strip():
        raise ValueError("Text cannot be empty")
    
    if len(text.split()) > 3000:
        raise ValueError("Text is too long. Maximum 3000 words allowed.")
    
    if summarizer is None:
        raise RuntimeError("Summarization model not loaded. Call load_models() first.")
    
    try:
        # Clean the text
        text = text.strip()
        
        # Generate summary
        result = summarizer(
            text,
            max_length=max_length,
            min_length=min_length,
            do_sample=False
        )
        
        return result[0]['summary_text'].strip()
        
    except Exception as e:
        logger.error(f"Error in summarization: {e}")
        raise RuntimeError(f"Failed to summarize text: {str(e)}")

def answer_question(question: str, context: str) -> str:
    """
    Answer a question based on the given context using Hugging Face transformers.
    
    Args:
        question (str): The question to answer
        context (str): The context to search for the answer
        
    Returns:
        str: The answer to the question
        
    Raises:
        ValueError: If question or context is empty
        RuntimeError: If model is not loaded
    """
    if not question or not question.strip():
        raise ValueError("Question cannot be empty")
    
    if not context or not context.strip():
        raise ValueError("Context cannot be empty")
    
    if len(context.split()) > 3000:
        raise ValueError("Context is too long. Maximum 3000 words allowed.")
    
    if qa_pipeline is None:
        raise RuntimeError("Question-answering model not loaded. Call load_models() first.")
    
    try:
        # Clean inputs
        question = question.strip()
        context = context.strip()
        
        # Get answer
        result = qa_pipeline(
            question=question,
            context=context
        )
        
        return result['answer'].strip()
        
    except Exception as e:
        logger.error(f"Error in question answering: {e}")
        raise RuntimeError(f"Failed to answer question: {str(e)}")

