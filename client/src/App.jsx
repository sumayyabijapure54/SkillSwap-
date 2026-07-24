import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Chat from "./pages/Chat";
import VideoCall from "./pages/VideoCall";
import LiveMap from "./pages/LiveMap";
import Schedule from "./pages/Schedule";
import AIAssistant from "./pages/AIAssistant";

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/chat/:userId" element={<Chat />} />
        <Route path="/video-call" element={<VideoCall />} />
        <Route path="/live-map" element={<LiveMap />} />
        <Route path="/schedule" element={<Schedule />} />
        <Route path="/ai-assistant" element={<AIAssistant />} />
        
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}

export default App;