@echo off
cd /d "%~dp0"
title KinkXKnow 127.0.0.1:8911
where pwsh >nul 2>nul
if %errorlevel%==0 (
    pwsh -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve.ps1"
) else (
    powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve.ps1"
)
echo.
echo Service stopped. Press any key to close.
pause >nul
