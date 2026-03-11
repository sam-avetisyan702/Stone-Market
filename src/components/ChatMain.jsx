// import React, { useState, useEffect } from "react";
// import { auth, db, googleProvider } from "../firebaseConfig";
// import { signInWithPopup, signOut, onAuthStateChanged } from "firebase/auth";
// import {
//   collection,
//   addDoc,
//   query,
//   orderBy,
//   limit,
//   onSnapshot,
//   serverTimestamp,
// } from "firebase/firestore";

// export default function ChatMain() {
//   const [user, setUser] = useState(null);
//   const [messages, setMessages] = useState([]);
//   const [newMessage, setNewMessage] = useState("");

//   useEffect(() => {
//     const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
//       setUser(currentUser);
//     });
//     return () => unsubscribe();
//   }, []);
//   useEffect(() => {
//     if (!user) return;

//     const q = query(
//       collection(db, "messages"),
//       orderBy("createdAt"),
//       limit(50),
//     );

//     const unsubscribe = onSnapshot(q, (snapshot) => {
//       const allMessages = snapshot.docs.map((doc) => ({
//         id: doc.id,
//         ...doc.data(),
//       }));
//       setMessages(allMessages);
//     });

//     return () => unsubscribe();
//   }, [user]);
//   const login = () => {
//     signInWithPopup(auth, googleProvider);
//   };
//   const sendMessage = async (e) => {
//     e.preventDefault();
//     if (newMessage.trim() === "") return;

//     await addDoc(collection(db, "messages"), {
//       text: newMessage,
//       uid: user.uid,
//       displayName: user.displayName,
//       createdAt: serverTimestamp(),
//     });
//     setNewMessage("");
//   };
//   if (!user) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-100  bg-[url('./lightgreen-bg.png')] bg-[cover] bg-center bg-no-repeat">
//         <div className="max-w-[400px] h-[100%] border-0 p-[20px] rounded-[20px] w-full rounded-3xl p-8 flex flex-col items-center text-center bg-white/10 backdrop-blur-xl border border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.37)] hover:shadow-[0_0_25px_rgba(126,255,56,0.3)] transition-shadow duration-300">
//           <div className="mb-6 bg-[transparent] rounded-[20px]">
//             <img
//               src="./sm-logo.png"
//               alt="Ucom Chat Logo"
//               className="w-[90px] h-[90px] rounded-[25px] object-cover shadow-lg  border-purple-100"
//             />
//           </div>
//           <h1 className="text-3xl font-black text-[white] mb-2 tracking-tight">
//             Stone <span className="text-[#7eff38]">Chat</span>
//           </h1>
//           <p className="text-[gray] mb-8 text-sm leading-relaxed">
//             Բարի գալուստ: Մուտք գործելու համար օգտագործեք ձեր Google հաշիվը:
//           </p>
//           <button
//             onClick={login}
//             className="w-[200px] p-[10px] m-[20px] flex items-center justify-center gap-3 py-4 rounded-[10px] bg-white/90 backdrop-blur-md text-gray-700 font-semibold shadow-lg border border-white/40 transition-all duration-300 hover:scale-[1.02] hover:bg-white active:scale-105"
//           >
//             <svg className="w-[30px] h-[30px]" viewBox="0 0 48 48">
//               <path
//                 fill="#EA4335"
//                 d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
//               />
//               <path
//                 fill="#4285F4"
//                 d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
//               />
//               <path
//                 fill="#FBBC05"
//                 d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24s.92 7.54 2.56 10.78l7.97-6.19z"
//               />
//               <path
//                 fill="#34A853"
//                 d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
//               />
//             </svg>
//             Login with Google
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="bg-[url('./green-bg.png')] bg-cover bg-center bg-no-repeat p-4 w-full h-screen flex justify-center">
//       <div className="p-5 max-w-[1366px] w-[100%] h-[600px] border-0 mx-auto rounded-3xl flex flex-col bg-white/10 backdrop-blur-2xl border border-white/20 shadow-[0_8px_40px_rgba(0,0,0,0.35)] relative overflow-hidden">
//         <header className="flex justify-between border-0 items-center mb-4 p-3 rounded-2xl bg-white/20 backdrop-blur-xl border border-white/20">
//           <h1 className="text-2xl font-bold text-[white] tracking-tight m-[20px]">
//             Stone Chat
//           </h1>
//           <button
//             onClick={() => signOut(auth)}
//             className="bg-[red] p-[10px] rounded-[10px] border-0 m-[20px] hover:bg-red-600 text-[white] px-4 py-2 rounded-lg transition-colors text-sm font-medium cursor-pointer active:scale-95 shadow-md"
//           >
//             Log Out
//           </button>
//         </header>

//         <p className="mb-4 text-[white] text-sm m-[20px]">
//           Մուտք է գործել: <span className="font-bold">{user.displayName}</span>
//         </p>

//         <div className="flex-1 overflow-y-auto m-[10px] rounded-[20px] border-0 p-4 shadow-xl flex flex-col gap-3 border border-gray-800 backdrop-blur-[50px] border border-white/20 shadow-[0_8px_40px_rgba(0,0,0,0.35)] relative overflow-hidden">
//           {messages.map((msg) => {
//             const isMine = msg.uid === user.uid;
//             return (
//               <div
//                 key={msg.id}
//                 className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
//               >
//                 <div
//                   className={`max-w-[85%] p-3 rounded-2xl text-[white] shadow-sm ${isMine ? "rounded-tr-none" : "bg-gray-700 rounded-tl-none"}`}
//                 >
//                   <p className="p-[10px] rounded-[10px] break-words leading-relaxed text-sm bg-[#05ad5c]">
//                     {!isMine && (
//                       <span className="text-[12px] block opacity-80 mb-1 font-[medium]">
//                         {msg.displayName}
//                       </span>
//                     )}
//                     <br />
//                     {msg.text}
//                   </p>
//                 </div>
//               </div>
//             );
//           })}
//         </div>

