import { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuthStore } from '../store/authStore';
import { toast } from 'react-hot-toast';
import {
  playOutgoingRinging,
  playIncomingRingtone,
  playCallConnected,
  playCallEnded,
  stopSoundEffects,
} from '../utils/soundEffects';

const CallContext = createContext(null);

const SOCKET_SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:5000';

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    { urls: 'stun:stun3.l.google.com:19302' },
    { urls: 'stun:stun4.l.google.com:19302' },
  ],
};

export const CallProvider = ({ children }) => {
  const { user: authUser } = useAuthStore();

  // Call States: 'IDLE' | 'OUTGOING_RINGING' | 'INCOMING_RINGING' | 'CONNECTED' | 'ENDED'
  const [callState, setCallState] = useState('IDLE');
  const [callType, setCallType] = useState('video'); // 'video' | 'audio'
  const [callId, setCallId] = useState(null);
  const [otherUser, setOtherUser] = useState(null);

  // Streams
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);

  // Media Controls
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [callDuration, setCallDuration] = useState(0);

  // Remote Media States
  const [remoteMediaState, setRemoteMediaState] = useState({ audio: true, video: true });

  // ── Reactive socket state so consumers always get the live socket instance ──
  // socketRef holds the raw instance; socketState is exposed in context so
  // ChatContext / Navbar / ConnectionsPage re-render when the socket connects.
  const [socketState, setSocketState] = useState(null);

  // Refs
  const socketRef = useRef(null);
  const pcRef = useRef(null);
  const localStreamRef = useRef(null);
  const remoteStreamRef = useRef(null);
  const timerIntervalRef = useRef(null);
  const iceCandidatesQueue = useRef([]);
  const screenTrackRef = useRef(null);

  // Keep state refs up to date
  const callStateRef = useRef(callState);
  callStateRef.current = callState;
  const otherUserRef = useRef(otherUser);
  otherUserRef.current = otherUser;
  const callIdRef = useRef(callId);
  callIdRef.current = callId;

  const authUserRef = useRef(authUser);
  authUserRef.current = authUser;

  // ─── Initialize Socket ───────────────────────────────────────────────────────
  useEffect(() => {
    const socket = io(SOCKET_SERVER_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
    });
    socketRef.current = socket;

    const registerCurrentUser = () => {
      const user = authUserRef.current;
      const currentUserId = user?.id || user?._id;
      if (currentUserId) {
        socket.emit('user:register', {
          id: currentUserId,
          _id: currentUserId,
          name: user.name,
          avatar: user.avatar,
          role: user.role,
          branch: user.branch,
          isGuest: user.isGuest,
          skills: user.skills,
        });
      }
    };

    socket.on('connect', () => {
      console.log('[CallContext] Connected to signaling socket:', socket.id);
      registerCurrentUser();
      // Expose the live socket instance to all consumers reactively
      setSocketState(socket);
    });

    socket.on('disconnect', () => {
      setSocketState(null);
    });

    socket.on('reconnect', () => {
      console.log('[CallContext] Reconnected to signaling socket:', socket.id);
      registerCurrentUser();
      setSocketState(socket);
    });

    // Also expose immediately in case already connected (e.g. HMR / StrictMode)
    if (socket.connected) {
      setSocketState(socket);
      registerCurrentUser();
    }

    return () => {
      socket.disconnect();
      setSocketState(null);
    };
  }, []);

  // Re-register when authUser updates
  useEffect(() => {
    const currentUserId = authUser?.id || authUser?._id;
    if (socketRef.current && socketRef.current.connected && currentUserId) {
      socketRef.current.emit('user:register', {
        id: currentUserId,
        _id: currentUserId,
        name: authUser.name,
        avatar: authUser.avatar,
        role: authUser.role,
        branch: authUser.branch,
        isGuest: authUser.isGuest,
        skills: authUser.skills,
      });
    }
  }, [authUser]);

  // ─── Call Duration Timer ────────────────────────────────────────────────────
  useEffect(() => {
    if (callState === 'CONNECTED') {
      setCallDuration(0);
      timerIntervalRef.current = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    }
    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, [callState]);

  // ─── Clean Call State ────────────────────────────────────────────────────────
  const cleanupCall = useCallback(() => {
    stopSoundEffects();

    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }

    // Stop local media tracks
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }
    setLocalStream(null);

    // Stop screen share track if active
    if (screenTrackRef.current) {
      screenTrackRef.current.stop();
      screenTrackRef.current = null;
    }

    // Close PeerConnection
    if (pcRef.current) {
      pcRef.current.onicecandidate = null;
      pcRef.current.ontrack = null;
      pcRef.current.close();
      pcRef.current = null;
    }

    setRemoteStream(null);
    remoteStreamRef.current = null;
    iceCandidatesQueue.current = [];

    setCallState('IDLE');
    setCallId(null);
    setOtherUser(null);
    setIsMicMuted(false);
    setIsCameraOff(false);
    setIsScreenSharing(false);
    setIsMinimized(false);
    setCallDuration(0);
    setRemoteMediaState({ audio: true, video: true });
  }, []);

  // ─── WebRTC Peer Connection Setup ────────────────────────────────────────────
  const createPeerConnection = useCallback((peerUserId, currentCallId) => {
    const pc = new RTCPeerConnection(ICE_SERVERS);
    pcRef.current = pc;

    // Handle ICE candidates
    pc.onicecandidate = (event) => {
      if (event.candidate && socketRef.current) {
        socketRef.current.emit('webrtc:ice-candidate', {
          callId: currentCallId,
          toUserId: peerUserId,
          candidate: event.candidate,
        });
      }
    };

    // Handle incoming remote media tracks
    pc.ontrack = (event) => {
      console.log('[CallContext] Received remote track:', event.track.kind);
      if (event.streams && event.streams[0]) {
        setRemoteStream(event.streams[0]);
        remoteStreamRef.current = event.streams[0];
      } else {
        const stream = remoteStreamRef.current || new MediaStream();
        stream.addTrack(event.track);
        setRemoteStream(stream);
        remoteStreamRef.current = stream;
      }
    };

    // Attach local stream tracks
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => {
        pc.addTrack(track, localStreamRef.current);
      });
    }

    return pc;
  }, []);

  // ─── Setup Local Media ───────────────────────────────────────────────────────
  const setupLocalMedia = async (type = 'video') => {
    try {
      const constraints = {
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        video: type === 'video' ? {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user',
        } : false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      localStreamRef.current = stream;
      setLocalStream(stream);
      setIsCameraOff(type === 'audio');
      return stream;
    } catch (err) {
      console.error('[CallContext] Media device error:', err);
      toast.error('Unable to access camera or microphone. Please check permissions.');
      throw err;
    }
  };

  // ─── Initiate Outgoing Call ──────────────────────────────────────────────────
  const startCall = async (targetUser, type = 'video') => {
    if (!authUser) {
      return toast.error('Please sign in to make a call');
    }
    const currentUserId = authUser.id || authUser._id;
    const targetUserId = targetUser._id || targetUser.id;

    if (currentUserId === targetUserId) {
      return toast.error('You cannot call yourself');
    }

    try {
      setCallType(type);
      setOtherUser({
        id: targetUserId,
        name: targetUser.name,
        avatar: targetUser.avatar,
        branch: targetUser.branch,
        role: targetUser.role,
      });
      setCallState('OUTGOING_RINGING');

      // Request media permissions & stream
      const stream = await setupLocalMedia(type);

      // Play WhatsApp-style outgoing ringback tone
      playOutgoingRinging();

      // Emit call initiate
      socketRef.current.emit('call:initiate', {
        caller: {
          id: currentUserId,
          name: authUser.name || 'UniConnect Member',
          avatar: authUser.avatar,
          branch: authUser.branch,
          role: authUser.role,
        },
        receiverId: targetUserId,
        callType: type,
      });
    } catch (err) {
      cleanupCall();
    }
  };

  // ─── Accept Incoming Call ────────────────────────────────────────────────────
  const acceptCall = async () => {
    // Read from refs to avoid stale closure — state updates are async
    const currentCallId = callIdRef.current;
    const currentOtherUser = otherUserRef.current;
    if (!currentOtherUser || !currentCallId) return;

    try {
      stopSoundEffects();

      // Setup local media for answering
      await setupLocalMedia(callType);

      // Create peer connection as answerer
      createPeerConnection(currentOtherUser.id, currentCallId);

      const currentUserId = authUser?.id || authUser?._id;
      socketRef.current.emit('call:accept', {
        callId: currentCallId,
        callerId: currentOtherUser.id,
        receiver: {
          id: currentUserId,
          name: authUser?.name,
          avatar: authUser?.avatar,
        },
      });

      playCallConnected();
      setCallState('CONNECTED');
    } catch (err) {
      console.error('[CallContext] Failed to accept call:', err);
      rejectCall('Media error');
    }
  };

  // ─── Reject Incoming Call ────────────────────────────────────────────────────
  const rejectCall = (reason = 'Call declined') => {
    if (otherUser && callId && socketRef.current) {
      socketRef.current.emit('call:reject', {
        callId,
        callerId: otherUser.id,
        reason,
      });
    }
    cleanupCall();
  };

  // ─── End Active Call ─────────────────────────────────────────────────────────
  const endCall = () => {
    if (otherUser && socketRef.current) {
      socketRef.current.emit('call:end', {
        callId,
        toUserId: otherUser.id,
      });
    }
    playCallEnded();
    cleanupCall();
  };

  // ─── Mute / Unmute Audio ─────────────────────────────────────────────────────
  const toggleMute = () => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        const newMuted = !audioTrack.enabled;
        setIsMicMuted(newMuted);

        if (otherUser && socketRef.current) {
          socketRef.current.emit('call:media-toggle', {
            toUserId: otherUser.id,
            mediaType: 'audio',
            enabled: !newMuted,
          });
        }
      }
    }
  };

  // ─── Toggle Video Camera ─────────────────────────────────────────────────────
  const toggleCamera = async () => {
    if (localStreamRef.current) {
      let videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        const newCameraOff = !videoTrack.enabled;
        setIsCameraOff(newCameraOff);

        if (otherUser && socketRef.current) {
          socketRef.current.emit('call:media-toggle', {
            toUserId: otherUser.id,
            mediaType: 'video',
            enabled: !newCameraOff,
          });
        }
      } else {
        // If starting with audio-only, add camera track dynamically
        try {
          const videoStream = await navigator.mediaDevices.getUserMedia({ video: true });
          const newVideoTrack = videoStream.getVideoTracks()[0];
          localStreamRef.current.addTrack(newVideoTrack);
          if (pcRef.current) {
            pcRef.current.addTrack(newVideoTrack, localStreamRef.current);
          }
          // Update the localStream state so the PiP video element re-renders
          setLocalStream(new MediaStream(localStreamRef.current.getTracks()));
          setIsCameraOff(false);
          setCallType('video');
          // Notify remote peer that video is now enabled
          if (otherUser && socketRef.current) {
            socketRef.current.emit('call:media-toggle', {
              toUserId: otherUser.id,
              mediaType: 'video',
              enabled: true,
            });
          }
        } catch (err) {
          toast.error('Unable to enable camera');
        }
      }
    }
  };

  // ─── Screen Share ────────────────────────────────────────────────────────────
  const toggleScreenShare = async () => {
    if (!isScreenSharing) {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        const screenTrack = screenStream.getVideoTracks()[0];
        screenTrackRef.current = screenTrack;

        if (pcRef.current) {
          const senders = pcRef.current.getSenders();
          const videoSender = senders.find((s) => s.track && s.track.kind === 'video');
          if (videoSender) {
            videoSender.replaceTrack(screenTrack);
          } else {
            pcRef.current.addTrack(screenTrack, localStreamRef.current);
          }
        }

        screenTrack.onended = () => {
          stopScreenShare();
        };

        setIsScreenSharing(true);
        toast.success('Screen sharing active');
      } catch (err) {
        console.error('Screen share error:', err);
      }
    } else {
      stopScreenShare();
    }
  };

  const stopScreenShare = () => {
    if (screenTrackRef.current) {
      screenTrackRef.current.stop();
      screenTrackRef.current = null;
    }
    if (localStreamRef.current && pcRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      const senders = pcRef.current.getSenders();
      const videoSender = senders.find((s) => s.track && s.track.kind === 'video');
      if (videoSender && videoTrack) {
        videoSender.replaceTrack(videoTrack);
      }
    }
    setIsScreenSharing(false);
  };

  // ─── Toggle Minimize Modal ───────────────────────────────────────────────────
  const toggleMinimize = () => {
    setIsMinimized((prev) => !prev);
  };

  // ─── Socket Event Listeners ──────────────────────────────────────────────────
  useEffect(() => {
    // Use socketState (reactive) instead of socketRef.current (snapshot at mount)
    const socket = socketState;
    if (!socket) return;

    // Incoming Call
    socket.on('call:incoming', ({ callId: incomingCallId, caller, callType: incomingType }) => {
      console.log('[CallContext] Received incoming call:', incomingCallId, caller);
      if (callStateRef.current !== 'IDLE') {
        // Auto-busy if already in a call
        socket.emit('call:reject', {
          callId: incomingCallId,
          callerId: caller.id,
          reason: 'Busy in another call',
        });
        return;
      }

      setCallId(incomingCallId);
      setOtherUser(caller);
      setCallType(incomingType);
      setCallState('INCOMING_RINGING');
      playIncomingRingtone();
    });

    // Outgoing Ringing Confirmation
    socket.on('call:ringing', ({ callId: ringingCallId }) => {
      setCallId(ringingCallId);
    });

    // Receiver Accepted Call
    socket.on('call:accepted', async ({ callId: acceptedCallId, receiver }) => {
      console.log('[CallContext] Remote party accepted call:', acceptedCallId);
      stopSoundEffects();
      playCallConnected();
      setCallState('CONNECTED');

      // Create Offer as the Caller
      const targetUserId = otherUserRef.current?.id;
      const pc = createPeerConnection(targetUserId, acceptedCallId);

      try {
        const offer = await pc.createOffer({
          offerToReceiveAudio: true,
          offerToReceiveVideo: true,
        });
        await pc.setLocalDescription(offer);

        socket.emit('webrtc:offer', {
          callId: acceptedCallId,
          toUserId: targetUserId,
          offer,
        });
      } catch (err) {
        console.error('[CallContext] Error creating offer:', err);
      }
    });

    // Call Rejected
    socket.on('call:rejected', ({ reason }) => {
      toast.error(reason || 'Call was declined');
      playCallEnded();
      cleanupCall();
    });

    // Call Ended
    socket.on('call:ended', ({ reason }) => {
      toast(reason || 'Call ended', { icon: '📞' });
      playCallEnded();
      cleanupCall();
    });

    // User Unavailable / Busy
    socket.on('call:unavailable', ({ message }) => {
      toast.error(message || 'User is unavailable.');
      cleanupCall();
    });

    socket.on('call:busy', ({ message }) => {
      toast.error(message || 'User is currently busy.');
      cleanupCall();
    });

    // WebRTC Offer (Receiver handles Offer)
    socket.on('webrtc:offer', async ({ callId: rCallId, offer, fromUserId }) => {
      console.log('[CallContext] Handling WebRTC Offer from:', fromUserId);
      let pc = pcRef.current;
      if (!pc) {
        pc = createPeerConnection(fromUserId, rCallId);
      }

      try {
        await pc.setRemoteDescription(new RTCSessionDescription(offer));

        // Process queued ICE candidates
        while (iceCandidatesQueue.current.length > 0) {
          const candidate = iceCandidatesQueue.current.shift();
          await pc.addIceCandidate(new RTCIceCandidate(candidate));
        }

        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);

        socket.emit('webrtc:answer', {
          callId: rCallId,
          toUserId: fromUserId,
          answer,
        });
      } catch (err) {
        console.error('[CallContext] Error processing offer:', err);
      }
    });

    // WebRTC Answer (Caller handles Answer)
    socket.on('webrtc:answer', async ({ answer }) => {
      console.log('[CallContext] Handling WebRTC Answer');
      const pc = pcRef.current;
      if (pc) {
        try {
          await pc.setRemoteDescription(new RTCSessionDescription(answer));

          // Process queued ICE candidates
          while (iceCandidatesQueue.current.length > 0) {
            const candidate = iceCandidatesQueue.current.shift();
            await pc.addIceCandidate(new RTCIceCandidate(candidate));
          }
        } catch (err) {
          console.error('[CallContext] Error setting remote description:', err);
        }
      }
    });

    // WebRTC ICE Candidate
    socket.on('webrtc:ice-candidate', async ({ candidate }) => {
      const pc = pcRef.current;
      if (pc && pc.remoteDescription && pc.remoteDescription.type) {
        try {
          await pc.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (err) {
          console.error('[CallContext] Error adding ICE candidate:', err);
        }
      } else {
        iceCandidatesQueue.current.push(candidate);
      }
    });

    // Remote Media Toggle
    socket.on('call:media-toggle', ({ mediaType, enabled }) => {
      setRemoteMediaState((prev) => ({
        ...prev,
        [mediaType]: enabled,
      }));
    });

    return () => {
      socket.off('call:incoming');
      socket.off('call:ringing');
      socket.off('call:accepted');
      socket.off('call:rejected');
      socket.off('call:ended');
      socket.off('call:unavailable');
      socket.off('call:busy');
      socket.off('webrtc:offer');
      socket.off('webrtc:answer');
      socket.off('webrtc:ice-candidate');
      socket.off('call:media-toggle');
    };
  // socketState in deps ensures listeners are re-attached when socket reconnects
  }, [createPeerConnection, cleanupCall, socketState]);

  // Format Duration HH:MM:SS / MM:SS
  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    const formattedMins = String(mins).padStart(2, '0');
    const formattedSecs = String(secs).padStart(2, '0');
    return `${formattedMins}:${formattedSecs}`;
  };

  return (
    <CallContext.Provider
      value={{
        callState,
        callType,
        otherUser,
        localStream,
        remoteStream,
        isMicMuted,
        isCameraOff,
        isScreenSharing,
        isMinimized,
        callDuration,
        formatDuration,
        remoteMediaState,
        startCall,
        acceptCall,
        rejectCall,
        endCall,
        toggleMute,
        toggleCamera,
        toggleScreenShare,
        toggleMinimize,
        socket: socketState,
      }}
    >
      {children}
    </CallContext.Provider>
  );
};

export const useCall = () => {
  const context = useContext(CallContext);
  if (!context) {
    throw new Error('useCall must be used within a CallProvider');
  }
  return context;
};
