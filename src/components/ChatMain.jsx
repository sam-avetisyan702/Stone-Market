// import React, { useState, useEffect, useRef, useMemo } from "react";
// import { auth, db, googleProvider, rtdb } from "../firebaseConfig";
// import { signInWithPopup, signOut, onAuthStateChanged } from "firebase/auth";
// import {
//   collection, addDoc, query, orderBy, limit, onSnapshot, serverTimestamp, doc, setDoc, where, deleteDoc
// } from "firebase/firestore";
// import {
//   ref, onValue, set, onDisconnect, serverTimestamp as rtdbServerTimestamp,
// } from "firebase/database";

// const getConversationId = (uid1, uid2) => [uid1, uid2].sort().join("_");

// const Avatar = ({ src, name, size = "w-9 h-9", status = null }) => (
//   <div className="relative shrink-0 group">
//     <div className={`${size} rounded-xl overflow-hidden border border-white/10 bg-[#1c2128] flex items-center justify-center shadow-lg transition-all duration-300 group-hover:ring-1 group-hover:ring-[#7eff38]/40`}>
//       {src ? (
//         <img src={src} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
//       ) : (
//         <span className="text-white font-bold text-xs uppercase">{name?.[0] || "?"}</span>
//       )}
//     </div>
//     {status === "online" && (
//       <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-[#7eff38] border-2 border-[#0d1117] rounded-full shadow-[0_0_5px_#7eff38]">
//         <span className="absolute inset-0 rounded-full bg-[#7eff38] animate-ping opacity-40"></span>
//       </div>
//     )}
//   </div>
// );

// export default function ChatMain() {
//   const [user, setUser] = useState(null);
//   const [onlineUsers, setOnlineUsers] = useState([]);
//   const [selectedUser, setSelectedUser] = useState(null);
//   const [messages, setMessages] = useState([]);
//   const [newMessage, setNewMessage] = useState("");
//   const [loading, setLoading] = useState(true);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [isSidebarOpen, setIsSidebarOpen] = useState(true);
//   const [appNotification, setAppNotification] = useState(null);
//   const [activeFilter, setActiveFilter] = useState("all");
  
//   const scrollRef = useRef(null);
//   const chatContainerRef = useRef(null);
//   const audioRef = useRef(new Audio("https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3"));

//   useEffect(() => {
//     const unsub = onAuthStateChanged(auth, async (u) => {
//       setUser(u);
//       setLoading(false);
//       if (u) {
//         await setDoc(doc(db, "users", u.uid), {
//           uid: u.uid, displayName: u.displayName, photoURL: u.photoURL, lastActive: serverTimestamp(),
//         }, { merge: true });
//       }
//     });
//     return () => unsub();
//   }, []);

//   useEffect(() => {
//     if (!user) return;
//     const q = query(collection(db, "conversations"), where("members", "array-contains", user.uid));
//     return onSnapshot(q, (snapshot) => {
//       snapshot.docChanges().forEach((change) => {
//         if (change.type === "modified") {
//           const data = change.doc.data();
//           if (data.lastSenderId !== user.uid && (!selectedUser || getConversationId(user.uid, selectedUser.uid) !== change.doc.id)) {
//             showInAppNotification(data.lastSenderName, data.lastMessage, data.lastSenderPhoto);
//           }
//         }
//       });
//     });
//   }, [user, selectedUser]);

//   const showInAppNotification = (sender, text, photo) => {
//     audioRef.current.play().catch(() => {});
//     setAppNotification({ sender, text, photo });
//     setTimeout(() => setAppNotification(null), 5000);
//   };

//   useEffect(() => {
//     if (!user) return;
//     const statusRef = ref(rtdb, `status/${user.uid}`);
//     onValue(ref(rtdb, ".info/connected"), (snap) => {
//       if (!snap.val()) return;
//       onDisconnect(statusRef).set({ state: "offline", lastChanged: rtdbServerTimestamp() });
//       set(statusRef, { state: "online", displayName: user.displayName, photoURL: user.photoURL, lastChanged: rtdbServerTimestamp() });
//     });
//   }, [user]);

