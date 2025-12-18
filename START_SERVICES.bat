@echo off
echo Starting Distributed Chat System Services...
echo.

echo Starting Translation Service...
start "Translation Service" cmd /k "cd translation-service && pnpm start"

timeout /t 2 /nobreak >nul

echo Starting Audio Service...
start "Audio Service" cmd /k "cd audio-service && pnpm start"

timeout /t 2 /nobreak >nul

echo Starting API Gateway...
start "API Gateway" cmd /k "cd api-gateway && pnpm start"

timeout /t 2 /nobreak >nul

echo Starting React Client...
start "React Client" cmd /k "cd client && pnpm dev"

echo.
echo All services are starting in separate windows.
echo Please wait a few seconds for services to initialize.
echo.
echo Services:
echo   - Translation Service: http://localhost:50051
echo   - Audio Service: http://localhost:50052
echo   - API Gateway: http://localhost:3000
echo   - React Client: http://localhost:5173
echo.
pause

