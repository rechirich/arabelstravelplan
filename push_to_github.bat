@echo off
setlocal enabledelayedexpansion

echo ============================================================
echo   Arabel's Traveling Plan - Push ke GitHub
echo ============================================================
echo.

where git >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [INFO] Git belum terdeteksi di PATH sistem Anda.
    echo Silakan pastikan Git for Windows sudah terinstall (https://git-scm.com/download/win).
    echo Jika menggunakan GitHub Desktop atau Git Bash, jalankan perintah di bawah ini:
    echo.
    echo   git init
    echo   git add .
    echo   git commit -m "Update Arabel's Travel Plan"
    echo   git remote add origin https://github.com/rechirich/ArabelsTravelPlan.git
    echo   git branch -M main
    echo   git push -u origin main
    echo.
    pause
    exit /b 1
)

echo [1/5] Inisialisasi Git repository...
if not exist ".git" (
    git init
)

echo [2/5] Mengatur branch utama ke 'main'...
git branch -M main

echo [3/5] Mengatur Remote GitHub...
git remote remove origin 2>nul
git remote add origin https://github.com/rechirich/ArabelsTravelPlan.git

echo [4/5] Menambahkan file & membuat commit...
git add .
git commit -m "Update Arabel's Travel Plan: Direct open, centered family Cisauk layout with split side cards, Java-Bali interactive map with landmarks and face avatars, steady Bali pay button"

echo [5/5] Melakukan push ke GitHub...
echo Mencoba push ke https://github.com/rechirich/ArabelsTravelPlan.git ...
git push -u origin main

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [TIPS] Jika push HTTPS membutuhkan login atau token, Anda juga dapat menggunakan SSH:
    echo   git remote set-url origin git@github.com:rechirich/ArabelsTravelPlan.git
    echo   git push -u origin main
)

echo.
echo Selesai!
pause
