import React, { useState, useEffect, useRef, useMemo } from "react";
import { auth, db, rtdb } from "../firebaseConfig";
import { signOut, onAuthStateChanged, User } from "firebase/auth";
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
  deleteDoc,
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

interface AppUser {
  uid: string;
  displayName: string;
  photoURL?: string;
}

interface Group {
  id: string;
  name: string;
  members: string[];
  createdBy: string;
  isGroup: true;
}

interface SelectedUser extends AppUser {
  isGroup?: false;
}

type ChatTarget = SelectedUser | Group;

interface Story {
  id: string;
  userId: string;
  user: string;
  avatar?: string;
  image: string;
  timestamp: number;
}

interface Message {
  id: string;
  type: "text" | "voice";
  text?: string;
  audioData?: string;
  uid: string;
  senderName: string;
  createdAt: unknown;
}

interface OnlineStatus {
  [uid: string]: {
    state: "online" | "offline";
    lastChanged: number;
  };
}

interface IncomingCall {
  from: string;
  fromName: string;
  fromPhoto?: string;
  type: string;
  offer: RTCSessionDescriptionInit;
}

const getConversationId = (uid1: string, uid2: string): string =>
  [uid1, uid2].sort().join("_");

interface AvatarProps {
  src?: string;
  name?: string;
  size?: string;
  status?: "online" | null;
  onClick?: () => void;
  hasStory?: boolean;
}

const Avatar: React.FC<AvatarProps> = ({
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

interface VoiceMessagePlayerProps {
  audioUrl: string;
  isOwn: boolean;
  onDelete: () => void;
  canDelete: boolean;
}

const VoiceMessagePlayer: React.FC<VoiceMessagePlayerProps> = ({
  audioUrl,
  isOwn,
  onDelete,
  canDelete,
}) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);

  const togglePlay = (): void => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleTimeUpdate = (): void => {
    if (!audioRef.current) return;
    const pct =
      (audioRef.current.currentTime / audioRef.current.duration) * 100;
    setProgress(isNaN(pct) ? 0 : pct);
  };

  const handleLoadedMetadata = (): void => {
    if (audioRef.current) setDuration(audioRef.current.duration);
  };

  const handleEnded = (): void => {
    setIsPlaying(false);
    setProgress(0);
  };

  const formatTime = (s: number): string => {
    if (!s || isNaN(s)) return "0:00";
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  return (
    <div
      className={`flex items-center gap-2 px-3 py-2 rounded-2xl min-w-[180px] max-w-[260px] ${isOwn ? "bg-[#7eff38]" : "bg-[#21262d] border border-white/5"}`}
    >
      <audio
        ref={audioRef}
        src={audioUrl}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
      />
      <button
        onClick={togglePlay}
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all ${isOwn ? "bg-black/20 hover:bg-black/30 text-black" : "bg-[#7eff38]/20 hover:bg-[#7eff38]/30 text-[#7eff38]"}`}
      >
        {isPlaying ? (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
          </svg>
        ) : (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" />
          </svg>
        )}
      </button>

      <div className="flex-1 flex flex-col gap-1">
        <div
          className={`w-full h-1.5 rounded-full ${isOwn ? "bg-black/20" : "bg-white/10"}`}
        >
          <div
            className={`h-full rounded-full transition-all ${isOwn ? "bg-black/50" : "bg-[#7eff38]"}`}
            style={{ width: `${progress}%` }}
          />
        </div>
        <span
          className={`text-[9px] font-black uppercase ${isOwn ? "text-black/60" : "text-white/40"}`}
        >
          {formatTime(duration)}
        </span>
      </div>

      {canDelete && (
        <button
          onClick={onDelete}
          className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-all hover:scale-110 ${isOwn ? "text-black/40 hover:text-red-700" : "text-white/20 hover:text-red-500"}`}
        >
          <svg
            className="w-3.5 h-3.5"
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
      )}
    </div>
  );
};

