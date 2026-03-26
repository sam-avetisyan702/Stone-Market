const functions = require("firebase-functions");
const admin = require("firebase-admin");

admin.initializeApp();

exports.sendChatNotification = functions.firestore
  .document("conversations/{conversationId}/messages/{messageId}")
  .onCreate(async (snap, context) => {
    try {
      const message = snap.data();
      const conversationId = context.params.conversationId;

      const conversationDoc = await admin
        .firestore()
        .collection("conversations")
        .doc(conversationId)
        .get();

      if (!conversationDoc.exists) return null;

      const members = conversationDoc.data().members;
      const recipientUid = members.find((uid) => uid !== message.uid);

      if (!recipientUid) return null;

      const recipientDoc = await admin
        .firestore()
        .collection("users")
        .doc(recipientUid)
        .get();

      const fcmToken = recipientDoc.data()?.fcmToken;

      if (!fcmToken) return null;

      const payload = {
        notification: {
          title: message.displayName || "Նոր հաղորդագրություն",
          body: message.text.length > 100 
            ? message.text.substring(0, 100) + "..." 
            : message.text,
        },
        data: {
          conversationId: conversationId,
          senderUid: message.uid,
          type: "chat_message",
        },
        token: fcmToken,
      };

      return admin.messaging().send(payload);
    } catch (error) {
      console.error("Error sending notification:", error);
      return null;
    }
  });