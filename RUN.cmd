@echo off
cd /d "%~dp0"
start "PWA Note" cmd /k "npx --yes serve . -l 3000"
echo Open http://localhost:3000/index.html in Chrome or Edge.
pause