export default function ChatMain(): React.ReactElement {
  const [user, setUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<AppUser[]>([]);
  const [onlineStatus, setOnlineStatus] = useState<OnlineStatus>({});
  const [selectedUser, setSelectedUser] = useState<ChatTarget | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  const [stories, setStories] = useState<Story[]>([]);
  const [activeStory, setActiveStory] = useState<Story | null>(null);
  const [groups, setGroups] = useState<Group[]>([]);
  const [showUserSelector, setShowUserSelector] = useState<boolean>(false);
  const [showGroupNameInput, setShowGroupNameInput] = useState<boolean>(false);
  const [selectedForGroup, setSelectedForGroup] = useState<string[]>([]);
  const [newGroupName, setNewGroupName] = useState<string>("");
  const [deletedUserIds, setDeletedUserIds] = useState<string[]>(() => {
    return JSON.parse(localStorage.getItem("deleted_users") || "[]");
  });
  const [isCallActive, setIsCallActive] = useState<boolean>(false);
  const [incomingCall, setIncomingCall] = useState<IncomingCall | null>(null);
  const [callState, setCallState] = useState<
    "idle" | "calling" | "connected" | "ringing"
  >("idle");
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [callDuration, setCallDuration] = useState<number>(0);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingDuration, setRecordingDuration] = useState<number>(0);

  const scrollRef = useRef<HTMLDivElement>(null);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const callTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const rtcConfig: RTCConfiguration = {
    iceServers: [
      { urls: "stun:stun.l.google.com:19302" },
      { urls: "stun:stun1.l.google.com:19302" },
    ],
  };

  const startRecording = async (): Promise<void> => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e: BlobEvent): void => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingDuration(0);
      recordingTimerRef.current = setInterval(() => {
        setRecordingDuration((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.error(err);
    }
  };

  const stopRecording = (): void => {
    if (!mediaRecorderRef.current) return;

    mediaRecorderRef.current.onstop = async (): Promise<void> => {
      const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
      const reader = new FileReader();
      reader.onloadend = async (): Promise<void> => {
        const base64Audio = reader.result as string;
        if (!selectedUser) return;
        const convId =
          "isGroup" in selectedUser && selectedUser.isGroup
            ? selectedUser.id
            : getConversationId(
                user!.uid,
                (selectedUser as SelectedUser).uid,
              );
        const path =
          "isGroup" in selectedUser && selectedUser.isGroup
            ? "groups"
            : "conversations";
        await addDoc(collection(db, path, convId, "messages"), {
          type: "voice",
          audioData: base64Audio,
          uid: user!.uid,
          senderName: user!.displayName,
          createdAt: serverTimestamp(),
        });
      };
      reader.readAsDataURL(blob);

      mediaRecorderRef.current!.stream.getTracks().forEach((t) => t.stop());
    };

    mediaRecorderRef.current.stop();
    if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    setIsRecording(false);
    setRecordingDuration(0);
  };

  const cancelRecording = (): void => {
    if (!mediaRecorderRef.current) return;
    mediaRecorderRef.current.ondataavailable = null;
    mediaRecorderRef.current.onstop = null;
    mediaRecorderRef.current.stop();
    mediaRecorderRef.current.stream.getTracks().forEach((t) => t.stop());
    audioChunksRef.current = [];
    if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    setIsRecording(false);
    setRecordingDuration(0);
  };

  const deleteMessage = async (msgId: string): Promise<void> => {
    if (!selectedUser) return;
    const convId =
      "isGroup" in selectedUser && selectedUser.isGroup
        ? selectedUser.id
        : getConversationId(user!.uid, (selectedUser as SelectedUser).uid);
    const path =
      "isGroup" in selectedUser && selectedUser.isGroup
        ? "groups"
        : "conversations";
    await deleteDoc(doc(db, path, convId, "messages", msgId));
  };

  const formatRecDuration = (s: number): string => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  useEffect(() => {
    const storiesRef = ref(rtdb, "stories");
    return onValue(storiesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const now = Date.now();
        const storiesList: Story[] = Object.entries(data)
          .map(([id, val]) => ({ id, ...(val as Omit<Story, "id">) }))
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
      const groupList: Group[] = snap.docs
        .map((d) => ({ id: d.id, ...d.data() } as Group))
        .filter((g) => g.members.includes(user.uid));
      setGroups(groupList);
    });
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const callsRef = ref(rtdb, `calls/${user.uid}`);
    return onValue(callsRef, (snapshot) => {
      const callData = snapshot.val() as IncomingCall | null;
      if (callData && callData.type === "offer" && !isCallActive) {
        setIncomingCall(callData);
        setCallState("ringing");
        playRingtone();
      }
    });
  }, [user, isCallActive]);

  const playRingtone = (): void => {
    const audio = new Audio("/ringtone.mp3");
    audio.loop = true;
    audio.play().catch(() => {});
  };

  const stopRingtone = (): void => {};

  const initiateCall = async (): Promise<void> => {
    if (!selectedUser || ("isGroup" in selectedUser && selectedUser.isGroup))
      return;
    try {
      setCallState("calling");
      setIsCallActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;
      const peerConnection = new RTCPeerConnection(rtcConfig);
      peerConnectionRef.current = peerConnection;
      stream
        .getTracks()
        .forEach((track) => peerConnection.addTrack(track, stream));
      peerConnection.ontrack = (event: RTCTrackEvent): void => {
        if (remoteVideoRef.current)
          remoteVideoRef.current.srcObject = event.streams[0];
      };
      peerConnection.onicecandidate = (
        event: RTCPeerConnectionIceEvent,
      ): void => {
        if (event.candidate) {
          const candidateRef = ref(
            rtdb,
            `calls/${(selectedUser as SelectedUser).uid}/candidates/${user!.uid}`,
          );
          push(candidateRef, event.candidate.toJSON());
        }
      };
      const offer = await peerConnection.createOffer();
      await peerConnection.setLocalDescription(offer);
      const callRef = ref(
        rtdb,
        `calls/${(selectedUser as SelectedUser).uid}`,
      );
      await set(callRef, {
        type: "offer",
        offer: { type: offer.type, sdp: offer.sdp },
        from: user!.uid,
        fromName: user!.displayName,
        fromPhoto: user!.photoURL,
        timestamp: Date.now(),
      });
      const answerRef = ref(rtdb, `calls/${user!.uid}`);
      onValue(answerRef, async (snapshot) => {
        const data = snapshot.val();
        if (data && data.type === "answer" && peerConnection) {
          const answer = new RTCSessionDescription(data.answer);
          await peerConnection.setRemoteDescription(answer);
          setCallState("connected");
          startCallTimer();
        } else if (data && data.type === "reject") {
          endCall();
        }
      });
      const remoteCandidatesRef = ref(
        rtdb,
        `calls/${user!.uid}/candidates/${(selectedUser as SelectedUser).uid}`,
      );
      onValue(remoteCandidatesRef, (snapshot) => {
        snapshot.forEach((childSnapshot) => {
          const candidate = new RTCIceCandidate(childSnapshot.val());
          peerConnection.addIceCandidate(candidate);
        });
      });
    } catch {
      endCall();
    }
  };

  const acceptCall = async (): Promise<void> => {
    if (!incomingCall) return;
    try {
      stopRingtone();
      setCallState("connected");
      setIsCallActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;
      const peerConnection = new RTCPeerConnection(rtcConfig);
      peerConnectionRef.current = peerConnection;
      stream
        .getTracks()
        .forEach((track) => peerConnection.addTrack(track, stream));
      peerConnection.ontrack = (event: RTCTrackEvent): void => {
        if (remoteVideoRef.current)
          remoteVideoRef.current.srcObject = event.streams[0];
      };
      peerConnection.onicecandidate = (
        event: RTCPeerConnectionIceEvent,
      ): void => {
        if (event.candidate) {
          const candidateRef = ref(
            rtdb,
            `calls/${incomingCall.from}/candidates/${user!.uid}`,
          );
          push(candidateRef, event.candidate.toJSON());
        }
      };
      const offer = new RTCSessionDescription(incomingCall.offer);
      await peerConnection.setRemoteDescription(offer);
      const answer = await peerConnection.createAnswer();
      await peerConnection.setLocalDescription(answer);
      const answerRef = ref(rtdb, `calls/${incomingCall.from}`);
      await set(answerRef, {
        type: "answer",
        answer: { type: answer.type, sdp: answer.sdp },
        timestamp: Date.now(),
      });
      const remoteCandidatesRef = ref(
        rtdb,
        `calls/${user!.uid}/candidates/${incomingCall.from}`,
      );
      onValue(remoteCandidatesRef, (snapshot) => {
        snapshot.forEach((childSnapshot) => {
          const candidate = new RTCIceCandidate(childSnapshot.val());
          peerConnection.addIceCandidate(candidate);
        });
      });
      setIncomingCall(null);
      startCallTimer();
    } catch {
      endCall();
    }
  };

  const rejectCall = async (): Promise<void> => {
    if (!incomingCall) return;
    stopRingtone();
    const rejectRef = ref(rtdb, `calls/${incomingCall.from}`);
    await set(rejectRef, { type: "reject", timestamp: Date.now() });
    setIncomingCall(null);
    setCallState("idle");
  };

  const endCall = async (): Promise<void> => {
    if (callTimerRef.current) clearInterval(callTimerRef.current);
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }
    if (user) {
      const callRef = ref(rtdb, `calls/${user.uid}`);
      await remove(callRef);
    }
    setIsCallActive(false);
    setCallState("idle");
    setCallDuration(0);
    setIsMuted(false);
    stopRingtone();
  };

  const startCallTimer = (): void => {
    callTimerRef.current = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);
  };

  const toggleMute = (): void => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMuted(!audioTrack.enabled);
      }
    }
  };

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    const reader = new FileReader();
    reader.onloadend = (): void => {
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

  const deleteStory = (e: React.MouseEvent, storyId: string): void => {
    e.stopPropagation();
    const storyRef = ref(rtdb, `stories/${storyId}`);
    remove(storyRef);
    if (activeStory?.id === storyId) setActiveStory(null);
  };

  const hideUser = (uid: string): void => {
    const updated = [...deletedUserIds, uid];
    setDeletedUserIds(updated);
    localStorage.setItem("deleted_users", JSON.stringify(updated));
    if (
      selectedUser &&
      "uid" in selectedUser &&
      selectedUser.uid === uid
    )
      setSelectedUser(null);
  };

  const createGroup = async (): Promise<void> => {
    if (!newGroupName.trim() || selectedForGroup.length === 0) return;
    const groupData = {
      name: newGroupName,
      members: [...selectedForGroup, user!.uid],
      createdBy: user!.uid,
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
      const usersList: AppUser[] = snapshot.docs
        .map((d) => d.data() as AppUser)
        .filter(
          (u) => u.uid !== user.uid && !deletedUserIds.includes(u.uid),
        );
      setAllUsers(usersList);
    });
    const statusRef = ref(rtdb, "status");
    const unsubStatus = onValue(statusRef, (snap) => {
      setOnlineStatus((snap.val() as OnlineStatus) || {});
    });
    const userStatusRef = ref(rtdb, `status/${user.uid}`);
    set(userStatusRef, {
      state: "online",
      lastChanged: rtdbServerTimestamp(),
    });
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
    const convId =
      "isGroup" in selectedUser && selectedUser.isGroup
        ? selectedUser.id
        : getConversationId(user.uid, (selectedUser as SelectedUser).uid);
    const path =
      "isGroup" in selectedUser && selectedUser.isGroup
        ? "groups"
        : "conversations";
    const q = query(
      collection(db, path, convId, "messages"),
      orderBy("createdAt"),
      limit(50),
    );
    return onSnapshot(q, (snap) => {
      setMessages(
        snap.docs.map((d) => ({ id: d.id, ...d.data() } as Message)),
      );
      setTimeout(
        () => scrollRef.current?.scrollIntoView({ behavior: "smooth" }),
        100,
      );
    });
  }, [user, selectedUser]);

  const sendMessage = async (
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser) return;
    const convId =
      "isGroup" in selectedUser && selectedUser.isGroup
        ? selectedUser.id
        : getConversationId(user!.uid, (selectedUser as SelectedUser).uid);
    const path =
      "isGroup" in selectedUser && selectedUser.isGroup
        ? "groups"
        : "conversations";
    const text = newMessage;
    setNewMessage("");
    await addDoc(collection(db, path, convId, "messages"), {
      text,
      type: "text",
      uid: user!.uid,
      senderName: user!.displayName,
      createdAt: serverTimestamp(),
    });
  };

  const filteredUsers = useMemo<AppUser[]>(() => {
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
                  Incoming Call...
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

      {isCallActive &&
        (callState === "calling" || callState === "connected") && (
          <div className="fixed inset-0 z-[120] bg-[#0d1117] flex flex-col">
            <div className="flex-1 relative">
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />
              <div className="absolute top-6 right-6 w-32 h-48 md:w-40 md:h-56 rounded-2xl overflow-hidden border-2 border-white/20 shadow-2xl bg-[#161b22]">
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover scale-x-[-1]"
                />
              </div>
              <div className="absolute top-6 left-6 bg-black/60 backdrop-blur-md px-6 py-3 rounded-full">
                <p className="text-white font-black text-sm uppercase tracking-wider">
                  {callState === "calling"
                    ? "Calling..."
                    : formatDuration(callDuration)}
                </p>
              </div>
            </div>
            <div className="p-8 bg-gradient-to-t from-black/90 to-transparent">
              <div className="flex items-center justify-center gap-6">
                <button
                  onClick={toggleMute}
                  className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${isMuted ? "bg-red-500 hover:bg-red-600" : "bg-white/10 hover:bg-white/20"}`}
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
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setNewGroupName(e.target.value)
              }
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
            onClick={(e: React.MouseEvent) => e.stopPropagation()}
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
                    onClick={(e: React.MouseEvent) =>
                      deleteStory(e, activeStory.id)
                    }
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
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setSearchQuery(e.target.value)
              }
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
                className={`p-3 rounded-2xl flex items-center gap-4 cursor-pointer transition-all ${selectedUser && "id" in selectedUser && selectedUser.id === g.id ? "bg-[#7eff38] text-black" : "bg-[#7eff38]/5 border border-[#7eff38]/10 hover:bg-[#7eff38]/20"}`}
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
                    setSelectedUser(u as SelectedUser);
                    setIsSidebarOpen(false);
                  }}
                  className={`flex-1 p-3 rounded-2xl flex items-center gap-4 cursor-pointer transition-all ${selectedUser && "uid" in selectedUser && selectedUser.uid === u.uid ? "bg-[#7eff38] text-black" : "hover:bg-white/5"}`}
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
                      className={`text-[10px] font-black ${selectedUser && "uid" in selectedUser && selectedUser.uid === u.uid ? "opacity-60" : "text-[#7eff38]"}`}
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
                {"isGroup" in selectedUser && selectedUser.isGroup ? (
                  <div className="w-10 h-10 rounded-full bg-[#7eff38] text-black flex items-center justify-center font-black">
                    G
                  </div>
                ) : (
                  <Avatar
                    src={(selectedUser as SelectedUser).photoURL}
                    name={(selectedUser as SelectedUser).displayName}
                    size="w-10 h-10"
                  />
                )}
                <div className="flex-1">
                  <h2 className="font-black text-sm uppercase tracking-widest">
                    {"isGroup" in selectedUser && selectedUser.isGroup
                      ? (selectedUser as Group).name
                      : (selectedUser as SelectedUser).displayName}
                  </h2>
                  <span className="text-[#7eff38] text-[9px] font-black uppercase tracking-tighter">
                    {"isGroup" in selectedUser && selectedUser.isGroup
                      ? "Encrypted Group"
                      : "Secure Connection"}
                  </span>
                </div>
                {!("isGroup" in selectedUser && selectedUser.isGroup) && (
                  <button
                    onClick={initiateCall}
                    disabled={isCallActive}
                    className="w-10 h-10 rounded-full bg-[#7eff38] hover:bg-[#6ee028] disabled:opacity-30 disabled:cursor-not-allowed text-black flex items-center justify-center transition-all shadow-lg shadow-[#7eff38]/20"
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
                    className={`flex flex-col ${msg.uid === user!.uid ? "items-end" : "items-start"}`}
                  >
                    {"isGroup" in selectedUser &&
                      selectedUser.isGroup &&
                      msg.uid !== user!.uid && (
                        <span className="text-[9px] font-black uppercase opacity-40 mb-1 ml-2">
                          {msg.senderName}
                        </span>
                      )}
                    {msg.type === "voice" ? (
                      <VoiceMessagePlayer
                        audioUrl={msg.audioData ?? ""}
                        isOwn={msg.uid === user!.uid}
                        canDelete={msg.uid === user!.uid}
                        onDelete={() => deleteMessage(msg.id)}
                      />
                    ) : (
                      <div
                        className={`max-w-[80%] px-4 py-2 rounded-2xl text-sm font-medium ${msg.uid === user!.uid ? "bg-[#7eff38] text-black rounded-tr-none shadow-lg shadow-[#7eff38]/10" : "bg-[#21262d] text-white border border-white/5 rounded-tl-none shadow-xl shadow-black/20"}`}
                      >
                        {msg.text}
                      </div>
                    )}
                  </div>
                ))}
                <div ref={scrollRef} />
              </div>

              <form
                onSubmit={sendMessage}
                className="p-4 md:p-6 flex gap-3 items-center"
              >
                {isRecording ? (
                  <div className="flex-1 flex items-center gap-3 bg-white/5 border border-red-500/40 rounded-xl px-4 py-3">
                    <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse shrink-0" />
                    <span className="text-red-400 font-black text-xs uppercase tracking-widest flex-1">
                      {formatRecDuration(recordingDuration)}
                    </span>
                    <button
                      type="button"
                      onClick={cancelRecording}
                      className="text-white/30 hover:text-red-500 transition-colors font-black text-xs uppercase"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <input
                    value={newMessage}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setNewMessage(e.target.value)
                    }
                    className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#7eff38]/40 transition-all text-white font-medium"
                    placeholder="Message stream..."
                  />
                )}

                {isRecording ? (
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="w-12 h-12 bg-[#7eff38] hover:bg-[#6ee028] text-black rounded-xl flex items-center justify-center transition-all shadow-lg shadow-[#7eff38]/20 shrink-0"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M6 6h12v12H6z" />
                    </svg>
                  </button>
                ) : (
                  <>
                    {!newMessage.trim() && (
                      <button
                        type="button"
                        onClick={startRecording}
                        className="w-12 h-12 bg-white/5 hover:bg-[#7eff38]/20 border border-white/10 hover:border-[#7eff38]/40 text-white/50 hover:text-[#7eff38] rounded-xl flex items-center justify-center transition-all shrink-0"
                      >
                        <svg
                          className="w-5 h-5"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z" />
                        </svg>
                      </button>
                    )}
                    <button
                      type="submit"
                      className="bg-[#7eff38] text-black px-6 h-12 rounded-xl font-black text-xs tracking-widest uppercase transition-transform active:scale-95 shadow-lg shadow-[#7eff38]/20 shrink-0"
                    >
                      Send
                    </button>
                  </>
                )}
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