"""
Advanced Text Summarization Model
Contains the core functions for text summarization using Hugging Face transformers.
"""

from transformers import pipeline
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Global pipeline variable - loaded once at startup
summarizer = None

def load_summarizer():
    """
    Load Hugging Face summarization model globally to avoid reloading on each request.
    This function should be called once at application startup.
    """
    global summarizer
    
    try:
        logger.info("Loading summarization model...")
        # Using a smaller, faster model for summarization
        summarizer = pipeline("summarization", model="facebook/bart-large-cnn")
        
        logger.info("Summarization model loaded successfully!")
        
    except Exception as e:
        logger.error(f"Error loading summarization model: {e}")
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
        raise RuntimeError("Summarization model not loaded. Call load_summarizer() first.")
    
    try:
        # Clean the text
        text = text.strip()
        word_count = len(text.split())
        
        # Adjust parameters based on text length
        if word_count < 50:
            # For very short texts, return a simple extraction
            sentences = text.split('. ')
            if len(sentences) >= 2:
                return sentences[0] + '.'
            else:
                # If only one sentence, return first part
                words = text.split()
                return ' '.join(words[:min(20, len(words))]) + ('...' if len(words) > 20 else '')
        
        # For longer texts, use dynamic max_length based on input length
        dynamic_max_length = min(max_length, max(min_length, word_count // 3))
        dynamic_min_length = min(min_length, word_count // 6)
        
        # Generate summary
        result = summarizer(
            text,
            max_length=dynamic_max_length,
            min_length=dynamic_min_length,
            do_sample=False
        )
        
        summary = result[0]['summary_text'].strip()
        
        # If the summary is the same as input (happens with very short texts), 
        # return a truncated version
        if summary == text and word_count > 20:
            words = text.split()
            return ' '.join(words[:min(30, len(words))]) + ('...' if len(words) > 30 else '')
        
        return summary
        
    except Exception as e:
        logger.error(f"Error in summarization: {e}")
        raise RuntimeError(f"Failed to summarize text: {str(e)}")

def get_summary_stats(text: str) -> dict:
    """Get basic statistics about the text"""
    words = text.split()
    sentences = text.split('. ')
    
    return {
        "word_count": len(words),
        "sentence_count": len(sentences),
        "character_count": len(text),
        "estimated_reading_time": round(len(words) / 200, 1)  # Assuming 200 WPM
    }

