@echo off
cd /d "%~dp0"
where py >nul 2>nul
if not errorlevel 1 (
  echo Open http://localhost:8000 in Chrome or Edge.
  py -3 -m http.server 8000 --bind 127.0.0.1
) else (
  echo Open http://localhost:8000 in Chrome or Edge.
  python -m http.server 8000 --bind 127.0.0.1
)
pause
