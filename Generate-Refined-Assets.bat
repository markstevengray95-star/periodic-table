@echo off
setlocal
cd /d "%~dp0"
set "BLENDER="
for /f "delims=" %%B in ('where blender.exe 2^>nul') do if not defined BLENDER set "BLENDER=%%B"
if not defined BLENDER for /f "delims=" %%D in ('dir /b /ad /o-n "%ProgramFiles%\Blender Foundation\Blender*" 2^>nul') do if not defined BLENDER if exist "%ProgramFiles%\Blender Foundation\%%D\blender.exe" set "BLENDER=%ProgramFiles%\Blender Foundation\%%D\blender.exe"
if not defined BLENDER (
  echo Blender not found. Drag blender.exe into this window and press Enter.
  set /p "BLENDER=Blender path: "
)
set "BLENDER=%BLENDER:"=%"
if not exist "%BLENDER%" (
  echo Invalid Blender executable path.
  pause
  exit /b 1
)
echo Using "%BLENDER%"
"%BLENDER%" -b --factory-startup --python-exit-code 1 -P "%~dp0blender_refined.py"
if errorlevel 1 (
  echo Asset generation failed. Review the error above.
  pause
  exit /b 1
)
echo Done. Refined assets are in assets\refined. Original models are unchanged. Commit them in GitHub Desktop.
pause
