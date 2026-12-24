@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo === Запускаем бэкенд ===
start "KIBERone backend" cmd /k "cd /d "%~dp0backend" && npm install && node server.js"

echo === Запускаем сайт ===
start "KIBERone site" cmd /k "cd /d "%~dp0" && npx serve -l 8080"

echo.
echo === Всё запущено. Открой http://localhost:8080 ===
echo === Логин: admin@bel.com / 1234 ===
pause