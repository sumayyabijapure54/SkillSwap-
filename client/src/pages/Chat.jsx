import { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";
import socket from "../socket";
import { useAuth } from "../context/AuthContext";

function Chat() {
  const { userId: otherUserId } = useParams(); // /chat/:userId
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const bottomRef = useRef();

  // Load history
  useEffect(() => {
    api.get(`/messages/${otherUserId}`).then((res) => setMessages(res.data));
  }, [otherUserId]);

  // Listen for incoming messages
  useEffect(() => {
    const handleReceive = (msg) => {
      if (msg.sender === otherUserId) {
        setMessages((prev) => [...prev, msg]);
      }
    };
    const handleSent = (msg) => setMessages((prev) => [...prev, msg]);

    socket.on("receive_message", handleReceive);
    socket.on("message_sent", handleSent);

    return () => {
      socket.off("receive_message", handleReceive);
      socket.off("message_sent", handleSent);
    };
  }, [otherUserId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    socket.emit("send_message", {
      sender: user._id,
      receiver: otherUserId,
      text,
    });
    setText("");
  };

  return (
    <div>
      <div style={{ height: "400px", overflowY: "auto", border: "1px solid #ccc" }}>
        {messages.map((m) => (
          <div key={m._id} style={{ textAlign: m.sender === user._id ? "right" : "left" }}>
            <p>{m.text}</p>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <form onSubmit={sendMessage}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message..." />
        <button type="submit">Send</button>
      </form>
    </div>
  );
}

export default Chat;