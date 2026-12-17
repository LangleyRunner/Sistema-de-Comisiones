@echo off
cd /d "%~dp0"
curl.exe --silent --fail http://127.0.0.1:3001/styles.css >nul 2>&1
if not errorlevel 1 (
  start "" http://127.0.0.1:3001
  exit /b 0
)
echo Iniciando Comisiones de ventas...
node server.js
echo El servidor se cerro. Presiona una tecla para cerrar esta ventana.
pause
