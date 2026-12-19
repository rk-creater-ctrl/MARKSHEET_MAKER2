@echo off
cd /d "%~dp0"
python desktop\app.py
if errorlevel 1 (
    echo.
    echo Failed to start. Make sure Python 3, reportlab, and pillow are installed.
    pause
)
