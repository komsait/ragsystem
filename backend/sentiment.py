import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification
import os
import numpy as np

# Global variables to store model and tokenizer
_model = None
_tokenizer = None

def load_sentiment_model():
    """Load the fine-tuned BERT sentiment model"""
    global _model, _tokenizer
    
    if _model is None or _tokenizer is None:
        # Use relative path from backend directory to parent directory
        model_path = "../bert_sentiment_model"
        
        try:
            # Load tokenizer and model from local directory
            _tokenizer = AutoTokenizer.from_pretrained(model_path, local_files_only=True)
            _model = AutoModelForSequenceClassification.from_pretrained(model_path, local_files_only=True)
            
            # Set to evaluation mode
            _model.eval()
            
            print(f"Sentiment model loaded successfully from: {model_path}")
            print(f"Model config: {_model.config}")
            
        except Exception as e:
            print(f"Error loading sentiment model: {e}")
            print(f"Make sure the bert_sentiment_model directory exists at: {model_path}")
            # Try without local_files_only as fallback
            try:
                print("Trying to load without local_files_only...")
                _tokenizer = AutoTokenizer.from_pretrained(model_path)
                _model = AutoModelForSequenceClassification.from_pretrained(model_path)
                _model.eval()
                print("Model loaded successfully (fallback method)")
            except Exception as e2:
                print(f"Fallback also failed: {e2}")
                raise e
    
    return _model, _tokenizer

def analyze_sentiment(text: str):
    """Analyze sentiment of input text"""
    
    # Load model if not already loaded
    model, tokenizer = load_sentiment_model()
    
    try:
        # Tokenize input text
        inputs = tokenizer(
            text,
            truncation=True,
            padding=True,
            max_length=512,
            return_tensors="pt"
        )
        
        # Get model prediction
        with torch.no_grad():
            outputs = model(**inputs)
            logits = outputs.logits
            
            # Get predicted class
            predicted_class = torch.argmax(logits, dim=-1).item()
            
            # Get confidence score (softmax probability)
            probabilities = torch.softmax(logits, dim=-1)
            confidence = torch.max(probabilities).item()
        
        # Use 3-category mapping: Irrelevant becomes Neutral
        sentiment_mapping = {
            0: "Neutral",
            1: "Negative", 
            2: "Neutral",
            3: "Positive"
        }
        
        # Get the predicted sentiment
        sentiment = sentiment_mapping.get(predicted_class, "Unknown")
        
        # Debug information
        print(f"Sentiment Analysis Debug:")
        print(f"  Input text: '{text[:50]}...'")
        print(f"  Predicted class: {predicted_class}")
        print(f"  Mapped sentiment: {sentiment}")
        print(f"  Confidence: {confidence:.3f}")
        print(f"  All probabilities: {probabilities.tolist()}")
        print(f"  Available mappings: {sentiment_mapping}")
        
        return {
            "sentiment": sentiment,
            "confidence": round(confidence, 3),
            "class_index": predicted_class,
            "all_probabilities": probabilities.tolist()
        }
        
    except Exception as e:
        print(f"Error analyzing sentiment: {e}")
        return {
            "sentiment": "Neutral",
            "confidence": 0.0,
            "error": str(e)
        }

def get_sentiment_emoji(sentiment: str) -> str:
    """Get emoji for sentiment - matching original implementation"""
    sentiment_emojis = {
        "Positive": "🟢",
        "Negative": "🔴", 
        "Neutral": "🔵",
        "Irrelevant": "⚪"
    }
    return sentiment_emojis.get(sentiment, "⚪")

def get_sentiment_color(sentiment: str) -> str:
    """Get color for sentiment - matching original implementation"""
    sentiment_colors = {
        "Positive": "green",
        "Negative": "red",
        "Neutral": "blue",
        "Irrelevant": "gray"
    }
    return sentiment_colors.get(sentiment, "gray")
