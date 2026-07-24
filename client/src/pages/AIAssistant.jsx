import { useState, useEffect, useRef } from "react";
import api from "../api/axios";

function AIAssistant() {
  const [query, setQuery] = useState("");
  const [conversation, setConversation] = useState([]); // {role, text}
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    api.get("/ai/history").then((res) => {
      const history = res.data
        .slice()
        .reverse()
        .flatMap((h) => [
          { role: "user", text: h.query },
          { role: "ai", text: h.response },
        ]);
      setConversation(history);
    });
  }, []);

  const handleAsk = async (e) => {
    e?.preventDefault();
    if (!query.trim()) return;

    const userMessage = { role: "user", text: query };
    setConversation((prev) => [...prev, userMessage]);
    setLoading(true);
    setQuery("");

    try {
      const res = await api.post("/ai/ask", { query: userMessage.text });
      setConversation((prev) => [...prev, { role: "ai", text: res.data.response }]);
    } catch (err) {
      setConversation((prev) => [...prev, { role: "ai", text: "Sorry, something went wrong." }]);
    } finally {
      setLoading(false);
    }
  };

  // Optional: speech-to-text input
  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition not supported in this browser");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.onresult = (event) => {
      setQuery(event.results[0][0].transcript);
    };
    recognition.onend = () => setListening(false);
    recognition.start();
    recognitionRef.current = recognition;
    setListening(true);
  };

  // Optional: text-to-speech for AI responses
  const speak = (text) => {
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div>
      <h2>AI Study Assistant</h2>
      <div style={{ height: 400, overflowY: "auto", border: "1px solid #ccc", padding: "1rem" }}>
        {conversation.map((msg, i) => (
          <div key={i} style={{ textAlign: msg.role === "user" ? "right" : "left", marginBottom: 8 }}>
            <p>
              <strong>{msg.role === "user" ? "You" : "AI"}:</strong> {msg.text}
              {msg.role === "ai" && (
                <button onClick={() => speak(msg.text)} style={{ marginLeft: 8 }}>
                  🔊
                </button>
              )}
            </p>
          </div>
        ))}
        {loading && <p><em>AI is thinking...</em></p>}
      </div>

      <form onSubmit={handleAsk}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask a study question..."
        />
        <button type="button" onClick={startListening} disabled={listening}>
          {listening ? "Listening..." : "🎤"}
        </button>
        <button type="submit" disabled={loading}>Ask</button>
      </form>
    </div>
  );
}

export default AIAssistant;