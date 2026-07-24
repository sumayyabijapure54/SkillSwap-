import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import Peer from "simple-peer";
import socket from "../socket";
import { useAuth } from "../context/AuthContext";

function VideoCall() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const prefilledUserId = searchParams.get("with") || "";

  const [stream, setStream] = useState(null);
  const [callerInfo, setCallerInfo] = useState(null);
  const [callAccepted, setCallAccepted] = useState(false);
  const [calling, setCalling] = useState(false);
  const [targetUserId, setTargetUserId] = useState(prefilledUserId);

  const myVideo = useRef();
  const otherVideo = useRef();
  const connectionRef = useRef();

  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ video: true, audio: true }).then((mediaStream) => {
      setStream(mediaStream);
      if (myVideo.current) myVideo.current.srcObject = mediaStream;
    });
  }, []);

  useEffect(() => {
    socket.on("incoming_call", ({ from, signalData, callerName }) => {
      setCallerInfo({ from, signalData, callerName });
    });

    socket.on("call_accepted", ({ signalData }) => {
      setCallAccepted(true);
      connectionRef.current.signal(signalData);
    });

    socket.on("call_rejected", () => {
      setCalling(false);
      alert("Call was rejected");
    });

    socket.on("call_ended", () => {
      endCall();
    });

    return () => {
      socket.off("incoming_call");
      socket.off("call_accepted");
      socket.off("call_rejected");
      socket.off("call_ended");
    };
  }, [stream]);

  const callUser = (id) => {
    const peer = new Peer({ initiator: true, trickle: false, stream });

    peer.on("signal", (signalData) => {
      socket.emit("call_user", {
        to: id,
        from: user._id,
        signalData,
        callerName: user.name,
      });
    });

    peer.on("stream", (remoteStream) => {
      if (otherVideo.current) otherVideo.current.srcObject = remoteStream;
    });

    connectionRef.current = peer;
    setCalling(true);
  };

  // Auto-initiate the call if we arrived here from a "Join Call" link and have a stream ready
  useEffect(() => {
    if (prefilledUserId && stream && !calling && !callAccepted) {
      callUser(prefilledUserId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefilledUserId, stream]);

  const answerCall = () => {
    setCallAccepted(true);
    const peer = new Peer({ initiator: false, trickle: false, stream });

    peer.on("signal", (signalData) => {
      socket.emit("answer_call", { to: callerInfo.from, signalData });
    });

    peer.on("stream", (remoteStream) => {
      if (otherVideo.current) otherVideo.current.srcObject = remoteStream;
    });

    peer.signal(callerInfo.signalData);
    connectionRef.current = peer;
  };

  const rejectCall = () => {
    socket.emit("reject_call", { to: callerInfo.from });
    setCallerInfo(null);
  };

  const endCall = () => {
    connectionRef.current?.destroy();
    setCallAccepted(false);
    setCalling(false);
    setCallerInfo(null);
  };

  return (
    <div>
      <div style={{ display: "flex", gap: "1rem" }}>
        <video playsInline muted ref={myVideo} autoPlay style={{ width: 300 }} />
        {callAccepted && <video playsInline ref={otherVideo} autoPlay style={{ width: 300 }} />}
      </div>

      {!calling && !callAccepted && (
        <div>
          <input
            placeholder="Enter user ID to call"
            value={targetUserId}
            onChange={(e) => setTargetUserId(e.target.value)}
          />
          <button onClick={() => callUser(targetUserId)}>Call</button>
        </div>
      )}

      {callerInfo && !callAccepted && (
        <div>
          <p>{callerInfo.callerName} is calling...</p>
          <button onClick={answerCall}>Answer</button>
          <button onClick={rejectCall}>Reject</button>
        </div>
      )}

      {(calling || callAccepted) && <button onClick={endCall}>End Call</button>}
    </div>
  );
}

export default VideoCall;