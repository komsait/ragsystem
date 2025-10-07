@echo off
echo Setting up RAG System...
echo.

echo Installing Python dependencies...
cd backend
pip install -r requirements.txt
cd ..

echo.
echo Installing Node.js dependencies...
cd frontend
npm install
cd ..

echo.
echo Setup complete!
echo.
echo To start the application:
echo 1. Run start_backend.bat to start the FastAPI server
echo 2. Run start_frontend.bat to start the React development server
echo.
echo Backend will be available at: http://localhost:8000
echo Frontend will be available at: http://localhost:5173
echo.
pause




