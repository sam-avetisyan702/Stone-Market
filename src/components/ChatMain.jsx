import React, { useState, useEffect, useRef, useMemo } from "react";
import { auth, db, rtdb } from "../firebaseConfig";
import { signOut, onAuthStateChanged } from "firebase/auth";
import {
  collection,
  query,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  doc,
  setDoc,
} from "firebase/firestore";
import {
  ref,
  onValue,
  set,
  push,
  remove,
  onDisconnect,
  serverTimestamp as rtdbServerTimestamp,
} from "firebase/database";

const getConversationId = (uid1, uid2) => [uid1, uid2].sort().join("_");

const Avatar = ({
  src,
  name,
  size = "w-10 h-10",
  status = null,
  onClick,
  hasStory,
}) => (
  <div className="relative shrink-0 cursor-pointer" onClick={onClick}>
    <div
      className={`${size} rounded-full overflow-hidden border-2 ${hasStory ? "border-[#7eff38] p-0.5" : "border-white/10"} bg-[#1c2128] flex items-center justify-center`}
    >
      <div className="w-full h-full rounded-full overflow-hidden bg-[#2d333b]">
        {src ? (
          <img src={src} alt="" className="w-full h-full object-cover" />
        ) : (
          <span className="text-white font-bold text-xs uppercase">
            {name?.[0] || "?"}
          </span>
        )}
      </div>
    </div>
    {status === "online" && (
      <div className="absolute bottom-0 right-0 w-3 h-3 bg-[#7eff38] border-2 border-[#0d1117] rounded-full shadow-[0_0_5px_#7eff38]"></div>
    )}
  </div>
);

