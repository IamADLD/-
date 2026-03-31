<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>مطعم وكافيه لوتشي</title>
    <link rel="icon" type="image/x-icon" href="/favicon.ico">
    <script src="https://js.pusher.com/beams/2.1.0/push-notifications-cdn.js"></script>
    <script>
        document.addEventListener('DOMContentLoaded', function () {
            if (!window.PusherPushNotifications) return;
            if (Notification && Notification.permission === 'denied') return;
            const instanceId = "{{ env('PUSHER_BEAMS_INSTANCE_ID') }}";
            if (!instanceId) {
                console.warn('Beams instance ID not set');
                return;
            }
            try {
                const beamsClient = new PusherPushNotifications.Client({ instanceId });
                beamsClient
                    .start()
                    .then(() => beamsClient.addDeviceInterest('hello'))
                    .then(() => console.log('Successfully registered and subscribed!'))
                    .catch((err) => console.error('Beams registration error', err));
            } catch (e) {
                console.error('Beams init failed', e);
            }
        });
    </script>
    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/main.jsx'])
</head>
<body class="bg-black text-white antialiased">
    <div id="root"></div>
</body>
</html>
