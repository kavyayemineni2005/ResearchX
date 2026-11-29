@echo off
echo ==============================================================================
echo Launching ResearchX: Autonomous AI Research Assistant
echo Agentware Hackathon — Track 3: Research & Study
echo ==============================================================================
echo.
echo Starting Backend in new window...
start "ResearchX Backend (Port 8000)" cmd /k "start_backend.bat"
timeout /t 3 /nobreak >nul
echo Starting Frontend in new window...
start "ResearchX Frontend (Port 5173)" cmd /k "start_frontend.bat"
echo.
echo System initialized! Open your browser to: http://localhost:5173
echo ==============================================================================
