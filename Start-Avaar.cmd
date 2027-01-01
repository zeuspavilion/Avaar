@echo off
setlocal
call "%~dp0local-env.cmd"
if not exist runtime mkdir runtime
"%PY%" avaar_launcher.py
if errorlevel 1 (
  echo Startup failed. See runtime\launcher.log and runtime\studio.log
  pause
)
