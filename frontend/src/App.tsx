import React, { useState, useCallback } from 'react';
import { ResultCard as ResultCardType, ActiveTab } from './types';
import { apiService } from './api';
import Header from './components/Header';
import LeftPanel from './components/LeftPanel';
import RightPanel from './components/RightPanel';

function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('ask');
  const [results, setResults] = useState<ResultCardType[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const addResult = useCallback((result: Omit<ResultCardType, 'id' | 'timestamp'>) => {
    const newResult: ResultCardType = {
      ...result,
      id: Date.now().toString(),
      timestamp: new Date(),
    };
    
    // If this is a summary, insert it right after the original message
    if (result.type === 'summarizer' && result.metadata?.summarizedFrom) {
      setResults(prev => {
        const newResults = [...prev];
        const originalIndex = newResults.findIndex(r => r.id === result.metadata?.summarizedFrom);
        if (originalIndex !== -1) {
          // Insert the summary right after the original message
          newResults.splice(originalIndex + 1, 0, newResult);
        } else {
          // If original message not found, add to end
          newResults.push(newResult);
        }
        return newResults;
      });
    } else {
      // For non-summary results, add to end (bottom of list)
      setResults(prev => [...prev, newResult]);
    }
  }, []);

  const updateResult = useCallback((id: string, updates: Partial<ResultCardType>) => {
    setResults(prev => prev.map(result => 
      result.id === id ? { ...result, ...updates } : result
    ));
  }, []);

  const handleQuerySubmit = async (query: string) => {
    setIsLoading(true);
    try {
      const response = await apiService.askQuestion(query);
      addResult({
        type: 'rag',
        title: 'Answer from KOT',
        content: response.answer,
        metadata: {
          sources: response.sources,
        },
      });
    } catch (error) {
      console.error('Error asking question:', error);
      addResult({
        type: 'rag',
        title: 'Error',
        content: 'Sorry, I encountered an error while processing your question. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSentimentAnalyze = async (text: string) => {
    setIsLoading(true);
    try {
      const response = await apiService.analyzeSentiment(text);
      addResult({
        type: 'sentiment',
        title: 'Sentiment Analysis',
        content: `Text: "${text}"`,
        metadata: {
          sentiment: response.sentiment,
          confidence: response.confidence,
        },
      });
    } catch (error) {
      console.error('Error analyzing sentiment:', error);
      addResult({
        type: 'sentiment',
        title: 'Error',
        content: 'Sorry, I encountered an error while analyzing sentiment. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSummarize = async (text: string) => {
    setIsLoading(true);
    try {
      const response = await apiService.summarizeText(text);
      addResult({
        type: 'summarizer',
        title: 'Text Summary',
        content: response.summary,
        metadata: {
          originalText: text,
        },
      });
    } catch (error) {
      console.error('Error summarizing text:', error);
      addResult({
        type: 'summarizer',
        title: 'Error',
        content: 'Sorry, I encountered an error while summarizing the text. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (file: File) => {
    setIsLoading(true);
    try {
      const response = await apiService.uploadPDF(file);
      addResult({
        type: 'rag',
        title: 'PDF Uploaded',
        content: `${response.message}. Added ${response.chunks_added} new chunks to the knowledge base.`,
      });
    } catch (error) {
      console.error('Error uploading PDF:', error);
      addResult({
        type: 'rag',
        title: 'Upload Error',
        content: 'Sorry, I encountered an error while uploading the PDF. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    setResults([]);
  };

  return (
    <div className="min-h-screen bg-dark-bg">
      <Header activeTab={activeTab} onTabChange={setActiveTab} />
      
      <div className="flex h-[calc(100vh-4rem)]">
        <div className="w-1/3 min-w-[400px]">
          <LeftPanel
            activeTab={activeTab}
            onQuerySubmit={handleQuerySubmit}
            onFileUpload={handleFileUpload}
            onClear={handleClear}
            isLoading={isLoading}
          />
        </div>
        
        <div className="flex-1">
          <RightPanel
            activeTab={activeTab}
            results={results}
            isLoading={isLoading}
            onAddResult={addResult}
            onUpdateResult={updateResult}
          />
        </div>
      </div>
    </div>
  );
}

export default App;
