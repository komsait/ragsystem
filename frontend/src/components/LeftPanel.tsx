import React, { useState } from 'react';
import { Upload, Trash2, Send } from 'lucide-react';
import { ActiveTab } from '../types';

interface LeftPanelProps {
  activeTab: ActiveTab;
  onQuerySubmit: (query: string) => void;
  onFileUpload: (file: File) => void;
  onClear: () => void;
  isLoading: boolean;
}

const LeftPanel: React.FC<LeftPanelProps> = ({
  activeTab,
  onQuerySubmit,
  onFileUpload,
  onClear,
  isLoading,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    if (activeTab === 'ask') {
      onQuerySubmit(inputValue);
    }
    
    setInputValue('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      onFileUpload(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    const files = Array.from(e.dataTransfer.files);
    const pdfFile = files.find(file => file.type === 'application/pdf');
    
    if (pdfFile) {
      setSelectedFile(pdfFile);
      onFileUpload(pdfFile);
    }
  };


  const getPlaceholder = () => {
    return 'Upload a pdf file and ask KOT';
  };

  const getButtonText = () => {
    return 'Ask';
  };

  return (
    <div className="bg-dark-card border-r border-dark-border p-6 h-full">
      <div className="space-y-6">
        {/* Input Section */}
        <div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={getPlaceholder()}
                className="input-field w-full h-32 resize-none"
                disabled={isLoading}
              />
            </div>
            
            <button
              type="submit"
              disabled={!inputValue.trim() || isLoading}
              className="btn-primary w-full flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send size={16} />
              <span>{getButtonText()}</span>
            </button>
          </form>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={() => document.getElementById('file-upload')?.click()}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`btn-secondary w-full flex items-center justify-center space-x-2 transition-all duration-200 ${
              isDragOver 
                ? 'bg-blue-600 border-blue-500 scale-105 shadow-lg' 
                : ''
            }`}
            disabled={isLoading}
          >
            <Upload size={16} />
            <span>{isDragOver ? 'Drop PDF here' : 'Upload PDF'}</span>
          </button>
          
          <input
            id="file-upload"
            type="file"
            accept=".pdf"
            onChange={handleFileChange}
            className="hidden"
          />


          <button
            onClick={onClear}
            className="btn-secondary w-full flex items-center justify-center space-x-2"
            disabled={isLoading}
          >
            <Trash2 size={16} />
            <span>Clear</span>
          </button>
        </div>

        {/* File Upload Status */}
        {selectedFile && (
          <div className="bg-green-900/20 border border-green-500/30 rounded-lg p-3">
            <p className="text-green-400 text-sm">
              ✓ {selectedFile.name} uploaded successfully
            </p>
          </div>
        )}

        {/* Instructions */}
        <div className="text-sm text-gray-400 space-y-2">
          <h3 className="font-medium text-white">Instructions:</h3>
          <ul className="space-y-1">
            <li>• Ask KOT questions about your pdf uploads</li>
            <li>• Upload PDFs to expand knowledge base</li>
            <li>• View sources for each answer</li>
            <li>• Hover over answers to summarize them</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default LeftPanel;


