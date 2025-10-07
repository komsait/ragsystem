import axios from 'axios';
import { QueryRequest, QueryResponse, SentimentRequest, SentimentResponse, SummarizeRequest, SummarizeResponse } from './types';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const apiService = {
  // RAG Q&A
  async askQuestion(query: string): Promise<QueryResponse> {
    const response = await api.post<QueryResponse>('/ask', { query });
    return response.data;
  },

  // Sentiment Analysis
  async analyzeSentiment(text: string): Promise<SentimentResponse> {
    const response = await api.post<SentimentResponse>('/analyze-sentiment', { text });
    return response.data;
  },

  // PDF Upload
  async uploadPDF(file: File): Promise<{ message: string; chunks_added: number }> {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post('/upload-pdf', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Summarizer (placeholder)
  async summarizeText(text: string): Promise<SummarizeResponse> {
    const response = await api.post<SummarizeResponse>('/summarize', { text });
    return response.data;
  },
};

// Sample comments for sentiment analysis
export const sampleComments = [
  // Very Positive
  "This product is absolutely amazing! I love it so much!",
  "Best purchase I've ever made! Highly recommend!",
  "Outstanding customer service and fast delivery!",
  "Absolutely fantastic! Exceeded all my expectations!",
  "I'm completely blown away by this quality!",
  "This is exactly what I was looking for! Perfect!",
  "Amazing experience, will definitely buy again!",
  "Outstanding quality and incredible value!",
  "This exceeded all my wildest expectations!",
  "I'm so happy with this purchase!",
  
  // Positive
  "Pretty good quality for the price point.",
  "Decent product, meets my expectations.",
  "Good service overall, would recommend.",
  "Nice product, works as advertised.",
  "Satisfied with the purchase, good value.",
  "Decent quality, meets my needs.",
  "Good experience, no complaints.",
  "Works well, happy with the purchase.",
  "Solid product, does what it should.",
  "Reasonable price for what you get.",
  
  // Negative
  "The service was terrible and the staff was rude.",
  "Waste of money, completely disappointed.",
  "Poor quality, not worth the price.",
  "Bad experience, would not recommend.",
  "Disappointed with the product quality.",
  "Customer service was unhelpful.",
  "Product broke after just one use.",
  "Not as described, very misleading.",
  "Poor packaging, item arrived damaged.",
  "Overpriced for what you actually get.",
  
  // Very Negative
  "The worst experience ever, avoid at all costs.",
  "Completely useless product, total waste of money!",
  "Horrible quality, broke immediately!",
  "Terrible customer service, absolutely awful!",
  "This is the worst purchase I've ever made!",
  "Completely disappointed, never buying again!",
  "Rip-off! Don't waste your money on this!",
  "Absolutely terrible, avoid this product!",
  "Worst quality ever, complete garbage!",
  "This company should be ashamed of this product!",
  
  // Neutral/Mixed
  "It's okay, nothing special but gets the job done.",
  "Average product, neither good nor bad.",
  "Mixed feelings about this purchase.",
  "It works, but nothing to write home about.",
  "Standard quality, nothing exceptional.",
  "Meh, it's fine I guess.",
  "Not great, not terrible, just average.",
  "Does the job, but could be better.",
  "Okay for the price, but not amazing.",
  "It's functional, that's about it.",
];
