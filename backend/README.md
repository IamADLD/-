# Luchi Cafe – نظام إدارة المقهى والطلبات

واجهة React أحادية الصفحة تعمل فوق Laravel 12 لإدارة الطاولات والطلبات في المقهى، مع لوحات لكل فريق (الكاشير، المطبخ، البار، الشيشة، الخدمة، والمالك) وزوّار يمكنهم الطلب وتتبع حالة طلبهم وتقييم التجربة.

## المزايا السريعة
- طلب عام للطاولات مع كود مرور، سلة تفاعلية، وتتبع حالة الطلب حتى التسليم.
- لوحات عمل مستقلة للأدوار (cashier / kitchen / bar / shisha / service / owner) مع حماية دخول مبنية على الأدوار.
- دعم عربي كامل (RTL) وواجهة حديثة مبنية بـ React، Vite، Tailwind.
- إشعارات Pusher Beams اختيارية عبر `PUSHER_BEAMS_INSTANCE_ID` لتمكين الدفع الفوري.
- تقرير تقييم العملاء بعد الاكتمال، مع حفظ التقييم والتعليق.

## المتطلبات
- PHP ^8.2 وComposer.
- Node.js 20+ وnpm.
- SQLite (افتراضي) أو أي قاعدة بيانات يدعمها Laravel.

## تشغيل محلي
1) انسخ المتغيرات البيئية:
```bash
cd backend
cp .env.example .env
```
2) إن أردت SQLite (الأسهل):
```bash
type NUL > database/database.sqlite  # على Windows PowerShell
```
أو عدّل `DB_CONNECTION` في `.env` لقاعدة أخرى.
3) ثبّت الاعتمادات وشغّل الترحيلات والبذور:
```bash
composer install
php artisan key:generate
php artisan migrate --seed
npm install
```
4) شغّل التطبيق أثناء التطوير:
- خيار سريع (جلسة واحدة): `composer run dev`
- أو منفصلًا: `php artisan serve` ثم في نافذة أخرى `npm run dev`

الواجهة متاحة عادة على `http://localhost:5173` وواجهة Laravel على `http://127.0.0.1:8000`.

## حسابات وكلمات مرور جاهزة (Seeders)
- مالك: `owner@luchi.test` / `password123`
- فرق العمل: `cashier@luchi.test`, `kitchen@luchi.test`, `bar@luchi.test`, `service@luchi.test`, `shisha@luchi.test` جميعها بكلمة مرور `Passw0rd!`
- أكواد الطاولات التجريبية: طاولة 1 = `1111`، طاولة 2 = `2222`.

## بناء للإنتاج
```bash
npm run build
php artisan optimize
```
ارفع مجلد `public/build` مع ملفات Laravel إلى الاستضافة، أو استخدم الحاوية المعرّفة في `Dockerfile`/`render.yaml` إن لزم.

## بيئة Push Notifications (اختياري)
لتمكين إشعارات Beams في الواجهة، أضف إلى `.env`:
```
PUSHER_BEAMS_INSTANCE_ID=xxxxxxxx
```
واتبع إعدادات Pusher لربط التطبيقات بالمتصفح.

## هيكل سريع
- `resources/js` الواجهة React، مع صفحات حسب الدور وحالة الزائر.
- `app/Models` و`database/migrations` لإدارة الطاولات، القوائم، الطلبات، الموظفين والتقييمات.
- `database/seeders` لإنشاء الحسابات والبيانات التجريبية.

جاهز للرفع على GitHub مباشرةً.
