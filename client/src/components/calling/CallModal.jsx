import { useEffect, useRef, useState } from 'react';
import { useCall } from '../../context/CallContext';
import { getAvatarUrl } from '../../utils/mediaUrl';
import {
  Phone, PhoneOff, Video, VideoOff, Mic, MicOff,
  ScreenShare, Minimize2, Maximize2, Shield, Radio, Volume2, User
} from 'lucide-react';
import './CallModal.css';

export default function CallModal() {
  const {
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
    acceptCall,
    rejectCall,
    endCall,
    toggleMute,
    toggleCamera,
    toggleScreenShare,
    toggleMinimize,
  } = useCall();

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const remoteAudioRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Attach local stream to local video element
  useEffect(() => {
    if (localVideoRef.current && localStream && !isCameraOff) {
      localVideoRef.current.srcObject = localStream;
      localVideoRef.current.play().catch(() => {});
    }
  }, [localStream, callState, isCameraOff]);

  // Attach remote stream to remote video element when video is on
  useEffect(() => {
    if (remoteVideoRef.current && remoteStream && remoteMediaState.video) {
      remoteVideoRef.current.srcObject = remoteStream;
      remoteVideoRef.current.play().catch(() => {});
    }
  }, [remoteStream, callState, remoteMediaState.video]);

  // Attach remote stream to dedicated audio element (ensures sound always plays)
  useEffect(() => {
    if (remoteAudioRef.current && remoteStream) {
      remoteAudioRef.current.srcObject = remoteStream;
      remoteAudioRef.current.play().catch(() => {});
    }
  }, [remoteStream, callState]);

  if (callState === 'IDLE') return null;

  const initials = otherUser?.name
    ? otherUser.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  const avatarUrl = getAvatarUrl(otherUser?.avatar);

  // ═══════════════════════════════════════════════════════════════════════════
  // 1. MINIMIZED FLOATING WIDGET
  // ═══════════════════════════════════════════════════════════════════════════
  if (isMinimized && callState === 'CONNECTED') {
    return (
      <div className="call-minimized-bubble glass-card">
        {/* Dedicated audio element keeps stream playing while minimized */}
        <audio ref={remoteAudioRef} autoPlay playsInline style={{ display: 'none' }} />
        <div className="minimized-info">
          {avatarUrl ? (
            <img src={avatarUrl} alt={otherUser.name} className="minimized-avatar" />
          ) : (
            <div className="minimized-avatar-placeholder">{initials}</div>
          )}
          <div className="minimized-text">
            <span className="minimized-name">{otherUser?.name || 'UniConnect Call'}</span>
            <span className="minimized-timer">
              <Radio size={10} className="pulse-dot-green" /> {formatDuration(callDuration)}
            </span>
          </div>
        </div>

        <div className="minimized-actions">
          <button
            className={`minimized-btn ${isMicMuted ? 'muted' : ''}`}
            onClick={toggleMute}
            title={isMicMuted ? 'Unmute' : 'Mute'}
          >
            {isMicMuted ? <MicOff size={14} /> : <Mic size={14} />}
          </button>
          <button
            className="minimized-btn expand-btn"
            onClick={toggleMinimize}
            title="Expand Call"
          >
            <Maximize2 size={14} />
          </button>
          <button
            className="minimized-btn end-btn"
            onClick={endCall}
            title="End Call"
          >
            <PhoneOff size={14} />
          </button>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. INCOMING CALL SCREEN
  // ═══════════════════════════════════════════════════════════════════════════
  if (callState === 'INCOMING_RINGING') {
    return (
      <div className="call-overlay-backdrop">
        <div className="call-card incoming-card glass-card">
          {/* Animated Pulsing Radar Rings */}
          <div className="caller-avatar-container">
            <div className="radar-pulse pulse-1"></div>
            <div className="radar-pulse pulse-2"></div>
            <div className="radar-pulse pulse-3"></div>

            {avatarUrl ? (
              <img src={avatarUrl} alt={otherUser?.name} className="call-main-avatar" />
            ) : (
              <div className="call-main-avatar-placeholder">{initials}</div>
            )}
          </div>

          <div className="call-header-info">
            <div className="incoming-badge">
              <span className="live-dot"></span>
              Incoming {callType === 'video' ? 'Video' : 'Voice'} Call
            </div>
            <h2 className="caller-name">{otherUser?.name || 'UniConnect Member'}</h2>
            <p className="caller-sub">
              {otherUser?.role && <span className="caller-role">{otherUser.role}</span>}
              {otherUser?.branch && <span> · {otherUser.branch}</span>}
            </p>
            <div className="call-encryption-tag">
              <Shield size={12} /> End-to-End P2P Encrypted
            </div>
          </div>

          {/* Action Buttons */}
          <div className="incoming-actions">
            <button className="call-action-btn decline-btn" onClick={() => rejectCall('Call declined')}>
              <div className="btn-icon-wrap">
                <PhoneOff size={24} />
              </div>
              <span>Decline</span>
            </button>

            <button className="call-action-btn accept-btn" onClick={acceptCall}>
              <div className="btn-icon-wrap accept-pulse">
                {callType === 'video' ? <Video size={24} /> : <Phone size={24} />}
              </div>
              <span>Accept</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. OUTGOING RINGING SCREEN
  // ═══════════════════════════════════════════════════════════════════════════
  if (callState === 'OUTGOING_RINGING') {
    return (
      <div className="call-overlay-backdrop">
        <div className="call-card outgoing-card glass-card">
          <div className="caller-avatar-container">
            <div className="radar-pulse pulse-1"></div>
            <div className="radar-pulse pulse-2"></div>

            {avatarUrl ? (
              <img src={avatarUrl} alt={otherUser?.name} className="call-main-avatar" />
            ) : (
              <div className="call-main-avatar-placeholder">{initials}</div>
            )}
          </div>

          <div className="call-header-info">
            <div className="outgoing-badge">
              <Radio size={13} className="spin-icon" /> Calling {otherUser?.name}...
            </div>
            <h2 className="caller-name">{otherUser?.name || 'Connecting'}</h2>
            <p className="caller-sub">
              {callType === 'video' ? 'Video Call' : 'Voice Call'} · Ringing
            </p>
            <div className="call-sound-wave">
              <span></span><span></span><span></span><span></span><span></span>
            </div>
          </div>

          <div className="outgoing-actions">
            <button className="call-action-btn decline-btn" onClick={endCall}>
              <div className="btn-icon-wrap">
                <PhoneOff size={24} />
              </div>
              <span>Cancel</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. ACTIVE CONNECTED CALL SCREEN
  // ═══════════════════════════════════════════════════════════════════════════
  return (
    <div className={`call-overlay-backdrop ${isFullscreen ? 'fullscreen-mode' : ''}`}>
      <div className="active-call-container glass-card">
        {/* Dedicated audio element ensures remote audio always plays regardless of video mode */}
        <audio ref={remoteAudioRef} autoPlay playsInline style={{ display: 'none' }} />

        {/* Top Floating Bar */}
        <div className="active-call-topbar">
          <div className="peer-badge">
            {avatarUrl ? (
              <img src={avatarUrl} alt={otherUser?.name} className="peer-thumb" />
            ) : (
              <div className="peer-thumb-ph">{initials}</div>
            )}
            <div>
              <div className="peer-name">{otherUser?.name || 'UniConnect Call'}</div>
              <div className="call-p2p-status">
                <Shield size={11} color="#34d399" /> P2P WebRTC Secure
              </div>
            </div>
          </div>

          <div className="call-timer-badge">
            <span className="live-dot-green"></span>
            {formatDuration(callDuration)}
          </div>

          <div className="topbar-controls">
            <button
              className="topbar-btn"
              onClick={toggleMinimize}
              title="Minimize (Picture in Picture)"
            >
              <Minimize2 size={16} />
            </button>
            <button
              className="topbar-btn"
              onClick={() => setIsFullscreen(!isFullscreen)}
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            >
              <Maximize2 size={16} />
            </button>
          </div>
        </div>

        {/* Center Media View */}
        <div className="active-call-view">
          {callType === 'video' ? (
            <div className="video-stream-stage">
              {/* Remote Video Stream */}
              {remoteStream && remoteMediaState.video ? (
                <video
                  ref={remoteVideoRef}
                  autoPlay
                  playsInline
                  className="remote-video-feed"
                />
              ) : (
                <div className="video-placeholder-feed">
                  <div className="placeholder-avatar-wrap">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt={otherUser?.name} className="large-avatar" />
                    ) : (
                      <div className="large-avatar-ph">{initials}</div>
                    )}
                    <p className="placeholder-sub">
                      {!remoteMediaState.video ? 'Camera is turned off' : 'Waiting for video stream...'}
                    </p>
                  </div>
                </div>
              )}

              {/* Local PiP Video Stream */}
              <div className="local-video-pip glass-card">
                {!isCameraOff && localStream ? (
                  <video
                    ref={localVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className="local-video-feed"
                  />
                ) : (
                  <div className="local-video-off-ph">
                    <User size={20} />
                    <span>Camera Off</span>
                  </div>
                )}
                <span className="pip-label">You {isMicMuted && '(Muted)'}</span>
              </div>
            </div>
          ) : (
            /* Audio Mode View */
            <div className="audio-stream-stage">
              <div className="audio-visualizer-wrap">
                <div className="audio-wave wave-3"></div>
                <div className="audio-wave wave-2"></div>
                <div className="audio-wave wave-1"></div>

                {avatarUrl ? (
                  <img src={avatarUrl} alt={otherUser?.name} className="audio-main-avatar" />
                ) : (
                  <div className="audio-main-avatar-ph">{initials}</div>
                )}
              </div>

              <h3 className="audio-peer-title">{otherUser?.name}</h3>
              <p className="audio-peer-subtitle">
                <Volume2 size={15} color="#38bdf8" /> Voice Call Active · {formatDuration(callDuration)}
              </p>

              {/* Mute Indicators */}
              <div className="audio-status-indicators">
                {isMicMuted && <span className="status-pill warn">You are muted</span>}
                {!remoteMediaState.audio && <span className="status-pill warn">Partner muted</span>}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Control Deck (WhatsApp Style Glass Deck) */}
        <div className="call-bottom-deck">
          {/* Mute Mic */}
          <button
            className={`deck-btn ${isMicMuted ? 'deck-btn-danger' : 'deck-btn-normal'}`}
            onClick={toggleMute}
            title={isMicMuted ? 'Unmute Microphone' : 'Mute Microphone'}
          >
            {isMicMuted ? <MicOff size={20} /> : <Mic size={20} />}
          </button>

          {/* Toggle Video Camera */}
          <button
            className={`deck-btn ${isCameraOff ? 'deck-btn-muted' : 'deck-btn-normal'}`}
            onClick={toggleCamera}
            title={isCameraOff ? 'Turn Camera On' : 'Turn Camera Off'}
          >
            {isCameraOff ? <VideoOff size={20} /> : <Video size={20} />}
          </button>

          {/* Screen Share */}
          <button
            className={`deck-btn ${isScreenSharing ? 'deck-btn-active' : 'deck-btn-normal'}`}
            onClick={toggleScreenShare}
            title={isScreenSharing ? 'Stop Screen Share' : 'Share Screen'}
          >
            <ScreenShare size={20} />
          </button>

          {/* End Call Button (WhatsApp Red Circular Button) */}
          <button
            className="deck-btn deck-btn-end"
            onClick={endCall}
            title="End Call"
          >
            <PhoneOff size={22} />
          </button>
        </div>
      </div>
    </div>
  );
}
