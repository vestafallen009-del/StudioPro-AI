@echo off
cd /d "%~dp0"
python --version >nul 2>nul || (echo Python 3.10+ is missing. Install it from python.org and tick "Add to PATH". & pause & exit /b 1)
where npm >nul 2>nul || (echo Node.js is missing. Install the LTS version from nodejs.org. & pause & exit /b 1)
if not exist backend\.venv\Scripts\python.exe python -m venv backend\.venv
backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt || (echo Python packages failed to install. & pause & exit /b 1)
if not exist frontend\node_modules (
  pushd frontend
  call npm install || (echo npm install failed. & rmdir /s /q node_modules 2>nul & pause & exit /b 1)
  popd
)
start "StudioPro Backend" /d "%~dp0backend" cmd /k .venv\Scripts\python.exe -m uvicorn main:app --port 8000
start "StudioPro Frontend" /d "%~dp0frontend" cmd /k npm run dev
echo.
echo App:    http://localhost:5173
echo API:    http://127.0.0.1:8000/docs
pause
