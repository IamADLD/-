param(
    [switch]$Install # شغّل مع -Install لأول مرة لتثبيت الاعتمادات
)

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSCommandPath
$backend = Join-Path $root "backend"
$frontend = Join-Path $root "frontend"

Write-Host "==> تجهيز الـ Backend" -ForegroundColor Cyan
Set-Location $backend
if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "نسخت .env.example -> .env" -ForegroundColor Yellow
}
if (-not (Test-Path "database\database.sqlite")) {
    New-Item -ItemType File "database\database.sqlite" | Out-Null
    Write-Host "أنشأت database/database.sqlite (SQLite)" -ForegroundColor Yellow
}
if ($Install) {
    Write-Host "تثبيت composer dependencies..." -ForegroundColor Green
    # نتجاوز متطلب ext-gd مؤقتاً إن لم يكن مثبتاً
    composer install --no-interaction --ignore-platform-req=ext-gd
}
php artisan key:generate --ansi
php artisan migrate --seed

Write-Host "تشغيل php artisan serve على 127.0.0.1:8000" -ForegroundColor Green
Start-Process php -ArgumentList "artisan serve --host 127.0.0.1 --port 8000" -WorkingDirectory $backend

Write-Host "`n==> تجهيز الـ Frontend" -ForegroundColor Cyan
Set-Location $frontend
if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "نسخت frontend .env.example -> .env" -ForegroundColor Yellow
}
(Get-Content ".env") -replace '^VITE_API_URL=.*', 'VITE_API_URL=http://127.0.0.1:8000/api' | Set-Content ".env"
if ($Install) {
    Write-Host "تثبيت npm dependencies للواجهة..." -ForegroundColor Green
    $env:NPM_CONFIG_CACHE = Join-Path $frontend ".npm-cache"
    npm install --no-progress
}

Write-Host "تشغيل npm run dev على http://localhost:5173" -ForegroundColor Green
npm run dev
