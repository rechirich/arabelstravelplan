# PowerShell Git Push Helper for Arabel's Traveling Plan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  Arabel's Traveling Plan - Push ke GitHub" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan

$gitInstalled = Get-Command git -ErrorAction SilentlyContinue
if (-not $gitInstalled) {
    Write-Host "[INFO] Git belum terdeteksi di PATH sistem Anda." -ForegroundColor Yellow
    Write-Host "Silakan download dan install Git for Windows di https://git-scm.com/download/win"
    Write-Host "Atau gunakan GitHub Desktop untuk membuka folder ini dan melakukan publish/push."
    Read-Host "Tekan Enter untuk keluar"
    exit 1
}

Write-Host "[1/5] Inisialisasi Git..." -ForegroundColor Green
if (-not (Test-Path ".git")) {
    git init
}

Write-Host "[2/5] Mengatur branch ke 'main'..." -ForegroundColor Green
git branch -M main

Write-Host "[3/5] Mengatur remote origin..." -ForegroundColor Green
git remote remove origin 2>$null
git remote add origin https://github.com/rechirich/ArabelsTravelPlan.git

Write-Host "[4/5] Menambahkan perubahan dan membuat commit..." -ForegroundColor Green
git add .
git commit -m "Polish Arabel's Travel Plan: Serang & Magelang clear character placement, fitted non-scrolling Java-Bali map, removed card 'Main' tags, and direct game launch"

Write-Host "[5/5] Melakukan push ke GitHub..." -ForegroundColor Green
git push -u origin main

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "[TIPS] Jika menggunakan SSH key Anda (SHA256:Ioj3q+DGbuH+xwO/CZPm6HurPrwmaWu3PeEZx/nb4ls):" -ForegroundColor Yellow
    Write-Host "  git remote set-url origin git@github.com:rechirich/ArabelsTravelPlan.git" -ForegroundColor White
    Write-Host "  git push -u origin main" -ForegroundColor White
}

Write-Host "Selesai!" -ForegroundColor Cyan
Read-Host "Tekan Enter untuk menutup"
