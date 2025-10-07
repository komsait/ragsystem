export interface QueryRequest {
  query: string;
}

export interface QueryResponse {
  answer: string;
  sources: string[];
}

export interface SentimentRequest {
  text: string;
}

export interface SentimentResponse {
  sentiment: string;
  confidence?: number;
}

export interface SummarizeRequest {
  text: string;
}

export interface SummarizeResponse {
  summary: string;
}

export interface ResultCard {
  id: string;
  type: 'rag' | 'sentiment' | 'summarizer';
  title: string;
  content: string;
  metadata?: {
    sources?: string[];
    confidence?: number;
    sentiment?: string;
    summary?: string;
    originalText?: string;
    summarizedFrom?: string;
  };
  timestamp: Date;
}

export type ActiveTab = 'ask' | 'sentiment' | 'summarizer';


