@echo off
cd /d "%~dp0"
backend\venv\Scripts\python.exe test_video.py %*
