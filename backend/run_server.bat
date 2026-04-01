@echo off
cd /d "%~dp0"
echo Starting API at http://127.0.0.1:8000  (keep this window open)
echo Docs: http://127.0.0.1:8000/docs
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
pause
