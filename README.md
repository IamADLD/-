# Luchi Cafe – İÕá ÇáæÇÌåÉ Úä ÇáÜ Backend

ÇáãÔÑæÚ ÃÕÈÍ ãŞÓæãÇğ:
- ackend/ : Laravel 12 (API + ÇáãÕÇÏŞÉ + ÅÏÇÑÉ ÇáÈíÇäÇÊ)
- rontend/ : Vite + React (SPA ÊÓÊåáß ÇáÜ API ÚÈÑ VITE_API_URL)

## ÊÔÛíá ÇáÜ Backend (Laravel)
`ash
cd backend
cp .env.example .env        # ÚÏøá ÅÚÏÇÏÇÊ DB
composer install
php artisan key:generate
php artisan migrate --seed
php artisan serve           # http://127.0.0.1:8000
`

## ÊÔÛíá ÇáÜ Frontend (Vite)
`ash
cd frontend
cp .env.example .env        # ÇÖÈØ VITE_API_URL Úáì ÑÇÈØ ÇáÜ API
npm install
npm run dev                 # http://localhost:5173
`

## ÍÓÇÈÇÊ ÇáÇÎÊÈÇÑ (ãä ÇáÈĞæÑ)
- ãÇáß: owner@luchi.test / password123
- İÑŞ ÇáÚãá: cashier|kitchen|bar|service|shisha@luchi.test / Passw0rd!
- ÃßæÇÏ ÇáØÇæáÇÊ: 1111 ¡ 2222

## ÈäÇÁ ááÅäÊÇÌ
- Backend: ÇÖÈØ APP_ENV=production æ DB ÇáÅäÊÇÌ¡ Ëã php artisan optimize.
- Frontend: 
pm run build (íõäÊÌ ãÌáÏ dist/). ÇÑİÚå Åáì Vercel Ãæ Ãí ÇÓÊÖÇİÉ ãáİÇÊ ËÇÈÊÉ ãÚ ÖÈØ VITE_API_URL Úáì ÇáÜ API ÇáÍí.

## äÔÑ ãŞÊÑÍ
- Backend ? Render/Railway (íÏÚã PHP + DB).
- Frontend ? Vercel (ãáİÇÊ ËÇÈÊÉ) Ãæ GitHub Pages.

áÇ ÊÑİÚ ãáİÇÊ ÇáÃÓÑÇÑ .env æáÇ ãÌáÏÇÊ 
ode_modules Ãæ endor.
