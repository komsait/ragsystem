import React, { useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, Clock, Smile, Frown, Meh, MoreVertical, FileText, Heart } from 'lucide-react';
import { ResultCard as ResultCardType } from '../types';
import { apiService } from '../api';

interface ResultCardProps {
  result: ResultCardType;
  onAddResult?: (result: Omit<ResultCardType, 'id' | 'timestamp'>) => void;
  onUpdateResult?: (id: string, updates: Partial<ResultCardType>) => void;
  isSummaryOf?: string; // ID of the message this is a summary of
}

const ResultCard: React.FC<ResultCardProps> = ({ result, onAddResult, onUpdateResult, isSummaryOf }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showHoverMenu, setShowHoverMenu] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment.toLowerCase()) {
      case 'positive':
        return <span className="text-lg">🟢</span>;
      case 'negative':
        return <span className="text-lg">🔴</span>;
      case 'neutral':
        return <span className="text-lg">🔵</span>;
      case 'irrelevant':
        return <span className="text-lg">⚪</span>;
      default:
        return <span className="text-lg">⚪</span>;
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment.toLowerCase()) {
      case 'positive':
        return 'sentiment-positive';
      case 'negative':
        return 'sentiment-negative';
      case 'neutral':
        return 'sentiment-blue';
      case 'irrelevant':
        return 'sentiment-neutral';
      default:
        return 'sentiment-neutral';
    }
  };

  const formatTimestamp = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatContent = (text: string) => {
    // Convert markdown-style formatting to HTML
    let formatted = text
      // Convert line breaks
      .replace(/\n/g, '<br>')
      // Convert bullet points (handle both * and •)
      .replace(/^\* (.+)$/gm, '<div class="ml-4">• $1</div>')
      .replace(/^• (.+)$/gm, '<div class="ml-4">• $1</div>')
      // Convert numbered lists
      .replace(/^\d+\. (.+)$/gm, '<div class="ml-4">$1</div>')
      // Convert bold text
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      // Convert italic text (but not bullet points)
      .replace(/(?<!^)\*([^*]+?)\*(?!$)/g, '<em>$1</em>')
      // Add spacing between sections
      .replace(/(\d+\. \*\*[^*]+\*\*)/g, '<br><br>$1')
      // Add spacing after main sections
      .replace(/(\*\*[^*]+\*\*:)/g, '$1<br>');

    return formatted;
  };

  const handleAnalyzeSentiment = async () => {
    if (!onUpdateResult || isAnalyzing) return;
    
    setIsAnalyzing(true);
    try {
      const response = await apiService.analyzeSentiment(result.content);
      onUpdateResult(result.id, {
        metadata: {
          ...result.metadata,
          sentiment: response.sentiment,
          confidence: response.confidence,
        },
      });
    } catch (error) {
      console.error('Error analyzing sentiment:', error);
    } finally {
      setIsAnalyzing(false);
      setShowHoverMenu(false);
    }
  };

  const handleSummarize = async () => {
    if (!onAddResult || isSummarizing) return;
    
    setIsSummarizing(true);
    try {
      const response = await apiService.summarizeText(result.content);
      onAddResult({
        type: 'summarizer',
        title: 'Summary',
        content: response.summary,
        metadata: {
          originalText: result.content,
          summarizedFrom: result.id,
        },
      });
    } catch (error) {
      console.error('Error summarizing text:', error);
      onAddResult({
        type: 'summarizer',
        title: 'Summary Error',
        content: 'Error: Failed to summarize text. Please try again.',
        metadata: {
          summarizedFrom: result.id,
        },
      });
    } finally {
      setIsSummarizing(false);
      setShowHoverMenu(false);
    }
  };

  return (
    <div className="relative">
      {/* Connection arrow for summary messages */}
      {result.type === 'summarizer' && result.metadata?.summarizedFrom && (
        <div className="flex items-center mb-2">
          <div className="flex items-center space-x-2 text-sm text-gray-400">
            <div className="w-8 h-px bg-gray-500"></div>
            <div className="w-0 h-0 border-l-4 border-r-4 border-b-4 border-transparent border-b-gray-500"></div>
            <span>Summary of above message</span>
          </div>
        </div>
      )}
      
      <div 
        className="card animate-fade-in relative"
        onMouseEnter={() => result.type === 'rag' && setShowHoverMenu(true)}
        onMouseLeave={() => setShowHoverMenu(false)}
      >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3 flex-1">
          <h3 className="text-lg font-semibold text-white">{result.title}</h3>
          {(result.type === 'sentiment' || result.metadata?.sentiment) && result.metadata?.sentiment && (
            <div className="flex items-center space-x-2">
              {getSentimentIcon(result.metadata.sentiment)}
              <span className={`font-medium ${getSentimentColor(result.metadata.sentiment)}`}>
                {result.metadata.sentiment}
              </span>
              {result.metadata.confidence && (
                <span className="text-sm text-gray-400">
                  ({Math.round(result.metadata.confidence * 100)}%)
                </span>
              )}
            </div>
          )}
        </div>
        
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-1 text-sm text-gray-400">
            <Clock size={14} />
            <span>{formatTimestamp(result.timestamp)}</span>
          </div>
          
          {(result.metadata?.sources || result.content.length > 200) && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1 hover:bg-dark-border rounded transition-colors"
            >
              {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
          )}
        </div>
      </div>

      {/* Hover Menu for RAG answers - positioned above the card */}
      {result.type === 'rag' && showHoverMenu && (
        <div className="absolute -top-16 right-4 bg-dark-card border border-dark-border rounded-lg shadow-lg z-20">
          <div className="p-2 space-y-1">
            <button
              onClick={handleAnalyzeSentiment}
              disabled={isAnalyzing}
              className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-white hover:bg-dark-border rounded transition-colors disabled:opacity-50"
            >
              <Heart size={14} />
              <span>{isAnalyzing ? 'Analyzing...' : 'Analyze Sentiment'}</span>
            </button>
            <button
              onClick={handleSummarize}
              disabled={isSummarizing}
              className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-white hover:bg-dark-border rounded transition-colors disabled:opacity-50"
            >
              <FileText size={14} />
              <span>{isSummarizing ? 'Summarizing...' : 'Summarize'}</span>
            </button>
          </div>
          {/* Arrow pointing down to the card */}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-dark-border"></div>
        </div>
      )}

      {/* Content */}
      <div 
        className="formatted-content"
        dangerouslySetInnerHTML={{
          __html: isExpanded || result.content.length <= 200
            ? formatContent(result.content)
            : formatContent(result.content.substring(0, 200) + '...')
        }}
      />

      {/* Original Text Section for Summarizer */}
      {result.type === 'summarizer' && result.metadata?.originalText && (
        <div className={`mt-4 pt-4 border-t border-dark-border ${!isExpanded ? 'hidden' : ''}`}>
          <h4 className="text-sm font-medium text-white mb-2">Original Text:</h4>
          <div 
            className="formatted-content text-sm"
            dangerouslySetInnerHTML={{
              __html: formatContent(result.metadata.originalText)
            }}
          />
        </div>
      )}

      {/* Summary Section for other types */}
      {result.type !== 'summarizer' && result.metadata?.summary && (
        <div className="mt-4 pt-4 border-t border-dark-border">
          <h4 className="text-sm font-medium text-white mb-2">Summary:</h4>
          <p className="text-sm text-gray-300">{result.metadata.summary}</p>
        </div>
      )}

      {/* Sources */}
      {result.metadata?.sources && result.metadata.sources.length > 0 && (
        <div className={`mt-4 pt-4 border-t border-dark-border ${!isExpanded ? 'hidden' : ''}`}>
          <h4 className="text-sm font-medium text-white mb-2">Sources:</h4>
          <div className="space-y-1">
            {result.metadata.sources.map((source, index) => (
              <div key={index} className="flex items-center space-x-2 text-sm text-gray-400">
                <ExternalLink size={12} />
                <span>{source.split('/').pop()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Confidence Score for Sentiment */}
      {result.type === 'sentiment' && result.metadata?.confidence && (
        <div className={`mt-4 pt-4 border-t border-dark-border ${!isExpanded ? 'hidden' : ''}`}>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-400">Confidence:</span>
            <div className="flex items-center space-x-2">
              <div className="w-24 bg-dark-border rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    result.metadata.confidence > 0.7
                      ? 'bg-accent-green'
                      : result.metadata.confidence > 0.4
                      ? 'bg-yellow-500'
                      : 'bg-accent-red'
                  }`}
                  style={{ width: `${result.metadata.confidence * 100}%` }}
                />
              </div>
              <span className="text-gray-300">
                {Math.round(result.metadata.confidence * 100)}%
              </span>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default ResultCard;
