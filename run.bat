@echo off
title The Arena Dev Server
echo ====================================================
echo               THE ARENA DEVELOPER TOOL
echo ====================================================
echo.

:: Check if node_modules folder exists
if not exist node_modules (
    echo [System] node_modules not found. Installing dependencies...
    call npm install
    echo [System] Dependencies installed successfully.
    echo.
)

:: Automatically launch the browser to the local dev server
echo [System] Launching browser to http://localhost:5173...
start http://localhost:5173/

:: Start the Vite development server
echo [System] Starting server...
call npm run dev

pause