//   useEffect(() => {
//     if (!user) return;
//     return onValue(ref(rtdb, "status"), (snap) => {
//       const data = snap.val() || {};
//       setOnlineUsers(Object.entries(data)
//         .filter(([uid, u]) => u.state === "online" && uid !== user.uid)
//         .map(([uid, u]) => ({ uid, ...u })));
//     });
//   }, [user]);

//   useEffect(() => {
//     if (!user || !selectedUser) { setMessages([]); return; }
//     const convId = getConversationId(user.uid, selectedUser.uid);
//     const q = query(collection(db, "conversations", convId, "messages"), orderBy("createdAt"), limit(50));
//     return onSnapshot(q, (snap) => {
//       const newMessages = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      
//       const container = chatContainerRef.current;
//       const isAtBottom = container && (container.scrollHeight - container.scrollTop <= container.clientHeight + 100);

//       setMessages(newMessages);

//       if (isAtBottom || newMessages[newMessages.length - 1]?.uid === user.uid) {
//         setTimeout(() => {
//           scrollRef.current?.scrollIntoView({ behavior: "smooth" });
//         }, 100);
//       }
//     });
//   }, [user, selectedUser]);

//   const sendMessage = async (e) => {
//     e.preventDefault();
//     if (!newMessage.trim() || !selectedUser) return;
//     const convId = getConversationId(user.uid, selectedUser.uid);
//     const text = newMessage;
//     setNewMessage("");
//     try {
//       await addDoc(collection(db, "conversations", convId, "messages"), {
//         text, uid: user.uid, displayName: user.displayName, createdAt: serverTimestamp(),
//       });
//       await setDoc(doc(db, "conversations", convId), {
//         members: [user.uid, selectedUser.uid],
//         lastMessage: text,
//         lastMessageAt: serverTimestamp(),
//         lastSenderId: user.uid,
//         lastSenderName: user.displayName,
//         lastSenderPhoto: user.photoURL
//       }, { merge: true });
//     } catch (err) { console.error(err); }
//   };

//   const deleteMessage = async (msgId) => {
//     if (!selectedUser || !user) return;
//     const convId = getConversationId(user.uid, selectedUser.uid);
//     try {
//       await deleteDoc(doc(db, "conversations", convId, "messages", msgId));
//     } catch (err) { console.error(err); }
//   };

//   const filteredUsers = useMemo(() => {
//     return onlineUsers
//       .filter(u => u.displayName?.toLowerCase().includes(searchQuery.toLowerCase()))
//       .filter(u => activeFilter === "all" ? true : u.state === activeFilter);
//   }, [onlineUsers, searchQuery, activeFilter]);

//   if (loading) return (
//     <div className="h-screen bg-[#0d1117] flex items-center justify-center">
//       <div className="w-8 h-8 border-2 border-[#7eff38]/10 border-t-[#7eff38] rounded-full animate-spin"></div>
//     </div>
//   );

//   if (!user) return (
//     <div className="h-screen flex items-center justify-center bg-[#0d1117] font-sans">
//       <div className="relative z-10 w-full max-w-sm p-10 bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[40px] shadow-2xl flex flex-col items-center">
//         <h1 className="text-4xl font-black text-white mb-2 tracking-tighter uppercase italic">Stone<span className="text-[#7eff38]">Chat</span></h1>
//         <button onClick={() => signInWithPopup(auth, googleProvider)} className="w-full py-4 bg-[#7eff38] rounded-xl font-bold text-black transition-all duration-300 hover:scale-[1.02] active:scale-95">
//           Authorize Neural Link
//         </button>
//       </div>
//     </div>
//   );

