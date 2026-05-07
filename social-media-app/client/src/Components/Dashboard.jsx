import React, { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import './Dashboard.css';

const Dashboard = () => {
  const socket = useRef(null);
  const localVideo = useRef(null);
  const remoteVideo = useRef(null);
  const peer = useRef(null);
  const stream = useRef(null);

  const [onlineUsers, setOnlineUsers] = useState([]);
  const [callingUser, setCallingUser] = useState('');
  const [isMuted, setIsMuted] = useState(false);
  const [videoOff, setVideoOff] = useState(false);
  const [callOngoing, setCallOngoing] = useState(false);

  const username = localStorage.getItem('username');

  useEffect(() => {
    if (!username) return;

    socket.current = io('http://localhost:5000', {
      transports: ['websocket']
    });

    socket.current.emit('join', username);

    const fetchUsers = async () => {
      const res = await fetch('http://localhost:5000/api/online-users');
      const data = await res.json();
      setOnlineUsers(data.filter((u) => u !== username));
    };

    fetchUsers();
    const interval = setInterval(fetchUsers, 2000);

    socket.current.on('receiveCall', async ({ from, signal }) => {
      setCallingUser(from);
      await setupMedia();

      peer.current = new RTCPeerConnection();
      stream.current.getTracks().forEach(track => peer.current.addTrack(track, stream.current));
      peer.current.ontrack = e => remoteVideo.current.srcObject = e.streams[0];

      await peer.current.setRemoteDescription(new RTCSessionDescription(signal));
      const answer = await peer.current.createAnswer();
      await peer.current.setLocalDescription(answer);

      socket.current.emit('answerCall', { to: from, signal: answer });
      setCallOngoing(true);
    });

    socket.current.on('callAccepted', async (signal) => {
      await peer.current.setRemoteDescription(new RTCSessionDescription(signal));
      setCallOngoing(true);
    });

    return () => {
      socket.current.disconnect();
      clearInterval(interval);
    };
  }, [username]);

  const setupMedia = async () => {
    stream.current = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    localVideo.current.srcObject = stream.current;
  };

  const startCall = async (targetUser) => {
    await setupMedia();

    peer.current = new RTCPeerConnection();
    stream.current.getTracks().forEach(track => peer.current.addTrack(track, stream.current));

    peer.current.addEventListener('track', (event) => {
  if (remoteVideo.current) {
    remoteVideo.current.srcObject = event.streams[0];
  }
});

    const offer = await peer.current.createOffer();
    await peer.current.setLocalDescription(offer);

    socket.current.emit('callUser', {
      from: username,
      to: targetUser,
      signal: offer,
    });
    setCallingUser(targetUser);
  };

  const endCall = () => {
    if (peer.current) peer.current.close();
    if (stream.current) stream.current.getTracks().forEach(t => t.stop());
    localVideo.current.srcObject = null;
    remoteVideo.current.srcObject = null;
    setCallOngoing(false);
    setCallingUser('');
  };

  const toggleMute = () => {
    if (!stream.current) return;
    stream.current.getAudioTracks()[0].enabled = isMuted;
    setIsMuted(!isMuted);
  };

  const toggleCamera = () => {
    if (!stream.current) return;
    stream.current.getVideoTracks()[0].enabled = videoOff;
    setVideoOff(!videoOff);
  };

  return (
    <div className="dashboard-wrapper">
      <div className="online-sidebar">
        <h3>🟢 Online Users</h3>
        {onlineUsers.length === 0 ? (
          <p>No one online</p>
        ) : (
          <ul>
            {onlineUsers.map((user, idx) => (
              <li key={idx}>
                <span>{user}</span>
                <button onClick={() => startCall(user)}>📞</button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="video-call-section">
        <h2>📹 Video Call</h2>
        <div className="video-boxes">
          <video ref={localVideo} autoPlay muted className="video" />
          <video ref={remoteVideo} autoPlay className="video" />
        </div>

        <div className="video-controls-wrapper">
          {callOngoing ? (
            <div className="video-controls">
              <button onClick={endCall}>🔴 End</button>
              <button onClick={toggleMute}>{isMuted ? '🎤 Unmute' : '🔇 Mute'}</button>
              <button onClick={toggleCamera}>{videoOff ? '🎥 On' : '🎥 Off'}</button>
            </div>
          ) : (
            callingUser && <p>Calling {callingUser}...</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;