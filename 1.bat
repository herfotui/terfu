@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo === 1. Поднимаем базу в Docker ===
docker compose up -d
if errorlevel 1 (
  echo Ошибка: Docker не запущен или не установлен. Запусти Docker Desktop и попробуй снова.
  pause
  exit /b 1
)

echo === 2. Ждём, пока база будет готова ===
timeout /t 5 /nobreak >nul

echo === 3. Создаём таблицы ===
powershell -NoProfile -Command "Get-Content 'schema.sql' -Encoding UTF8 | docker exec -i ggg-db-1 psql -U postgres -d academy"

echo === 4. Добавляем недостающие колонки ===
docker exec -it ggg-db-1 psql -U postgres -d academy -c "ALTER TABLE students ADD COLUMN IF NOT EXISTS enrolled_at DATE; ALTER TABLE groups ADD COLUMN IF NOT EXISTS module_id INTEGER; ALTER TABLE groups ADD COLUMN IF NOT EXISTS modules_plan JSONB; ALTER TABLE groups ADD COLUMN IF NOT EXISTS is_camp BOOLEAN DEFAULT FALSE;"

echo === 5. Создаём пользователя для входа ===
docker exec -it ggg-db-1 psql -U postgres -d academy -c "INSERT INTO users (email, password) VALUES ('admin@bel.com', '1234') ON CONFLICT (email) DO NOTHING;"

echo.
echo === Готово. Теперь запусти 2-start.bat ===
pause