//         <form onSubmit={sendMessage} className="mt-4 flex gap-2">
//           <input
//             className="flex-1 m-[20px] p-[20px] text-[18px] text-[white] placeholder-white/60 
//              bg-[transparent] backdrop-blur-[100px] 
//              border-[#1e7d2b]
//              rounded-[20px] outline-none border border-white/20
//              shadow-[0_4px_15px_rgba(0,0,0,0.2)] 
//              transition-all duration-300
//              focus:shadow-[0_0_25px_rgba(126,255,56,0.3)] 
//              focus:border-[#7eff38]/50"
//             value={newMessage}
//             onChange={(e) => setNewMessage(e.target.value)}
//             placeholder="Գրեք հաղորդագրություն..."
//           />
//           <button
//             type="submit"
//             className="bg-[#03fc84] mt-[30px] mr-[10px] border-0 w-[100px] h-[50px] rounded-[10px] hover:bg-[#5cff57] text-[white] px-5 py-3 rounded-xl font-bold duration-500 cursor-pointer transition-all active:scale-95 shadow-lg"
//           >
//             Send
//           </button>
//         </form>
//       </div>
//     </div>
//   );
// }


import React, { useState, useEffect, useRef } from "react";
import { auth, db, googleProvider } from "../firebaseConfig";
import { signInWithPopup, signOut, onAuthStateChanged } from "firebase/auth";
import {
  collection,
  addDoc,
  query,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";

export default function ChatMain() {
  const [user, setUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const scrollRef = useRef(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "messages"),
      orderBy("createdAt"),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const allMessages = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setMessages(allMessages);
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const login = () => {
    signInWithPopup(auth, googleProvider).catch((error) => console.error(error));
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (newMessage.trim() === "") return;

    try {
      await addDoc(collection(db, "messages"), {
        text: newMessage,
        uid: user.uid,
        displayName: user.displayName,
        createdAt: serverTimestamp(),
      });
      setNewMessage("");
    } catch (error) {
      console.error(error);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[url('./lightgreen-bg.png')] bg-cover bg-center">
        <div className="max-w-[400px] w-full p-8 flex flex-col items-center text-center bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl">
          <div className="mb-6">
            <img
              src="./sm-logo.png"
              alt="Logo"
              className="w-20 h-20 rounded-2xl object-cover shadow-lg"
            />
          </div>
          <h1 className="text-3xl font-black text-white mb-2 tracking-tight">
            Stone <span className="text-[#7eff38]">Chat</span>
          </h1>
          <p className="text-gray-200 mb-8 text-sm leading-relaxed">
            Բարի գալուստ: Մուտք գործելու համար օգտագործեք ձեր Google հաշիվը:
          </p>
          <button
            onClick={login}
            className="w-full flex items-center justify-center gap-3 py-4 rounded-xl bg-white text-gray-700 font-semibold shadow-lg transition-all active:scale-95"
          >
            <svg className="w-6 h-6" viewBox="0 0 48 48">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24s.92 7.54 2.56 10.78l7.97-6.19z" />
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
            </svg>
            Login with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[url('./green-bg.png')] bg-cover bg-center h-screen w-full flex flex-col items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-[1000px] h-full sm:h-[90vh] flex flex-col bg-white/10 backdrop-blur-2xl sm:rounded-3xl border-0 sm:border border-white/20 shadow-2xl overflow-hidden relative">
        
        <header className="flex justify-between items-center p-4 bg-white/10 backdrop-blur-md border-b border-white/10">
          <h1 className="text-xl font-bold text-white tracking-tight">Stone Chat</h1>
          <button
            onClick={() => signOut(auth)}
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-all text-xs font-bold active:scale-95"
          >
            Log Out
          </button>
        </header>

        <div className="px-4 py-2 bg-black/5 text-white/70 text-[12px]">
           Մուտք է գործել՝ <span className="text-white font-bold">{user.displayName}</span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
          {messages.map((msg) => {
            const isMine = msg.uid === user.uid;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[70%] p-3 rounded-2xl text-white shadow-md ${
                    isMine ? "bg-[#05ad5c] rounded-tr-none" : "bg-gray-800 rounded-tl-none"
                  }`}
                >
                  {!isMine && (
                    <span className="text-[10px] block opacity-70 mb-1 font-bold uppercase">
                      {msg.displayName}
                    </span>
                  )}
                  <p className="break-words leading-relaxed text-sm">
                    {msg.text}
                  </p>
                </div>
              </div>
            );
          })}
          <div ref={scrollRef} />
        </div>

        <form onSubmit={sendMessage} className="p-4 bg-black/20 backdrop-blur-xl flex gap-2 items-center">
          <input
            className="flex-1 bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/50 outline-none focus:border-[#7eff38]/50 transition-all text-sm"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Գրեք հաղորդագրություն..."
          />
          <button
            type="submit"
            className="bg-[#03fc84] hover:bg-[#02d16d] text-white px-6 py-3 rounded-xl font-black transition-all active:scale-95 shadow-lg text-sm uppercase"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}