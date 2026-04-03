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
  addDoc,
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
  const [groups, setGroups] = useState([]);
  const [showUserSelector, setShowUserSelector] = useState(false);
  const [showGroupNameInput, setShowGroupNameInput] = useState(false);
  const [selectedForGroup, setSelectedForGroup] = useState([]);
  const [newGroupName, setNewGroupName] = useState("");
  const [deletedUserIds, setDeletedUserIds] = useState(() => {
    return JSON.parse(localStorage.getItem("deleted_users") || "[]");
  });

  // Զանգի համար state-եր
  const [isCallActive, setIsCallActive] = useState(false);
  const [incomingCall, setIncomingCall] = useState(null);
  const [callState, setCallState] = useState("idle"); // idle, calling, ringing, connected
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [showCallTypeSelector, setShowCallTypeSelector] = useState(false);

  const scrollRef = useRef(null);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const peerConnectionRef = useRef(null);
  const localStreamRef = useRef(null);
  const callTimerRef = useRef(null);
  const ringtoneRef = useRef(null);

  // WebRTC կարգավորումներ
  const rtcConfig = {
    iceServers: [
      { urls: "stun:stun.l.google.com:19302" },
      { urls: "stun:stun1.l.google.com:19302" },
    ],
  };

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

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "groups"), orderBy("createdAt", "desc"));
    return onSnapshot(q, (snap) => {
      const groupList = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .filter((g) => g.members.includes(user.uid));
      setGroups(groupList);
    });
  }, [user]);

  // Մաքրել հին զանգերը երբ օգտատերը միանում է
  useEffect(() => {
    if (!user) return;

    const cleanupOldCalls = async () => {
      const userCallRef = ref(rtdb, `calls/${user.uid}`);
      await remove(userCallRef);
    };

    cleanupOldCalls();
  }, [user]);

  // Մուտքային զանգերի լսարկում
  useEffect(() => {
    if (!user) return;

    const callsRef = ref(rtdb, `calls/${user.uid}`);
    return onValue(callsRef, (snapshot) => {
      const callData = snapshot.val();

      // Անտեսել հին զանգերը (ավելի քան 30 վայրկյան առաջ)
      if (callData) {
        const callAge = Date.now() - (callData.timestamp || 0);
        if (callAge > 30000) {
          remove(callsRef);
          return;
        }
      }

      if (callData && callData.type === "offer" && !isCallActive) {
        setIncomingCall(callData);
        setCallState("ringing");
        playRingtone();
      } else if (!callData && callState === "ringing") {
        // Զանգը չեղարկվել է
        stopRingtone();
        setIncomingCall(null);
        setCallState("idle");
      }
    });
  }, [user, isCallActive, callState]);

  const playRingtone = () => {
    try {
      stopRingtone();
      const audio = new Audio(
        "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIGGS36+OhTgwOUKXi8LZjHAU5kdXzzHgrBSF1xe/glEILElyx6OyrWBUIRJre8cBxJAUuhM/y24o4CBhjtuvjpFAMDFCh4u+2ZB0FOIzU8s1+LwUfccPu45hEDBFYrOfrr1wXB0GY3fHCdCYGLIHN8t2LPAYYY7Xr5KVSDAxPn+LvuGccBTiJ0/PQgDIGHm/A7eSaSQwRVqnn7LJhGgg+lt3xw3YnBSx+zPLfi0AKGGG06+WnUw0LTZzi7rtoIAU2hNDz0YU2Bhxrve3mnEoLEFOm5+6zYxsJPJLa8cR4KwUqfMny4IxDCxdetOvmqlURCkmf4e+8aiEFM4HM8tSIOQcbY7Tr6KdVDQpLm9/us20jBzaAzfPTiDoGHGi56+ihUAwOS5jd7r1vJAcyhM7z1Ic5Bxtisuvpq1YOCUaV3O+/ciMHNH3J8tiLOwgaYLLr6q5aEQlBkdnuxHgsBStzy/HdkD8KEFux6+yxYB0IPY3Y8sV+MAYqedDy34xBCxlfsevstmMcCDuI0/PJgDMGKHLJ8d+SRRA",
      );
      audio.loop = true;
      audio.volume = 0.5;
      ringtoneRef.current = audio;
      audio.play().catch((e) => console.log("Ringtone error:", e));
    } catch (e) {
      console.log("Ringtone error:", e);
    }
  };

  const stopRingtone = () => {
    if (ringtoneRef.current) {
      ringtoneRef.current.pause();
      ringtoneRef.current.currentTime = 0;
      ringtoneRef.current = null;
    }
  };

  // Զանգ սկսել
  const initiateCall = async (withVideo = false) => {
    if (!selectedUser || selectedUser.isGroup) return;

    try {
      setShowCallTypeSelector(false);
      setCallState("calling");
      setIsCallActive(true);
      setIsVideoEnabled(withVideo);

      // Ստանալ տեղական մեդիա stream
      const stream = await navigator.mediaDevices.getUserMedia({
        video: withVideo,
        audio: true,
      });

      localStreamRef.current = stream;
      if (localVideoRef.current && withVideo) {
        localVideoRef.current.srcObject = stream;
      }

      // Ստեղծել peer connection
      const peerConnection = new RTCPeerConnection(rtcConfig);
      peerConnectionRef.current = peerConnection;

      // Ավելացնել local tracks
      stream.getTracks().forEach((track) => {
        peerConnection.addTrack(track, stream);
      });

      // Ստանալ remote stream
      peerConnection.ontrack = (event) => {
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = event.streams[0];
        }
      };

      // ICE candidates
      peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
          const candidateRef = ref(
            rtdb,
            `calls/${selectedUser.uid}/candidates/${user.uid}`,
          );
          push(candidateRef, event.candidate.toJSON());
        }
      };

      // Ստեղծել offer
      const offer = await peerConnection.createOffer();
      await peerConnection.setLocalDescription(offer);

      // Ուղարկել offer
      const callRef = ref(rtdb, `calls/${selectedUser.uid}`);
      await set(callRef, {
        type: "offer",
        offer: {
          type: offer.type,
          sdp: offer.sdp,
        },
        from: user.uid,
        fromName: user.displayName,
        fromPhoto: user.photoURL,
        withVideo: withVideo,
        timestamp: Date.now(),
      });

      // Լսարկել պատասխանը
      const answerRef = ref(rtdb, `calls/${user.uid}`);
      const unsubscribe = onValue(answerRef, async (snapshot) => {
        const data = snapshot.val();
        if (
          data &&
          data.type === "answer" &&
          peerConnection.signalingState !== "closed"
        ) {
          try {
            const answer = new RTCSessionDescription(data.answer);
            await peerConnection.setRemoteDescription(answer);
            setCallState("connected");
            startCallTimer();
          } catch (e) {
            console.error("Error setting remote description:", e);
          }
        } else if (data && data.type === "reject") {
          endCall();
        }
      });

      // Լսարկել ICE candidates
      const remoteCandidatesRef = ref(
        rtdb,
        `calls/${user.uid}/candidates/${selectedUser.uid}`,
      );
      onValue(remoteCandidatesRef, (snapshot) => {
        snapshot.forEach((childSnapshot) => {
          const candidate = new RTCIceCandidate(childSnapshot.val());
          if (peerConnection.signalingState !== "closed") {
            peerConnection
              .addIceCandidate(candidate)
              .catch((e) => console.log("ICE error:", e));
          }
        });
      });

      // Timeout - եթե 30 վայրկյանից ոչ մեկը չի պատասխանել
      setTimeout(() => {
        if (callState === "calling") {
          endCall();
        }
      }, 30000);
    } catch (error) {
      console.error("Error initiating call:", error);
      alert(
        "Չհաջողվեց սկսել զանգը։ Խնդրում ենք ստուգել տեսախցիկի և միկրոֆոնի թույլտվությունները։",
      );
      endCall();
    }
  };

  // Զանգը ընդունել
  const acceptCall = async () => {
    if (!incomingCall) return;

    try {
      stopRingtone();
      setCallState("connected");
      setIsCallActive(true);
      setIsVideoEnabled(incomingCall.withVideo || false);

      // Ստանալ տեղական մեդիա stream
      const stream = await navigator.mediaDevices.getUserMedia({
        video: incomingCall.withVideo || false,
        audio: true,
      });

      localStreamRef.current = stream;
      if (localVideoRef.current && incomingCall.withVideo) {
        localVideoRef.current.srcObject = stream;
      }

      // Ստեղծել peer connection
      const peerConnection = new RTCPeerConnection(rtcConfig);
      peerConnectionRef.current = peerConnection;

      // Ավելացնել local tracks
      stream.getTracks().forEach((track) => {
        peerConnection.addTrack(track, stream);
      });

      // Ստանալ remote stream
      peerConnection.ontrack = (event) => {
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = event.streams[0];
        }
      };

      // ICE candidates
      peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
          const candidateRef = ref(
            rtdb,
            `calls/${incomingCall.from}/candidates/${user.uid}`,
          );
          push(candidateRef, event.candidate.toJSON());
        }
      };

      // Սահմանել remote description
      const offer = new RTCSessionDescription(incomingCall.offer);
      await peerConnection.setRemoteDescription(offer);

      // Ստեղծել answer
      const answer = await peerConnection.createAnswer();
      await peerConnection.setLocalDescription(answer);

      // Ուղարկել answer
      const answerRef = ref(rtdb, `calls/${incomingCall.from}`);
      await set(answerRef, {
        type: "answer",
        answer: {
          type: answer.type,
          sdp: answer.sdp,
        },
        timestamp: Date.now(),
      });

      // Լսարկել ICE candidates
      const remoteCandidatesRef = ref(
        rtdb,
        `calls/${user.uid}/candidates/${incomingCall.from}`,
      );
      onValue(remoteCandidatesRef, (snapshot) => {
        snapshot.forEach((childSnapshot) => {
          const candidate = new RTCIceCandidate(childSnapshot.val());
          if (peerConnection.signalingState !== "closed") {
            peerConnection
              .addIceCandidate(candidate)
              .catch((e) => console.log("ICE error:", e));
          }
        });
      });

      setIncomingCall(null);
      startCallTimer();
    } catch (error) {
      console.error("Error accepting call:", error);
      alert("Չհաջողվեց ընդունել զանգը։");
      endCall();
    }
  };

  // Մերժել զանգը
  const rejectCall = async () => {
    if (!incomingCall) return;

    stopRingtone();
    const rejectRef = ref(rtdb, `calls/${incomingCall.from}`);
    await set(rejectRef, {
      type: "reject",
      timestamp: Date.now(),
    });

    setIncomingCall(null);
    setCallState("idle");
  };

  // Ավարտել զանգը
  const endCall = async () => {
    // Կանգնեցնել timer
    if (callTimerRef.current) {
      clearInterval(callTimerRef.current);
    }

    // Փակել peer connection
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }

    // Կանգնեցնել local stream
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }

    // Մաքրել Firebase
    if (user) {
      const callRef = ref(rtdb, `calls/${user.uid}`);
      await remove(callRef);

      const candidatesRef = ref(rtdb, `calls/${user.uid}/candidates`);
      await remove(candidatesRef);
    }

    setIsCallActive(false);
    setCallState("idle");
    setCallDuration(0);
    setIsMuted(false);
    setIsVideoEnabled(false);
    stopRingtone();
  };

  // Timer սկսել
  const startCallTimer = () => {
    callTimerRef.current = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);
  };

  // Միկրոֆոնը անջատել/միացնել
  const toggleMute = () => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMuted(!audioTrack.enabled);
      }
    }
  };

  // Վիդեոն միացնել/անջատել
  const toggleVideo = () => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoEnabled(videoTrack.enabled);
      }
    }
  };

  // Տևողության ֆորմատավորում
  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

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

  const createGroup = async () => {
    if (!newGroupName.trim() || selectedForGroup.length === 0) return;
    const groupData = {
      name: newGroupName,
      members: [...selectedForGroup, user.uid],
      createdBy: user.uid,
      createdAt: serverTimestamp(),
      isGroup: true,
    };
    await addDoc(collection(db, "groups"), groupData);
    setShowGroupNameInput(false);
    setSelectedForGroup([]);
    setNewGroupName("");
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
    const convId = selectedUser.isGroup
      ? selectedUser.id
      : getConversationId(user.uid, selectedUser.uid);
    const path = selectedUser.isGroup ? "groups" : "conversations";
    const q = query(
      collection(db, path, convId, "messages"),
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
    const convId = selectedUser.isGroup
      ? selectedUser.id
      : getConversationId(user.uid, selectedUser.uid);
    const path = selectedUser.isGroup ? "groups" : "conversations";
    const text = newMessage;
    setNewMessage("");
    await addDoc(collection(db, path, convId, "messages"), {
      text,
      uid: user.uid,
      senderName: user.displayName,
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
      {/* Զանգի տիպի ընտրություն */}
      {showCallTypeSelector && (
        <div className="fixed inset-0 z-[125] bg-black/90 backdrop-blur-lg flex items-center justify-center p-4">
          <div className="bg-[#161b22] border border-white/10 rounded-3xl p-8 max-w-sm w-full mx-4 shadow-2xl">
            <h3 className="text-[#7eff38] font-black uppercase mb-6 text-center text-lg">
              Ընտրել զանգի տիպը
            </h3>

            <div className="space-y-3">
              <button
                onClick={() => initiateCall(false)}
                className="w-full bg-[#7eff38] hover:bg-[#6ee028] text-black py-4 rounded-xl font-black uppercase transition-all flex items-center justify-center gap-3"
              >
                <svg
                  className="w-6 h-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z" />
                </svg>
                Voice Call
              </button>

              <button
                onClick={() => initiateCall(true)}
                className="w-full bg-white/10 hover:bg-white/20 text-white py-4 rounded-xl font-black uppercase transition-all flex items-center justify-center gap-3"
              >
                <svg
                  className="w-6 h-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" />
                </svg>
                Video Call
              </button>
            </div>

            <button
              onClick={() => setShowCallTypeSelector(false)}
              className="w-full mt-4 py-3 text-xs font-black uppercase opacity-50 hover:opacity-100 transition-opacity"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Մուտքային զանգի պատուհան */}
      {incomingCall && callState === "ringing" && (
        <div className="fixed inset-0 z-[120] bg-black/95 backdrop-blur-lg flex items-center justify-center">
          <div className="bg-[#161b22] border border-white/10 rounded-3xl p-8 max-w-sm w-full mx-4 shadow-2xl">
            <div className="flex flex-col items-center gap-6">
              <div className="relative">
                <Avatar
                  src={incomingCall.fromPhoto}
                  name={incomingCall.fromName}
                  size="w-24 h-24"
                />
                <div className="absolute -inset-4 rounded-full border-4 border-[#7eff38] animate-ping opacity-20"></div>
              </div>

              <div className="text-center">
                <h3 className="text-xl font-black uppercase text-white mb-2">
                  {incomingCall.fromName}
                </h3>
                <p className="text-[#7eff38] text-sm font-black uppercase tracking-widest">
                  {incomingCall.withVideo ? "📹 Video Call" : "🎤 Voice Call"}
                </p>
                <p className="text-white/40 text-xs font-black uppercase mt-1">
                  Incoming...
                </p>
              </div>

              <div className="flex gap-4 w-full mt-4">
                <button
                  onClick={rejectCall}
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white py-4 rounded-xl font-black uppercase transition-all flex items-center justify-center gap-2"
                >
                  <svg
                    className="w-6 h-6"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 9c-1.6 0-3.15.25-4.6.72v3.1c0 .39-.23.74-.56.9-.98.49-1.87 1.12-2.66 1.85-.18.18-.43.28-.7.28-.28 0-.53-.11-.71-.29L.29 13.08c-.18-.17-.29-.42-.29-.7 0-.28.11-.53.29-.71C3.34 8.78 7.46 7 12 7s8.66 1.78 11.71 4.67c.18.18.29.43.29.71 0 .28-.11.53-.29.71l-2.48 2.48c-.18.18-.43.29-.71.29-.27 0-.52-.11-.7-.28-.79-.74-1.69-1.36-2.67-1.85-.33-.16-.56-.5-.56-.9v-3.1C15.15 9.25 13.6 9 12 9z" />
                  </svg>
                  Decline
                </button>
                <button
                  onClick={acceptCall}
                  className="flex-1 bg-[#7eff38] hover:bg-[#6ee028] text-black py-4 rounded-xl font-black uppercase transition-all flex items-center justify-center gap-2"
                >
                  <svg
                    className="w-6 h-6"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M20.01 15.38c-1.23 0-2.42-.2-3.53-.56-.35-.12-.74-.03-1.01.24l-1.57 1.97c-2.83-1.35-5.48-3.9-6.89-6.83l1.95-1.66c.27-.28.35-.67.24-1.02-.37-1.11-.56-2.3-.56-3.53 0-.54-.45-.99-.99-.99H4.19C3.65 3 3 3.24 3 3.99 3 13.28 10.73 21 20.01 21c.71 0 .99-.63.99-1.18v-3.45c0-.54-.45-.99-.99-.99z" />
                  </svg>
                  Accept
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Ակտիվ զանգի պատուհան */}
      {isCallActive &&
        (callState === "calling" || callState === "connected") && (
          <div className="fixed inset-0 z-[120] bg-[#0d1117] flex flex-col">
            <div className="flex-1 relative">
              {isVideoEnabled ? (
                <>
                  {/* Հեռավոր վիդեո (ամբողջ էկրանով) */}
                  <video
                    ref={remoteVideoRef}
                    autoPlay
                    playsInline
                    className="w-full h-full object-cover bg-[#161b22]"
                  />

                  {/* Տեղային վիդեո (փոքր պատուհան) */}
                  <div className="absolute top-6 right-6 w-32 h-48 md:w-40 md:h-56 rounded-2xl overflow-hidden border-2 border-white/20 shadow-2xl bg-[#161b22]">
                    <video
                      ref={localVideoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover scale-x-[-1]"
                    />
                  </div>
                </>
              ) : (
                // Voice-only դիզայն
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#7eff38]/20 to-[#0d1117]">
                  <div className="text-center">
                    <div className="relative inline-block mb-8">
                      <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-[#7eff38] flex items-center justify-center text-black text-5xl md:text-6xl font-black">
                        🎤
                      </div>
                      {callState === "connected" && (
                        <div className="absolute -inset-4 rounded-full border-4 border-[#7eff38] animate-pulse opacity-30"></div>
                      )}
                    </div>
                    <h2 className="text-2xl md:text-3xl font-black uppercase text-white mb-2">
                      {selectedUser?.displayName}
                    </h2>
                    <p className="text-[#7eff38] text-sm font-black uppercase tracking-widest">
                      Voice Call
                    </p>
                  </div>
                </div>
              )}

              {/* Կարգավիճակ */}
              <div className="absolute top-6 left-6 bg-black/60 backdrop-blur-md px-6 py-3 rounded-full">
                <p className="text-white font-black text-sm uppercase tracking-wider">
                  {callState === "calling"
                    ? "Calling..."
                    : formatDuration(callDuration)}
                </p>
              </div>
            </div>

            {/* Կոնտրոլներ */}
            <div className="p-8 bg-gradient-to-t from-black/90 to-transparent">
              <div className="flex items-center justify-center gap-6">
                <button
                  onClick={toggleMute}
                  className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${
                    isMuted
                      ? "bg-red-500 hover:bg-red-600"
                      : "bg-white/10 hover:bg-white/20"
                  }`}
                >
                  <svg
                    className="w-7 h-7 text-white"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    {isMuted ? (
                      <path d="M19 11h-1.7c0 .74-.16 1.43-.43 2.05l1.23 1.23c.56-.98.9-2.09.9-3.28zm-4.02.17c0-.06.02-.11.02-.17V5c0-1.66-1.34-3-3-3S9 3.34 9 5v.18l5.98 5.99zM4.27 3L3 4.27l6.01 6.01V11c0 1.66 1.33 3 2.99 3 .22 0 .44-.03.65-.08l1.66 1.66c-.71.33-1.5.52-2.31.52-2.76 0-5.3-2.1-5.3-5.1H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c.91-.13 1.77-.45 2.54-.9L19.73 21 21 19.73 4.27 3z" />
                    ) : (
                      <path d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z" />
                    )}
                  </svg>
                </button>

                {incomingCall?.withVideo && (
                  <button
                    onClick={toggleVideo}
                    className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${
                      !isVideoEnabled
                        ? "bg-red-500 hover:bg-red-600"
                        : "bg-white/10 hover:bg-white/20"
                    }`}
                  >
                    <svg
                      className="w-7 h-7 text-white"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      {!isVideoEnabled ? (
                        <path d="M21 6.5l-4 4V7c0-.55-.45-1-1-1H9.82L21 17.18V6.5zM3.27 2L2 3.27 4.73 6H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.21 0 .39-.08.54-.18L19.73 21 21 19.73 3.27 2z" />
                      ) : (
                        <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" />
                      )}
                    </svg>
                  </button>
                )}

                <button
                  onClick={endCall}
                  className="w-20 h-20 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center transition-all shadow-lg shadow-red-500/50"
                >
                  <svg
                    className="w-10 h-10 text-white"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 9c-1.6 0-3.15.25-4.6.72v3.1c0 .39-.23.74-.56.9-.98.49-1.87 1.12-2.66 1.85-.18.18-.43.28-.7.28-.28 0-.53-.11-.71-.29L.29 13.08c-.18-.17-.29-.42-.29-.7 0-.28.11-.53.29-.71C3.34 8.78 7.46 7 12 7s8.66 1.78 11.71 4.67c.18.18.29.43.29.71 0 .28-.11.53-.29.71l-2.48 2.48c-.18.18-.43.29-.71.29-.27 0-.52-.11-.7-.28-.79-.74-1.69-1.36-2.67-1.85-.33-.16-.56-.5-.56-.9v-3.1C15.15 9.25 13.6 9 12 9z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}

      {showUserSelector && (
        <div className="fixed inset-0 z-[110] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#161b22] border border-white/10 w-full max-w-sm rounded-3xl p-6 shadow-2xl">
            <h3 className="text-[#7eff38] font-black uppercase mb-4">
              Select Members
            </h3>
            <div className="max-h-60 overflow-y-auto space-y-2 mb-6 custom-scrollbar">
              {allUsers.map((u) => (
                <div
                  key={u.uid}
                  onClick={() => {
                    setSelectedForGroup((prev) =>
                      prev.includes(u.uid)
                        ? prev.filter((id) => id !== u.uid)
                        : [...prev, u.uid],
                    );
                  }}
                  className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${selectedForGroup.includes(u.uid) ? "bg-[#7eff38] text-black" : "bg-white/5 hover:bg-white/10"}`}
                >
                  <Avatar
                    src={u.photoURL}
                    name={u.displayName}
                    size="w-8 h-8"
                  />
                  <span className="font-bold text-xs uppercase">
                    {u.displayName}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setShowUserSelector(false);
                  setSelectedForGroup([]);
                }}
                className="flex-1 py-3 text-xs font-black uppercase opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowUserSelector(false);
                  setShowGroupNameInput(true);
                }}
                disabled={selectedForGroup.length === 0}
                className="flex-1 bg-[#7eff38] text-black py-3 rounded-xl text-xs font-black uppercase disabled:opacity-30"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {showGroupNameInput && (
        <div className="fixed inset-0 z-[110] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#161b22] border border-white/10 w-full max-w-sm rounded-3xl p-6 shadow-2xl">
            <h3 className="text-[#7eff38] font-black uppercase mb-4">
              Group Name
            </h3>
            <input
              autoFocus
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              placeholder="e.g. ClassRoom"
              className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm outline-none focus:border-[#7eff38] mb-6"
            />
            <div className="flex gap-2">
              <button
                onClick={() => setShowGroupNameInput(false)}
                className="flex-1 py-3 text-xs font-black uppercase opacity-50"
              >
                Back
              </button>
              <button
                onClick={createGroup}
                className="flex-1 bg-[#7eff38] text-black py-3 rounded-xl text-xs font-black uppercase"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}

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
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowUserSelector(true)}
                  className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-[#7eff38] hover:bg-[#7eff38] hover:text-black transition-all"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2.5"
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                </button>
                <button
                  onClick={() => signOut(auth)}
                  className="text-[10px] font-black opacity-30 hover:opacity-100 uppercase tracking-widest transition-opacity"
                >
                  Signout
                </button>
              </div>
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
              placeholder="Search nodes..."
              className="w-full bg-white/5 border border-white/5 rounded-xl py-3 px-4 text-xs outline-none focus:border-[#7eff38]/30 transition-all"
            />
          </div>

          <div className="flex-1 overflow-y-auto px-3 space-y-2 custom-scrollbar">
            {groups.map((g) => (
              <div
                key={g.id}
                onClick={() => {
                  setSelectedUser(g);
                  setIsSidebarOpen(false);
                }}
                className={`p-3 rounded-2xl flex items-center gap-4 cursor-pointer transition-all ${selectedUser?.id === g.id ? "bg-[#7eff38] text-black" : "bg-[#7eff38]/5 border border-[#7eff38]/10 hover:bg-[#7eff38]/20"}`}
              >
                <div className="w-10 h-10 rounded-full bg-black/20 flex items-center justify-center font-black text-[#7eff38]">
                  G
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-sm truncate uppercase tracking-tight">
                    {g.name}
                  </p>
                  <p className="text-[9px] opacity-60 uppercase font-black tracking-widest">
                    Group Stream
                  </p>
                </div>
              </div>
            ))}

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
                {selectedUser.isGroup ? (
                  <div className="w-10 h-10 rounded-full bg-[#7eff38] text-black flex items-center justify-center font-black">
                    G
                  </div>
                ) : (
                  <Avatar
                    src={selectedUser.photoURL}
                    name={selectedUser.displayName}
                    size="w-10 h-10"
                  />
                )}
                <div className="flex-1">
                  <h2 className="font-black text-sm uppercase tracking-widest">
                    {selectedUser.displayName || selectedUser.name}
                  </h2>
                  <span className="text-[#7eff38] text-[9px] font-black uppercase tracking-tighter">
                    {selectedUser.isGroup
                      ? "Encrypted Group"
                      : "Secure Connection"}
                  </span>
                </div>

                {/* Զանգի կոճակ (միայն անհատական զրույցների համար) */}
                {!selectedUser.isGroup && (
                  <button
                    onClick={() => setShowCallTypeSelector(true)}
                    disabled={isCallActive}
                    className="w-10 h-10 rounded-full bg-[#7eff38] hover:bg-[#6ee028] disabled:opacity-30 disabled:cursor-not-allowed text-black flex items-center justify-center transition-all shadow-lg shadow-[#7eff38]/20"
                    title="Call"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M20.01 15.38c-1.23 0-2.42-.2-3.53-.56-.35-.12-.74-.03-1.01.24l-1.57 1.97c-2.83-1.35-5.48-3.9-6.89-6.83l1.95-1.66c.27-.28.35-.67.24-1.02-.37-1.11-.56-2.3-.56-3.53 0-.54-.45-.99-.99-.99H4.19C3.65 3 3 3.24 3 3.99 3 13.28 10.73 21 20.01 21c.71 0 .99-.63.99-1.18v-3.45c0-.54-.45-.99-.99-.99z" />
                    </svg>
                  </button>
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-4 custom-scrollbar">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.uid === user.uid ? "items-end" : "items-start"}`}
                  >
                    {selectedUser.isGroup && msg.uid !== user.uid && (
                      <span className="text-[9px] font-black uppercase opacity-40 mb-1 ml-2">
                        {msg.senderName}
                      </span>
                    )}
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
