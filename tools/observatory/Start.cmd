@echo off
cd /d "%~dp0"
python -X utf8 server.py 17648 --open
if errorlevel 1 pause
