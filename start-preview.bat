@echo off
cd /d "%~dp0"
echo Starting GI Tract Paper Train preview server at http://localhost:8765/
start "" cmd /c "timeout /t 1 /nobreak >nul && start http://localhost:8765/"
python -m http.server 8765
pause
