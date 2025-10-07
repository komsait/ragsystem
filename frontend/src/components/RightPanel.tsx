import React from 'react';
import { MessageCircle, Loader2 } from 'lucide-react';
import { ResultCard as ResultCardType, ActiveTab } from '../types';
import ResultCard from './ResultCard';

interface RightPanelProps {
  activeTab: ActiveTab;
  results: ResultCardType[];
  isLoading: boolean;
  onAddResult?: (result: Omit<ResultCardType, 'id' | 'timestamp'>) => void;
  onUpdateResult?: (id: string, updates: Partial<ResultCardType>) => void;
}

const RightPanel: React.FC<RightPanelProps> = ({ results, isLoading, onAddResult, onUpdateResult }) => {
  const getEmptyStateIcon = () => {
    return <MessageCircle size={48} className="text-gray-500" />;
  };

  const getEmptyStateMessage = () => {
    return 'Ask KOT questions about his story to get started!';
  };

  const getLoadingMessage = () => {
    return 'Asking KOT...';
  };

  return (
    <div className="bg-dark-bg p-6 h-full overflow-y-auto">
      <div className="max-w-4xl mx-auto">
        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 size={48} className="text-accent-blue animate-spin mb-4" />
            <p className="text-gray-400 text-lg">{getLoadingMessage()}</p>
          </div>
        )}

        {/* Results */}
        {!isLoading && results.length > 0 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">
                Answers
              </h2>
              <span className="text-sm text-gray-400">
                {results.length} result{results.length !== 1 ? 's' : ''}
              </span>
            </div>
            
            {results.map((result) => (
              <ResultCard 
                key={result.id} 
                result={result} 
                onAddResult={onAddResult} 
                onUpdateResult={onUpdateResult}
                isSummaryOf={result.metadata?.summarizedFrom}
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && results.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12">
            {getEmptyStateIcon()}
            <h3 className="text-xl font-medium text-gray-300 mt-4 mb-2">
              Ready to Ask KOT
            </h3>
            <p className="text-gray-500 text-center max-w-md">
              {getEmptyStateMessage()}
            </p>
          </div>
        )}

        {/* Context Toggle Info */}
        {results.length > 0 && (
          <div className="mt-8 p-4 bg-dark-card border border-dark-border rounded-lg">
            <h4 className="text-sm font-medium text-white mb-2">💡 Tip</h4>
            <p className="text-sm text-gray-400">
              Click the expand button on any result card to see additional details, 
              sources, and confidence scores.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RightPanel;
