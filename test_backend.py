#!/usr/bin/env python3
"""
Simple test script to verify backend setup
"""

import sys
import os

# Add backend to path
sys.path.append('backend')

def test_imports():
    """Test if all required modules can be imported"""
    try:
        from rag import get_rag_chain
        print("✓ RAG module imported successfully")
    except Exception as e:
        print(f"✗ RAG module import failed: {e}")
        return False
    
    try:
        from sentiment import analyze_sentiment
        print("✓ Sentiment module imported successfully")
    except Exception as e:
        print(f"✗ Sentiment module import failed: {e}")
        return False
    
    try:
        from pdf_ingest import ingest_pdf
        print("✓ PDF ingest module imported successfully")
    except Exception as e:
        print(f"✗ PDF ingest module import failed: {e}")
        return False
    
    try:
        from summarizer import summarize_text
        print("✓ Summarizer module imported successfully")
    except Exception as e:
        print(f"✗ Summarizer module import failed: {e}")
        return False
    
    return True

def test_sentiment_model():
    """Test if sentiment model can be loaded"""
    try:
        from sentiment import analyze_sentiment
        
        # Test with a simple sentence
        result = analyze_sentiment("This is a great day!")
        print(f"✓ Sentiment analysis test: {result}")
        return True
    except Exception as e:
        print(f"✗ Sentiment analysis test failed: {e}")
        return False

def test_data_files():
    """Test if required data files exist"""
    required_files = [
        "data/adrian_kepler_story.pdf",
        "bert_sentiment_model/config.json",
        "bert_sentiment_model/model.safetensors"
    ]
    
    all_exist = True
    for file_path in required_files:
        if os.path.exists(file_path):
            print(f"✓ Found: {file_path}")
        else:
            print(f"✗ Missing: {file_path}")
            all_exist = False
    
    return all_exist

def main():
    print("RAG System Backend Test")
    print("=" * 30)
    
    # Test data files
    print("\n1. Testing data files...")
    data_ok = test_data_files()
    
    # Test imports
    print("\n2. Testing module imports...")
    imports_ok = test_imports()
    
    # Test sentiment model
    print("\n3. Testing sentiment model...")
    sentiment_ok = test_sentiment_model()
    
    # Summary
    print("\n" + "=" * 30)
    if data_ok and imports_ok and sentiment_ok:
        print("✓ All tests passed! Backend is ready to run.")
        print("\nTo start the backend server:")
        print("  python backend/main.py")
    else:
        print("✗ Some tests failed. Please check the errors above.")
        print("\nMake sure you have:")
        print("  - Installed all Python dependencies (pip install -r backend/requirements.txt)")
        print("  - Set GROQ_API_KEY environment variable")
        print("  - All required data files are present")

if __name__ == "__main__":
    main()




