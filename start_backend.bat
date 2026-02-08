@echo off
echo Starting AI Company Brain Backend...
cd BigBrain
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
pause
