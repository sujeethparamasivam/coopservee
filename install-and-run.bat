@echo off
cd /d "%~dp0"
echo Installing root tools...
npm install
 echo Installing server packages...
npm install --prefix server
 echo Installing client packages...
npm install --prefix client
 echo.
echo Installation complete. Start the project with: npm run dev
echo Then open http://localhost:5173
pause