//   return (
//     <div className="h-screen w-full flex bg-[#0d1117] p-0 sm:p-4 lg:p-6 relative overflow-hidden font-sans">
//       <div className="w-full max-w-[1300px] mx-auto h-full flex bg-[#161b22]/60 sm:rounded-[35px] border border-white/5 overflow-hidden backdrop-blur-xl shadow-2xl relative">
//         <div className={`${isSidebarOpen ? "flex w-full md:w-[320px]" : "hidden md:flex md:w-[320px]"} flex-col border-r border-white/5 bg-[#0d1117]/40 z-10`}>
//           <div className="p-6 flex justify-between items-center bg-[#161b22]/40 border-b border-white/5">
//             <h1 className="text-white font-black text-lg uppercase italic tracking-tighter">Stone<span className="text-[#7eff38]">Chat</span></h1>
//             <button onClick={() => signOut(auth)} className="p-2 text-white/20 hover:text-red-500 transition-colors">
//               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 16l4-4m0 0l-4-4m4 4H7" /></svg>
//             </button>
//           </div>
//           <div className="px-5 pt-6 mb-4">
//             <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search node..." className="w-full bg-white/5 border border-white/5 rounded-xl py-3 px-4 text-white text-xs outline-none focus:border-[#7eff38]/30 transition-all" />
//           </div>
//           <div className="flex-1 overflow-y-auto px-4 space-y-1.5 custom-scrollbar">
//             {filteredUsers.map(u => (
//               <button key={u.uid} onClick={() => { setSelectedUser(u); setIsSidebarOpen(false); }} className={`group w-full p-3.5 rounded-2xl flex items-center gap-4 transition-all ${selectedUser?.uid === u.uid ? "bg-[#7eff38] shadow-lg shadow-[#7eff38]/10" : "hover:bg-white/5"}`}>
//                 <Avatar src={u.photoURL} name={u.displayName} status="online" size="w-10 h-10" />
//                 <div className="text-left flex-1 min-w-0">
//                   <p className={`font-bold text-sm truncate ${selectedUser?.uid === u.uid ? "text-black" : "text-white"}`}>{u.displayName}</p>
//                 </div>
//               </button>
//             ))}
//           </div>
//           <div className="p-5 mt-auto border-t border-white/5">
//             <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-white/5 border border-white/5">
//               <Avatar src={user.photoURL} name={user.displayName} status="online" size="w-8 h-8" />
//               <div className="flex-1 min-w-0">
//                 <p className="text-white text-xs font-bold truncate tracking-tight">{user.displayName}</p>
//                 <span className="text-[#7eff38] text-[8px] uppercase font-black tracking-widest animate-pulse">Root Node</span>
//               </div>
//             </div>
//           </div>
//         </div>

//         <div className={`flex-1 flex flex-col ${!selectedUser && "hidden md:flex"} bg-[#0d1117]/20 relative z-10`}>
//           {selectedUser ? (
//             <>
//               <div className="p-5 md:p-6 border-b border-white/5 flex items-center justify-between bg-[#161b22]/40 backdrop-blur-xl sticky top-0 z-20">
//                 <div className="flex items-center gap-4">
//                   <button onClick={() => setIsSidebarOpen(true)} className="md:hidden text-white bg-white/5 p-2.5 rounded-xl hover:bg-white/10 transition-all">←</button>
//                   <Avatar src={selectedUser.photoURL} name={selectedUser.displayName} size="w-10 h-10" status="online" />
//                   <div>
//                     <h2 className="text-white font-bold text-base tracking-tight leading-none">{selectedUser.displayName}</h2>
//                     <span className="text-[#7eff38] text-[9px] font-black uppercase tracking-widest opacity-80 mt-1 block">Session Secure</span>
//                   </div>
//                 </div>
//               </div>

