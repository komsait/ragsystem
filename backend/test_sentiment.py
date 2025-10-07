#!/usr/bin/env python3
"""
Test script to verify sentiment analysis is working correctly
"""

import sys
import os

# Add current directory to path
sys.path.append('.')

from sentiment import analyze_sentiment

def test_sentiment_analysis():
    """Test sentiment analysis with various inputs"""
    
    test_cases = [
        "I love this product! It's amazing!",
        "This is terrible, I hate it!",
        "The weather is sunny today.",
        "What time is it?",
        "I'm feeling okay about this decision.",
        "This movie was absolutely fantastic!",
        "The service was poor and disappointing.",
        "The meeting is at 3 PM.",
        "I'm so excited about the new features!",
        "This doesn't make any sense to me."
    ]
    
    print("🧠 Testing Sentiment Analysis Model")
    print("=" * 50)
    
    for i, text in enumerate(test_cases, 1):
        print(f"\nTest {i}: '{text}'")
        print("-" * 30)
        
        try:
            result = analyze_sentiment(text)
            print(f"✅ Sentiment: {result['sentiment']}")
            print(f"✅ Confidence: {result['confidence']:.1%}")
            print(f"✅ Class: {result['class_index']}")
            
            if 'all_probabilities' in result:
                probs = result['all_probabilities'][0]  # Get first (and only) batch
                print(f"✅ Probabilities: [Irrelevant: {probs[0]:.3f}, Negative: {probs[1]:.3f}, Neutral: {probs[2]:.3f}, Positive: {probs[3]:.3f}]")
            
        except Exception as e:
            print(f"❌ Error: {e}")
    
    print("\n" + "=" * 50)
    print("Test completed!")

if __name__ == "__main__":
    test_sentiment_analysis()
