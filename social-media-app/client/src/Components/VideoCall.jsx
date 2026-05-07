import React, { useEffect, useRef, useState } from 'react';
import Peer from 'simple-peer';
import { io } from 'socket.io-client';
import './VideoCall.css';

const socket = io('http://localhost:5000'); // Backend must support socket.io

const VideoCall = () => {
  const [stream, setStream] = useState(null);
  const [receivingCall, setReceivingCall] = useState(false);
  const [caller, setCaller] = useState('');
  const [callerSignal, setCallerSignal] = useState(null);
  const [callAccepted, setCallAccepted] = useState(false);
  const [callEnded, setCallEnded] = useState(false);

  const myVideo = useRef();
  const userVideo = useRef();
  const connectionRef = useRef();

  const username = localStorage.getItem('username');

  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ video: true, audio: true }).then((currentStream) => {
      setStream(currentStream);
      if (myVideo.current) {
        myVideo.current.srcObject = currentStream;
      }
    });

    socket.emit('join', username);

    socket.on('callUser', (data) => {
      setReceivingCall(true);
      setCaller(data.from);
      setCallerSignal(data.signal);
    });
  }, [username]);

  const callUser = (targetUsername) => {
    const peer = new Peer({
      initiator: true,
      trickle: false,
      stream: stream,
    });

    peer.on('signal', (signal) => {
      socket.emit('callUser', {
        userToCall: targetUsername,
        signalData: signal,
        from: username,
      });
    });

    peer.on('stream', (currentStream) => {
      if (userVideo.current) {
        userVideo.current.srcObject = currentStream;
      }
    });

    socket.on('callAccepted', (signal) => {
      setCallAccepted(true);
      peer.signal(signal);
    });

    connectionRef.current = peer;
  };

  const answerCall = () => {
    setCallAccepted(true);
    const peer = new Peer({
      initiator: false,
      trickle: false,
      stream: stream,
    });

    peer.on('signal', (signal) => {
      socket.emit('answerCall', { signal, to: caller });
    });

    peer.on('stream', (currentStream) => {
      if (userVideo.current) {
        userVideo.current.srcObject = currentStream;
      }
    });

    peer.signal(callerSignal);
    connectionRef.current = peer;
  };

  const leaveCall = () => {
    setCallEnded(true);
    connectionRef.current.destroy();
    window.location.reload(); // or navigate somewhere
  };

  return (
    <div className="video-call-container">
      <div className="video-wrapper">
        {stream && <video playsInline muted ref={myVideo} autoPlay className="video" />}
        {callAccepted && !callEnded && <video playsInline ref={userVideo} autoPlay className="video" />}
      </div>

      <div className="controls">
        {!callAccepted && (
          <input
            placeholder="Enter username to call"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                callUser(e.target.value);
              }
            }}
          />
        )}

        {receivingCall && !callAccepted && (
          <div>
            <h4>📞 {caller} is calling...</h4>
            <button onClick={answerCall}>Accept</button>
          </div>
        )}

        {callAccepted && !callEnded && (
          <button onClick={leaveCall}>Hang Up</button>
        )}
      </div>
    </div>
  );
};

export default VideoCall;
