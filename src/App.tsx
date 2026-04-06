import { FC, useState, useEffect, useRef } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { auth, db } from "./firebaseConfig";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { collection, query, where, onSnapshot, DocumentChange } from "firebase/firestore";

import Home from "./pages/Home";
import Shop from "./pages/Shop";
import Design from "./pages/Design";
import AboutUs from "./pages/AboutUs";
import Contact from "./pages/Contact";
import Chat from "./pages/Chat";
import Favorites from "./pages/Favorites";
import WhishList from "./pages/WhishList";
import ProductDetails from "./pages/PrdDetails";

import GlobalHeader from "./components/GlobalHeader";
import GlobalFooter from "./components/GlobalFooter";

interface AppNotification {
  sender: string;
  text: string;
  photoURL: string | null;
}

const App: FC = () => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [appNotification, setAppNotification] = useState<AppNotification | null>(null);
  
  const audioRef = useRef<HTMLAudioElement>(
    new Audio("https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3")
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "conversations"),
      where("members", "array-contains", user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      snapshot.docChanges().forEach((change: DocumentChange) => {
        if (change.type === "modified") {
          const data = change.doc.data();

          if (data.lastSenderId !== user.uid) {
            if (window.location.pathname !== "/chat") {
              showGlobalNotification(
                data.lastSenderName,
                data.lastMessage,
                data.lastSenderPhotoURL
              );
            }
          }
        }
      });
    });

    return () => unsubscribe();
  }, [user]);

  const showGlobalNotification = (sender: string, text: string, photoURL: string | null) => {
    audioRef.current.play().catch(() => {});
    setAppNotification({ sender, text, photoURL });
    setTimeout(() => setAppNotification(null), 5000);
  };

  return (
    <BrowserRouter>
      <div className="relative font-sans antialiased">
        {appNotification && (
          <div
            className="fixed top-6 right-6 z-[10000] animate-slide-in cursor-pointer"
            onClick={() => (window.location.href = "/chat")}
          >
            <div className="bg-[#121212] border border-[#2a2a2a] p-3 rounded-2xl shadow-[0_16px_40px_rgba(0,0,0,0.6)] flex items-center gap-3 w-[360px] backdrop-blur-xl bg-opacity-95">
              {appNotification.photoURL ? (
                <img
                  src={appNotification.photoURL}
                  alt={appNotification.sender}
                  className="w-14 h-14 rounded-xl object-cover shrink-0"
                />
              ) : (
                <div className="w-14 h-14 bg-white/5 rounded-xl flex items-center justify-center font-bold text-white shrink-0">
                  {appNotification.sender?.[0] || "?"}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-white font-black text-sm truncate tracking-tight mb-0.5">
                  {appNotification.sender}
                </p>
                <p className="text-white/60 text-sm truncate leading-relaxed">
                  {appNotification.text}
                </p>
                <p className="text-[#a8e6cf] text-[10px] font-medium tracking-wide uppercase mt-1">
                  Chat Notification
                </p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setAppNotification(null);
                }}
                className="text-white/30 hover:text-white ml-2 p-2 hover:bg-white/10 rounded-full transition-colors"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        <GlobalHeader />
        
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/design" element={<Design />} />
          <Route path="/about-us" element={<AboutUs />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/wishlist" element={<WhishList />} />
        </Routes>

        <GlobalFooter />
      </div>

      <style
        dangerouslySetInnerHTML={{
          __html: `
        @keyframes slide-in {
          0% { transform: translateY(20px) scale(0.9); opacity: 0; }
          100% { transform: translateY(0) scale(1); opacity: 1; }
        }
        .animate-slide-in { animation: slide-in 0.3s cubic-bezier(0.34, 1.56, 0.64, 1); }
      `,
        }}
      />
    </BrowserRouter>
  );
};

export default App;