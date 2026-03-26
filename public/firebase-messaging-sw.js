importScripts("https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyBRPT62qqcTMGRJBP3kSrxZRV-G14-5rHc",
  authDomain: "stonemarket-eaadf.firebaseapp.com",
  projectId: "stonemarket-eaadf",
  messagingSenderId: "1066960505247",
  appId: "1:1066960505247:web:2f036720f7725964894ad7"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log("🔔 Background notification received:", payload);
  
  const notificationTitle = payload.notification?.title || "Նոր հաղորդագրություն";
  const notificationOptions = {
    body: payload.notification?.body || "",
    icon: "/sm-logo.png",
    badge: "/sm-logo.png",
    tag: "chat-message",
    requireInteraction: false,
    data: payload.data
  };

  return self.registration.showNotification(notificationTitle, notificationOptions);
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (var i = 0; i < windowClients.length; i++) {
        var client = windowClients[i];
        if (client.url.includes('/chat') && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow('/chat');
      }
    })
  );
});