@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo.
echo  ============================================
echo    Habit Tracker - Build Script
echo  ============================================
powershell -ExecutionPolicy Bypass -File ".\setup.ps1"
echo.
pause
