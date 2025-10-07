# RAG System - Ask KOT

A comprehensive RAG (Retrieval-Augmented Generation) system with sentiment analysis and PDF ingestion capabilities, built with FastAPI backend and React frontend.

## Features

### Backend (FastAPI)
- **RAG Q&A**: Ask questions about uploaded PDFs using Chroma DB + Groq LLM
- **Sentiment Analysis**: Analyze text sentiment using fine-tuned BERT model (optional)
- **PDF Upload**: Ingest new PDFs into the knowledge base
- **Summarizer**: Placeholder for future summarization features

### Frontend (React + TypeScript + Tailwind)
- **Chat-like Dashboard**: Card-based UI (not ChatGPT clone)
- **Dark Mode**: Modern dark theme with accent colors
- **Three Main Sections**:
  - Ask KOT (RAG Q&A)
  - Sentiment Lab (Text sentiment analysis)
  - Summarizer (Coming soon)
- **Interactive Features**:
  - File upload with drag & drop
  - Random comment picker for sentiment analysis
  - Expandable result cards with sources
  - Real-time loading states

## Project Structure

```
RAGSYSTEM/
├── backend/
│   ├── main.py              # FastAPI entrypoint
│   ├── rag.py               # RAG pipeline with Chroma + Groq
│   ├── sentiment.py         # BERT sentiment analysis
│   ├── pdf_ingest.py        # PDF ingestion into Chroma
│   ├── summarizer.py        # Placeholder summarizer
│   └── requirements.txt     # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── types.ts         # TypeScript types
│   │   ├── api.ts           # API service layer
│   │   └── App.tsx          # Main app component
│   ├── package.json         # Node.js dependencies
│   └── tailwind.config.js   # Tailwind configuration
├── bert_sentiment_model/    # Fine-tuned BERT model (download separately)
├── data/
│   └── adrian_kepler_story.pdf  # Initial knowledge base
└── .gitignore              # Git ignore file
```

## Setup Instructions

### Backend Setup

1. **Install Python dependencies**:
```bash
cd backend
pip install -r requirements.txt
```

2. **Set up Groq API Key**:
   - Get your free API key from: [Groq Console](https://console.groq.com/keys)
   - Set the environment variable:
   ```bash
   export GROQ_API_KEY="your_groq_api_key_here"
   ```
   - Or create a `.env` file in the backend directory:
   ```
   GROQ_API_KEY=your_groq_api_key_here
   ```

3. **Download BERT Sentiment Model (Optional)**:
   The sentiment analysis feature requires a fine-tuned BERT model. If you want to use this feature:
   
   - Download the model files from: [Google Drive](https://drive.google.com/drive/folders/1x6U2OcmFU1PT3lK0VsnVO2rEAG5D6AGM?usp=sharing)
   - Create a `bert_sentiment_model/` folder in the project root
   - Extract all files from the download into this folder
   
   **Note**: The RAG system works perfectly without the sentiment model. This is an optional feature.

4. **Run the backend**:
```bash
python main.py
```
Backend will be available at `http://localhost:8000`

### Frontend Setup

1. **Install Node.js dependencies**:
```bash
cd frontend
npm install
```

2. **Start the development server**:
```bash
npm run dev
```
Frontend will be available at `http://localhost:5173`

## API Endpoints

- `POST /ask` - Ask questions using RAG system
- `POST /analyze-sentiment` - Analyze text sentiment
- `POST /upload-pdf` - Upload and ingest PDF files
- `POST /summarize` - Summarize text (placeholder)

## Usage

1. **Ask KOT Questions**: Use the "Ask KOT" tab to ask questions about your uploaded PDFs
2. **Upload PDFs**: Use the upload button (with drag & drop support) to add new documents to the knowledge base
3. **Analyze Sentiment**: Use the "Sentiment Lab" tab to analyze text sentiment (requires BERT model)
4. **View Results**: Results appear as expandable cards with sources and metadata

## Technology Stack

### Backend
- FastAPI
- LangChain
- Chroma DB
- Groq LLM
- Hugging Face Transformers
- PyTorch

### Frontend
- React 18
- TypeScript
- Vite
- Tailwind CSS
- Lucide React (icons)
- Axios

## Development Notes

- The RAG system uses `sentence-transformers/all-MiniLM-L6-v2` for embeddings
- Chroma DB persists to `./chroma_db` directory
- BERT sentiment model is loaded from `bert_sentiment_model/` directory (optional)
- Frontend uses dark mode with blue/green/red accent colors
- All components are responsive and mobile-friendly
- The system handles empty databases gracefully with appropriate error messages
- PDF uploads support both click and drag & drop functionality




