@echo off
chcp 65001 > nul
echo ====================================
echo     Остановка системы управления контрактами
echo ====================================

echo.
echo Поиск и остановка процессов...

echo.
echo 1. Останавливаем Node.js процессы на портах 3001 и 5173...

rem Останавливаются процессы, слушающие порты 3001 и 5173
for /f "tokens=5" %%a in ('netstat -aon ^| find ":3001" ^| find "LISTENING"') do (
    echo   Останавливаем процесс на порту 3001 (PID: %%a)
    taskkill /PID %%a /F >nul 2>&1
)

for /f "tokens=5" %%a in ('netstat -aon ^| find ":5173" ^| find "LISTENING"') do (
    echo   Останавливаем процесс на порту 5173 (PID: %%a)
    taskkill /PID %%a /F >nul 2>&1
)

echo.
echo 2. Останавливаем все процессы с заголовками проекта...
taskkill /FI "WINDOWTITLE eq Contract Management Backend*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq Contract Management Frontend*" /F >nul 2>&1

echo.
echo 3. Останавливаем npm процессы, связанные с проектом...
taskkill /FI "IMAGENAME eq npm.cmd" /F >nul 2>&1
taskkill /FI "IMAGENAME eq node.exe" /FI "STATUS eq Running" /F >nul 2>&1

echo.
echo Проверяем оставшиеся процессы на портах...

netstat -aon | find ":3001" | find "LISTENING" >nul 2>&1
if errorlevel 1 (
    echo ✓ Порт 3001 свободен
) else (
    echo ✗ Порт 3001 все еще занят
)

netstat -aon | find ":5173" | find "LISTENING" >nul 2>&1
if errorlevel 1 (
    echo ✓ Порт 5173 свободен
) else (
    echo ✗ Порт 5173 все еще занят
)

echo.
echo ===================================
echo    Приложение остановлено
echo ===================================
echo.
echo Если какие-то процессы не остановились,
echo попробуйте запустить скрипт еще раз или
echo закройте консоли вручную.
echo.
echo Нажмите любую клавишу...
pause > nul