//               <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-6 space-y-5 custom-scrollbar bg-black/5">
//                 {messages.map((msg) => {
//                   const isMe = msg.uid === user.uid;
//                   return (
//                     <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"} group/msg`}>
//                       <div className={`max-w-[75%] flex flex-col ${isMe ? "items-end" : "items-start"}`}>
//                         <div className="flex items-center gap-2">
//                           {isMe && (
//                             <button onClick={() => deleteMessage(msg.id)} className="opacity-0 group-hover/msg:opacity-100 p-1.5 text-white/20 hover:text-red-500 transition-all bg-white/5 rounded-lg">
//                               <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
//                             </button>
//                           )}
//                           <div className={`px-5 py-3 rounded-2xl shadow-xl text-[13px] font-semibold ${isMe ? "bg-[#7eff38] text-black rounded-tr-none" : "bg-[#21262d] text-white border border-white/5 rounded-tl-none shadow-black/30"}`}>
//                             {msg.text}
//                           </div>
//                           {!isMe && (
//                             <button onClick={() => deleteMessage(msg.id)} className="opacity-0 group-hover/msg:opacity-100 p-1.5 text-white/20 hover:text-red-500 transition-all bg-white/5 rounded-lg">
//                               <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
//                             </button>
//                           )}
//                         </div>
//                         <p className="text-[8px] font-black uppercase mt-1.5 opacity-20">{msg.createdAt?.toDate ? new Date(msg.createdAt.toDate()).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '...'}</p>
//                       </div>
//                     </div>
//                   );
//                 })}
//                 <div ref={scrollRef} />
//               </div>

//               <div className="p-6">
//                 <form onSubmit={sendMessage} className="max-w-4xl mx-auto flex gap-3.5 items-center">
//                   <div className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-5 py-2.5 focus-within:border-[#7eff38]/40 transition-all flex items-center">
//                     <input type="text" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} className="flex-1 bg-transparent py-2 text-white text-xs font-bold outline-none" placeholder="Inject data stream..." />
//                   </div>
//                   <button className="w-12 h-12 bg-[#7eff38] text-black rounded-xl font-black flex items-center justify-center hover:scale-105 active:scale-95 transition-all">
//                     <svg className="w-5 h-5 transform rotate-90" fill="currentColor" viewBox="0 0 20 20"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" /></svg>
//                   </button>
//                 </form>
//               </div>
//             </>
//           ) : (
//             <div className="flex-1 flex flex-col items-center justify-center text-center p-12 opacity-30">
//               <h2 className="text-white text-3xl font-black uppercase tracking-tighter italic mb-4">Quantum Gateway</h2>
//             </div>
//           )}
//         </div>
//       </div>

//       <style>{`
//         .custom-scrollbar::-webkit-scrollbar { width: 3px; }
//         .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(126,255,56,0.05); border-radius: 10px; }
//       `}</style>
//     </div>
//   );
// }

import React, { useState, useEffect, useRef, useMemo } from "react";
import { auth, db, googleProvider, rtdb } from "../firebaseConfig";
import { signInWithPopup, signOut, onAuthStateChanged } from "firebase/auth";
import {
  collection, addDoc, query, orderBy, limit, onSnapshot, serverTimestamp, doc, setDoc, where, deleteDoc, getDoc, updateDoc
} from "firebase/firestore";
import {
  ref, onValue, set, onDisconnect, serverTimestamp as rtdbServerTimestamp,
} from "firebase/database";

const getConversationId = (uid1, uid2) => [uid1, uid2].sort().join("_");

const servers = {
  iceServers: [{ urls: ["stun:stun1.l.google.com:19302", "stun:stun2.l.google.com:19302"] }],
  iceCandidatePoolSize: 10,
};