export default function ChatMain() {
  const [user, setUser] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [onlineStatus, setOnlineStatus] = useState({});
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [stories, setStories] = useState([]);
  const [activeStory, setActiveStory] = useState(null);
  const [deletedUserIds, setDeletedUserIds] = useState(() => {
    return JSON.parse(localStorage.getItem("deleted_users") || "[]");
  });

  const scrollRef = useRef(null);

  useEffect(() => {
    const storiesRef = ref(rtdb, "stories");
    return onValue(storiesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const now = Date.now();
        const storiesList = Object.entries(data)
          .map(([id, val]) => ({ id, ...val }))
          .filter((s) => now - s.timestamp < 86400000)
          .sort((a, b) => b.timestamp - a.timestamp);
        setStories(storiesList);
      } else {
        setStories([]);
      }
    });
  }, []);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file || !user) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const storiesRef = ref(rtdb, "stories");
      const newStoryRef = push(storiesRef);
      set(newStoryRef, {
        userId: user.uid,
        user: user.displayName,
        avatar: user.photoURL,
        image: reader.result,
        timestamp: Date.now(),
      });
    };
    reader.readAsDataURL(file);
  };

  const deleteStory = (e, storyId) => {
    e.stopPropagation();
    const storyRef = ref(rtdb, `stories/${storyId}`);
    remove(storyRef);
    if (activeStory?.id === storyId) setActiveStory(null);
  };

  const hideUser = (uid) => {
    const updated = [...deletedUserIds, uid];
    setDeletedUserIds(updated);
    localStorage.setItem("deleted_users", JSON.stringify(updated));
    if (selectedUser?.uid === uid) setSelectedUser(null);
  };

  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setLoading(false);
      if (u) {
        await setDoc(
          doc(db, "users", u.uid),
          {
            uid: u.uid,
            displayName: u.displayName,
            photoURL: u.photoURL,
            lastActive: serverTimestamp(),
          },
          { merge: true },
        );
      }
    });
  }, []);

  useEffect(() => {
    if (!user) return;
    const unsubUsers = onSnapshot(collection(db, "users"), (snapshot) => {
      const usersList = snapshot.docs
        .map((d) => d.data())
        .filter((u) => u.uid !== user.uid && !deletedUserIds.includes(u.uid));
      setAllUsers(usersList);
    });

    const statusRef = ref(rtdb, "status");
    const unsubStatus = onValue(statusRef, (snap) => {
      setOnlineStatus(snap.val() || {});
    });

    const userStatusRef = ref(rtdb, `status/${user.uid}`);
    set(userStatusRef, { state: "online", lastChanged: rtdbServerTimestamp() });
    onDisconnect(userStatusRef).set({
      state: "offline",
      lastChanged: rtdbServerTimestamp(),
    });

    return () => {
      unsubUsers();
      unsubStatus();
    };
  }, [user, deletedUserIds]);

  useEffect(() => {
    if (!user || !selectedUser) return;
    const convId = getConversationId(user.uid, selectedUser.uid);
    const q = query(
      collection(db, "conversations", convId, "messages"),
      orderBy("createdAt"),
      limit(50),
    );
    return onSnapshot(q, (snap) => {
      setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setTimeout(
        () => scrollRef.current?.scrollIntoView({ behavior: "smooth" }),
        100,
      );
    });
  }, [user, selectedUser]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser) return;
    const convId = getConversationId(user.uid, selectedUser.uid);
    const text = newMessage;
    setNewMessage("");
    await addDoc(collection(db, "conversations", convId, "messages"), {
      text,
      uid: user.uid,
      createdAt: serverTimestamp(),
    });
  };

  const filteredUsers = useMemo(() => {
    return allUsers.filter((u) =>
      u.displayName?.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [allUsers, searchQuery]);

  if (loading)
    return (
      <div className="h-screen bg-[#0d1117] flex items-center justify-center text-[#7eff38] font-black uppercase tracking-widest">
        Initialising...
      </div>
    );

  return (
    <div className="h-screen w-full flex bg-[#0d1117] md:p-4 overflow-hidden font-sans text-white">
      {activeStory && (
        <div
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center backdrop-blur-md"
          onClick={() => setActiveStory(null)}
        >
          <div
            className="relative w-full h-full md:max-w-md md:h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute top-0 w-full h-1.5 flex gap-1 p-2 z-30">
              <div className="flex-1 h-full bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#7eff38]"
                  style={{ animation: "storyProgress 5s linear forwards" }}
                  onAnimationEnd={() => setActiveStory(null)}
                ></div>
              </div>
            </div>

            <div className="absolute top-8 left-4 right-4 flex justify-between items-center z-30">
              <div className="flex items-center gap-3">
                <Avatar
                  src={activeStory.avatar}
                  name={activeStory.user}
                  size="w-9 h-9"
                />
                <span className="font-bold text-sm text-white drop-shadow-md">
                  {activeStory.user}
                </span>
              </div>
              <div className="flex items-center gap-3">
                {activeStory.userId === user?.uid && (
                  <button
                    onClick={(e) => deleteStory(e, activeStory.id)}
                    className="text-white/50 hover:text-red-500 transition-colors"
                  >
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  </button>
                )}
                <button
                  onClick={() => setActiveStory(null)}
                  className="text-white/70 hover:text-white text-3xl"
                >
                  &times;
                </button>
              </div>
            </div>

            <img
              src={activeStory.image}
              className="flex-1 w-full h-full object-cover md:rounded-2xl"
              alt="story"
            />
          </div>
        </div>
      )}

      <div className="flex w-full h-full bg-[#161b22]/60 md:rounded-[30px] border border-white/5 overflow-hidden backdrop-blur-xl">
        <div
          className={`${!selectedUser || isSidebarOpen ? "flex" : "hidden"} md:flex w-full md:w-[350px] flex-col border-r border-white/5 bg-[#0d1117]/40`}
        >
          <div className="p-6 border-b border-white/5">
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-xl font-black italic tracking-tighter uppercase text-[#7eff38]">
                StoneChat
              </h1>
              <button
                onClick={() => signOut(auth)}
                className="text-[10px] font-black opacity-30 hover:opacity-100 uppercase tracking-widest transition-opacity"
              >
                Signout
              </button>
            </div>

            <div className="flex gap-4 overflow-x-auto pb-2 custom-scrollbar">
              <label className="shrink-0 cursor-pointer group text-center">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileUpload}
                />
                <div className="w-14 h-14 rounded-full border-2 border-dashed border-white/20 flex items-center justify-center text-[#7eff38] group-hover:border-[#7eff38] transition-all">
                  +
                </div>
                <p className="text-[9px] mt-1 opacity-40 font-black uppercase">
                  Add
                </p>
              </label>
              {stories.map((s) => (
                <div
                  key={s.id}
                  className="shrink-0 text-center relative group"
                  onClick={() => setActiveStory(s)}
                >
                  <Avatar
                    src={s.image}
                    name={s.user}
                    size="w-14 h-14"
                    hasStory={true}
                  />
                  <p className="text-[9px] mt-1 opacity-40 font-black uppercase truncate w-14">
                    {s.user.split(" ")[0]}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search connections..."
              className="w-full bg-white/5 border border-white/5 rounded-xl py-3 px-4 text-xs outline-none focus:border-[#7eff38]/30 transition-all"
            />
          </div>

          <div className="flex-1 overflow-y-auto px-3 space-y-2 custom-scrollbar">
            {filteredUsers.map((u) => (
              <div key={u.uid} className="flex items-center gap-2">
                <div
                  onClick={() => {
                    setSelectedUser(u);
                    setIsSidebarOpen(false);
                  }}
                  className={`flex-1 p-3 rounded-2xl flex items-center gap-4 cursor-pointer transition-all ${selectedUser?.uid === u.uid ? "bg-[#7eff38] text-black" : "hover:bg-white/5"}`}
                >
                  <Avatar
                    src={u.photoURL}
                    name={u.displayName}
                    status={
                      onlineStatus[u.uid]?.state === "online" ? "online" : null
                    }
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-sm truncate uppercase tracking-tight">
                      {u.displayName}
                    </p>
                    <p
                      className={`text-[10px] font-black ${selectedUser?.uid === u.uid ? "opacity-60" : "text-[#7eff38]"}`}
                    >
                      {onlineStatus[u.uid]?.state === "online"
                        ? "ACTIVE"
                        : "OFFLINE"}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => hideUser(u.uid)}
                  className="p-3 text-white/10 hover:text-red-500 transition-colors"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2.5"
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>

        <div
          className={`${selectedUser && !isSidebarOpen ? "flex" : "hidden"} md:flex flex-1 flex-col bg-[#0d1117]/20`}
        >
          {selectedUser ? (
            <>
              <div className="p-4 md:p-6 border-b border-white/5 flex items-center gap-4 bg-[#161b22]/40 backdrop-blur-md">
                <button
                  onClick={() => setIsSidebarOpen(true)}
                  className="md:hidden text-[#7eff38] font-bold uppercase text-xs"
                >
                  Back
                </button>
                <Avatar
                  src={selectedUser.photoURL}
                  name={selectedUser.displayName}
                  size="w-10 h-10"
                />
                <div>
                  <h2 className="font-black text-sm uppercase tracking-widest">
                    {selectedUser.displayName}
                  </h2>
                  <span className="text-[#7eff38] text-[9px] font-black uppercase tracking-tighter">
                    Secure Connection
                  </span>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-4 custom-scrollbar">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.uid === user.uid ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[80%] px-4 py-2 rounded-2xl text-sm font-medium ${msg.uid === user.uid ? "bg-[#7eff38] text-black rounded-tr-none shadow-lg shadow-[#7eff38]/10" : "bg-[#21262d] text-white border border-white/5 rounded-tl-none shadow-xl shadow-black/20"}`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}
                <div ref={scrollRef} />
              </div>

              <form onSubmit={sendMessage} className="p-4 md:p-6 flex gap-3">
                <input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#7eff38]/40 transition-all text-white font-medium"
                  placeholder="Message stream..."
                />
                <button className="bg-[#7eff38] text-black px-6 rounded-xl font-black text-xs tracking-widest uppercase transition-transform active:scale-95 shadow-lg shadow-[#7eff38]/20">
                  Send
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center opacity-5 select-none">
              <h2 className="text-7xl font-black italic tracking-tighter text-white">
                STONE
              </h2>
              <p className="text-xl font-black tracking-[1.5em] text-white -mt-4 ml-4 uppercase">
                Network
              </p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes storyProgress { from { width: 0%; } to { width: 100%; } }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; height: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(126,255,56,0.1); border-radius: 10px; }
      `}</style>
    </div>
  );
}
