@echo off
chcp 65001 > nul

REM Устанавливаем правильную директорию
cd /d "%~dp0"

echo ====================================
echo     Запуск системы управления контрактами
echo ====================================
echo Текущая директория: %cd%

echo.
echo Инициализация базы данных...
call npm run seed

echo.
echo Запуск backend сервера...
start "Contract Management Backend" cmd /k "cd /d %~dp0 && chcp 65001 > nul && npm run dev"

timeout /t 3 /nobreak > nul

echo.
echo Запуск frontend приложения...
start "Contract Management Frontend" cmd /k "cd /d %~dp0 && cd client && chcp 65001 > nul && npm run dev"

echo.
echo ====================================
echo     Приложение запущено!
echo ====================================
echo.
echo - Backend: http://localhost:3001
echo - Frontend: http://localhost:5173
echo - API Docs: http://localhost:3001/api/health
echo.
echo Для входа используйте:
echo   Admin: admin / password123
echo   Менеджер: manager1 / password123
echo   Пользователи: user_*1 / password123
echo.
echo Нажмите любую клавишу для выхода...
pause > nul