const Avatar = ({ src, name, size = "w-9 h-9", status = null }) => (
  <div className="relative shrink-0 group">
    <div className={`${size} rounded-xl overflow-hidden border border-white/10 bg-[#1c2128] flex items-center justify-center shadow-lg transition-all duration-300 group-hover:ring-1 group-hover:ring-[#7eff38]/40`}>
      {src ? (
        <img src={src} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
      ) : (
        <span className="text-white font-bold text-xs uppercase">{name?.[0] || "?"}</span>
      )}
    </div>
    {status === "online" && (
      <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-[#7eff38] border-2 border-[#0d1117] rounded-full shadow-[0_0_5px_#7eff38]">
        <span className="absolute inset-0 rounded-full bg-[#7eff38] animate-ping opacity-40"></span>
      </div>
    )}
  </div>
);

export default function ChatMain() {
  const [user, setUser] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [appNotification, setAppNotification] = useState(null);
  const [callSession, setCallSession] = useState(null);
  
  const scrollRef = useRef(null);
  const chatContainerRef = useRef(null);
  const audioRef = useRef(new Audio("https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3"));

  const pc = useRef(null);
  const localStream = useRef(null);
  const remoteAudioRef = useRef(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setLoading(false);
      if (u) {
        await setDoc(doc(db, "users", u.uid), {
          uid: u.uid, displayName: u.displayName, photoURL: u.photoURL, lastActive: serverTimestamp(),
        }, { merge: true });
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "calls"), where("receiverId", "==", user.uid), where("status", "==", "ringing"));
    return onSnapshot(q, (snap) => {
      if (!snap.empty) {
        setCallSession({ id: snap.docs[0].id, ...snap.docs[0].data(), isOutgoing: false });
      } else {
        setCallSession(null);
      }
    });
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "conversations"), where("members", "array-contains", user.uid));
    return onSnapshot(q, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === "modified") {
          const data = change.doc.data();
          if (data.lastSenderId !== user.uid && (!selectedUser || getConversationId(user.uid, selectedUser.uid) !== change.doc.id)) {
            showInAppNotification(data.lastSenderName, data.lastMessage, data.lastSenderPhoto);
          }
        }
      });
    });
  }, [user, selectedUser]);

  const showInAppNotification = (sender, text, photo) => {
    audioRef.current.play().catch(() => {});
    setAppNotification({ sender, text, photo });
    setTimeout(() => setAppNotification(null), 5000);
  };

  useEffect(() => {
    if (!user) return;
    const statusRef = ref(rtdb, `status/${user.uid}`);
    onValue(ref(rtdb, ".info/connected"), (snap) => {
      if (!snap.val()) return;
      onDisconnect(statusRef).set({ state: "offline", lastChanged: rtdbServerTimestamp() });
      set(statusRef, { state: "online", displayName: user.displayName, photoURL: user.photoURL, lastChanged: rtdbServerTimestamp() });
    });
  }, [user]);

  useEffect(() => {
    if (!user) return;
    return onValue(ref(rtdb, "status"), (snap) => {
      const data = snap.val() || {};
      setOnlineUsers(Object.entries(data)
        .filter(([uid, u]) => u.state === "online" && uid !== user.uid)
        .map(([uid, u]) => ({ uid, ...u })));
    });
  }, [user]);

  useEffect(() => {
    if (!user || !selectedUser) { setMessages([]); return; }
    const convId = getConversationId(user.uid, selectedUser.uid);
    const q = query(collection(db, "conversations", convId, "messages"), orderBy("createdAt"), limit(50));
    return onSnapshot(q, (snap) => {
      const newMessages = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      const container = chatContainerRef.current;
      const isAtBottom = container && (container.scrollHeight - container.scrollTop <= container.clientHeight + 100);
      setMessages(newMessages);
      if (isAtBottom || newMessages[newMessages.length - 1]?.uid === user.uid) {
        setTimeout(() => {
          scrollRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 100);
      }
    });
  }, [user, selectedUser]);

  const startMedia = async () => {
    pc.current = new RTCPeerConnection(servers);
    localStream.current = await navigator.mediaDevices.getUserMedia({ audio: true });
    localStream.current.getTracks().forEach(track => pc.current.addTrack(track, localStream.current));
    pc.current.ontrack = (e) => {
      if (remoteAudioRef.current) remoteAudioRef.current.srcObject = e.streams[0];
    };
  };

  const initiateCall = async () => {
    if (!selectedUser) return;
    await startMedia();
    const callDoc = doc(collection(db, "calls"));
    pc.current.onicecandidate = (e) => e.candidate && addDoc(collection(callDoc, "offerCandidates"), e.candidate.toJSON());
    const offer = await pc.current.createOffer();
    await pc.current.setLocalDescription(offer);
    await setDoc(callDoc, { offer, status: "ringing", callerId: user.uid, callerName: user.displayName, receiverId: selectedUser.uid });
    setCallSession({ id: callDoc.id, isOutgoing: true });
    onSnapshot(callDoc, (s) => {
      if (s.data()?.answer && !pc.current.currentRemoteDescription) pc.current.setRemoteDescription(new RTCSessionDescription(s.data().answer));
    });
    onSnapshot(collection(callDoc, "answerCandidates"), (s) => s.docChanges().forEach(c => c.type === "added" && pc.current.addIceCandidate(new RTCIceCandidate(c.doc.data()))));
  };

  const acceptCall = async () => {
    await startMedia();
    const callDoc = doc(db, "calls", callSession.id);
    pc.current.onicecandidate = (e) => e.candidate && addDoc(collection(callDoc, "answerCandidates"), e.candidate.toJSON());
    const d = (await getDoc(callDoc)).data();
    await pc.current.setRemoteDescription(new RTCSessionDescription(d.offer));
    const answer = await pc.current.createAnswer();
    await pc.current.setLocalDescription(answer);
    await updateDoc(callDoc, { answer, status: "connected" });
    onSnapshot(collection(callDoc, "offerCandidates"), (s) => s.docChanges().forEach(c => c.type === "added" && pc.current.addIceCandidate(new RTCIceCandidate(c.doc.data()))));
  };

  const endCall = async () => {
    if (callSession?.id) await deleteDoc(doc(db, "calls", callSession.id));
    localStream.current?.getTracks().forEach(t => t.stop());
    pc.current?.close();
    setCallSession(null);
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser) return;
    const convId = getConversationId(user.uid, selectedUser.uid);
    const text = newMessage;
    setNewMessage("");
    try {
      await addDoc(collection(db, "conversations", convId, "messages"), {
        text, uid: user.uid, displayName: user.displayName, createdAt: serverTimestamp(),
      });
      await setDoc(doc(db, "conversations", convId), {
        members: [user.uid, selectedUser.uid],
        lastMessage: text,
        lastMessageAt: serverTimestamp(),
        lastSenderId: user.uid,
        lastSenderName: user.displayName,
        lastSenderPhoto: user.photoURL
      }, { merge: true });
    } catch (err) { console.error(err); }
  };

  const deleteMessage = async (msgId) => {
    if (!selectedUser || !user) return;
    const convId = getConversationId(user.uid, selectedUser.uid);
    try {
      await deleteDoc(doc(db, "conversations", convId, "messages", msgId));
    } catch (err) { console.error(err); }
  };

  const filteredUsers = useMemo(() => {
    return onlineUsers.filter(u => u.displayName?.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [onlineUsers, searchQuery]);

  if (loading) return (
    <div className="h-screen bg-[#0d1117] flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-[#7eff38]/10 border-t-[#7eff38] rounded-full animate-spin"></div>
    </div>
  );

  if (!user) return (
    <div className="h-screen flex items-center justify-center bg-[#0d1117] font-sans">
      <div className="relative z-10 w-full max-w-sm p-10 bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[40px] shadow-2xl flex flex-col items-center">
        <h1 className="text-4xl font-black text-white mb-2 tracking-tighter uppercase italic">Stone<span className="text-[#7eff38]">Chat</span></h1>
        <button onClick={() => signInWithPopup(auth, googleProvider)} className="w-full py-4 bg-[#7eff38] rounded-xl font-bold text-black transition-all duration-300 hover:scale-[1.02] active:scale-95">
          Authorize Neural Link
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-screen w-full flex bg-[#0d1117] p-0 sm:p-4 lg:p-6 relative overflow-hidden font-sans">
      <audio ref={remoteAudioRef} autoPlay playsInline />
      
      {callSession && (
        <div className="fixed inset-0 bg-black/95 z-[100] flex flex-col items-center justify-center p-6 backdrop-blur-md">
          <div className="w-24 h-24 bg-[#7eff38]/10 rounded-full flex items-center justify-center mb-8">
            <div className="w-16 h-16 bg-[#7eff38] rounded-full animate-pulse flex items-center justify-center">
              <svg viewBox="0 0 24 24" width="30" height="30" fill="black"><path d="M20 15.5c-1.25 0-2.45-.2-3.57-.57-.35-.11-.74-.03-1.02.24l-2.2 2.2c-2.83-1.44-5.15-3.75-6.59-6.58l2.2-2.21c.28-.27.36-.66.25-1.01C8.7 6.45 8.5 5.25 8.5 4c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1 0 9.39 7.61 17 17 17 .55 0 1-.45 1-1v-3.5c0-.55-.45-1-1-1z"/></svg>
            </div>
          </div>
          <h2 className="text-2xl font-black mb-10 tracking-widest uppercase italic text-white">
            {callSession.isOutgoing ? "Connecting..." : "Incoming Link"}
          </h2>
          <div className="flex gap-6 w-full max-w-xs">
            {!callSession.isOutgoing && (
              <button onClick={acceptCall} className="flex-1 bg-[#7eff38] text-black h-16 rounded-[24px] font-black uppercase italic text-sm shadow-[0_0_30px_#7eff3855]">Link</button>
            )}
            <button onClick={endCall} className="flex-1 bg-white/5 border border-white/10 text-white h-16 rounded-[24px] font-black uppercase italic text-sm">Drop</button>
          </div>
        </div>
      )}

      <div className="w-full max-w-[1300px] mx-auto h-full flex bg-[#161b22]/60 sm:rounded-[35px] border border-white/5 overflow-hidden backdrop-blur-xl shadow-2xl relative">
        <div className={`${isSidebarOpen ? "flex w-full md:w-[320px]" : "hidden md:flex md:w-[320px]"} flex-col border-r border-white/5 bg-[#0d1117]/40 z-10`}>
          <div className="p-6 flex justify-between items-center bg-[#161b22]/40 border-b border-white/5">
            <h1 className="text-white font-black text-lg uppercase italic tracking-tighter">Stone<span className="text-[#7eff38]">Chat</span></h1>
            <button onClick={() => signOut(auth)} className="p-2 text-white/20 hover:text-red-500 transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 16l4-4m0 0l-4-4m4 4H7" /></svg>
            </button>
          </div>
          <div className="px-5 pt-6 mb-4">
            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search node..." className="w-full bg-white/5 border border-white/5 rounded-xl py-3 px-4 text-white text-xs outline-none focus:border-[#7eff38]/30 transition-all" />
          </div>
          <div className="flex-1 overflow-y-auto px-4 space-y-1.5 custom-scrollbar">
            {filteredUsers.map(u => (
              <button key={u.uid} onClick={() => { setSelectedUser(u); setIsSidebarOpen(false); }} className={`group w-full p-3.5 rounded-2xl flex items-center gap-4 transition-all ${selectedUser?.uid === u.uid ? "bg-[#7eff38] shadow-lg shadow-[#7eff38]/10" : "hover:bg-white/5"}`}>
                <Avatar src={u.photoURL} name={u.displayName} status="online" size="w-10 h-10" />
                <div className="text-left flex-1 min-w-0">
                  <p className={`font-bold text-sm truncate ${selectedUser?.uid === u.uid ? "text-black" : "text-white"}`}>{u.displayName}</p>
                </div>
              </button>
            ))}
          </div>
          <div className="p-5 mt-auto border-t border-white/5">
            <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-white/5 border border-white/5">
              <Avatar src={user.photoURL} name={user.displayName} status="online" size="w-8 h-8" />
              <div className="flex-1 min-w-0">
                <p className="text-white text-xs font-bold truncate tracking-tight">{user.displayName}</p>
                <span className="text-[#7eff38] text-[8px] uppercase font-black tracking-widest animate-pulse">Root Node</span>
              </div>
            </div>
          </div>
        </div>

        <div className={`flex-1 flex flex-col ${!selectedUser && "hidden md:flex"} bg-[#0d1117]/20 relative z-10`}>
          {selectedUser ? (
            <>
              <div className="p-5 md:p-6 border-b border-white/5 flex items-center justify-between bg-[#161b22]/40 backdrop-blur-xl sticky top-0 z-20">
                <div className="flex items-center gap-4">
                  <button onClick={() => setIsSidebarOpen(true)} className="md:hidden text-white bg-white/5 p-2.5 rounded-xl hover:bg-white/10 transition-all">←</button>
                  <Avatar src={selectedUser.photoURL} name={selectedUser.displayName} size="w-10 h-10" status="online" />
                  <div>
                    <h2 className="text-white font-bold text-base tracking-tight leading-none">{selectedUser.displayName}</h2>
                    <span className="text-[#7eff38] text-[9px] font-black uppercase tracking-widest opacity-80 mt-1 block">Session Secure</span>
                  </div>
                </div>
                <button onClick={initiateCall} className="w-10 h-10 bg-[#7eff38]/10 border border-[#7eff38]/20 text-[#7eff38] rounded-xl flex items-center justify-center hover:bg-[#7eff38] hover:text-black transition-all">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>
                </button>
              </div>

              <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-6 space-y-5 custom-scrollbar bg-black/5">
                {messages.map((msg) => {
                  const isMe = msg.uid === user.uid;
                  return (
                    <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"} group/msg`}>
                      <div className={`max-w-[75%] flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                        <div className="flex items-center gap-2">
                          {isMe && (
                            <button onClick={() => deleteMessage(msg.id)} className="opacity-0 group-hover/msg:opacity-100 p-1.5 text-white/20 hover:text-red-500 transition-all bg-white/5 rounded-lg">
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            </button>
                          )}
                          <div className={`px-5 py-3 rounded-2xl shadow-xl text-[13px] font-semibold ${isMe ? "bg-[#7eff38] text-black rounded-tr-none" : "bg-[#21262d] text-white border border-white/5 rounded-tl-none shadow-black/30"}`}>
                            {msg.text}
                          </div>
                          {!isMe && (
                            <button onClick={() => deleteMessage(msg.id)} className="opacity-0 group-hover/msg:opacity-100 p-1.5 text-white/20 hover:text-red-500 transition-all bg-white/5 rounded-lg">
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            </button>
                          )}
                        </div>
                        <p className="text-[8px] font-black uppercase mt-1.5 opacity-20">{msg.createdAt?.toDate ? new Date(msg.createdAt.toDate()).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '...'}</p>
                      </div>
                    </div>
                  );
                })}
                <div ref={scrollRef} />
              </div>

              <div className="p-6">
                <form onSubmit={sendMessage} className="max-w-4xl mx-auto flex gap-3.5 items-center">
                  <div className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-5 py-2.5 focus-within:border-[#7eff38]/40 transition-all flex items-center">
                    <input type="text" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} className="flex-1 bg-transparent py-2 text-white text-xs font-bold outline-none" placeholder="Inject data stream..." />
                  </div>
                  <button className="w-12 h-12 bg-[#7eff38] text-black rounded-xl font-black flex items-center justify-center hover:scale-105 active:scale-95 transition-all">
                    <svg className="w-5 h-5 transform rotate-90" fill="currentColor" viewBox="0 0 20 20"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" /></svg>
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-12 opacity-30">
              <h2 className="text-white text-3xl font-black uppercase tracking-tighter italic mb-4">Quantum Gateway</h2>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 3px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(126,255,56,0.05); border-radius: 10px; }
      `}</style>
    </div>
  );
}