@echo off
setlocal
cd /d "%~dp0"
set "BLENDER=blender"
where blender >nul 2>&1
if errorlevel 1 (
  set "BLENDER="
  for /d %%D in ("%ProgramFiles%\Blender Foundation\Blender*") do if exist "%%~fD\blender.exe" set "BLENDER=%%~fD\blender.exe"
)
if not defined BLENDER (
  echo Blender not found. Install Blender 4.x or add blender.exe to PATH.
  pause
  exit /b 1
)
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js is required to export the models. Install Node.js LTS.
  pause
  exit /b 1
)
node scripts\export-specimens.cjs
if errorlevel 1 goto failed
"%BLENDER%" -b --python-exit-code 1 --python blender_specimen_studio.py -- --resolution 320 --samples 24
if errorlevel 1 goto failed
echo Finished. Studio images are in assets\studio.
echo Review them before committing to GitHub Desktop.
pause
exit /b 0
:failed
echo Generation failed. Review the messages above.
pause
exit /b 1
