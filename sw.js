/* ==========================================================
   FOOD COURT – Zamalek Promenade Service Worker
   Ready for real Web Push notifications (FCM / Supabase / VAPID)
   and local registration.showNotification() previews.
   ========================================================== */
self.addEventListener("install", function () {
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(self.clients.claim());
});

// Future real Web Push event (fires even when site is closed!)
self.addEventListener("push", function (event) {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch (e) {
    payload = { title: "FOOD COURT", body: event.data ? event.data.text() : "" };
  }

  const title = payload.title || "عرض جديد من FOOD COURT";
  const options = {
    body: payload.body || "",
    icon: payload.icon || "./food_court_logo.jpg",
    badge: payload.badge || "./food_court_logo.jpg",
    image: payload.image || undefined,
    dir: "rtl",
    lang: "ar",
    data: {
      url: payload.url || (payload.brandId ? "./#" + payload.brandId : "./")
    }
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

// Open the restaurant menu when the customer taps the phone notification
self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || "./";

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (clientList) {
      for (let i = 0; i < clientList.length; i++) {
        const client = clientList[i];
        if ("focus" in client) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
