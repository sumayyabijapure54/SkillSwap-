import { useState, useEffect, useCallback } from "react";
import { Calendar, dateFnsLocalizer } from "react-big-calendar";
import format from "date-fns/format";
import parse from "date-fns/parse";
import startOfWeek from "date-fns/startOfWeek";
import getDay from "date-fns/getDay";
import enUS from "date-fns/locale/en-US";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const locales = { "en-US": enUS };
const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { locale: enUS }),
  getDay,
  locales,
});

function Schedule() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [form, setForm] = useState({ learner: "", skill: "", startTime: "", endTime: "", notes: "" });

  const loadSessions = useCallback(() => {
    api.get("/sessions/mine").then((res) => setSessions(res.data));
  }, []);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const events = sessions.map((s) => ({
    id: s._id,
    title: `${s.skill} — ${s.status}`,
    start: new Date(s.startTime),
    end: new Date(s.endTime),
    resource: s,
  }));

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post("/sessions", form);
      setForm({ learner: "", skill: "", startTime: "", endTime: "", notes: "" });
      loadSessions();
    } catch (err) {
      alert(err.response?.data?.message || "Could not create session");
    }
  };

  const updateStatus = async (id, status) => {
    await api.put(`/sessions/${id}`, { status });
    loadSessions();
    setSelectedSession(null);
  };

  // A call can be joined from 5 minutes before start until the scheduled end time
  const canJoinCall = (session) => {
    const now = new Date();
    const start = new Date(session.startTime);
    const end = new Date(session.endTime);
    const joinWindowStart = new Date(start.getTime() - 5 * 60 * 1000);
    return now >= joinWindowStart && now <= end;
  };

  return (
    <div>
      <h2>Schedule a Session</h2>
      <form onSubmit={handleCreate}>
        <input
          placeholder="Learner user ID"
          value={form.learner}
          onChange={(e) => setForm({ ...form, learner: e.target.value })}
          required
        />
        <input
          placeholder="Skill (e.g. Guitar Basics)"
          value={form.skill}
          onChange={(e) => setForm({ ...form, skill: e.target.value })}
          required
        />
        <input
          type="datetime-local"
          value={form.startTime}
          onChange={(e) => setForm({ ...form, startTime: e.target.value })}
          required
        />
        <input
          type="datetime-local"
          value={form.endTime}
          onChange={(e) => setForm({ ...form, endTime: e.target.value })}
          required
        />
        <textarea
          placeholder="Notes (optional)"
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
        />
        <button type="submit">Book Session</button>
      </form>

      <h2>My Sessions</h2>
      <Calendar
        localizer={localizer}
        events={events}
        startAccessor="start"
        endAccessor="end"
        style={{ height: 500 }}
        onSelectEvent={(event) => setSelectedSession(event.resource)}
      />

      {selectedSession && (
        <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 16, marginTop: 16 }}>
          <h3>{selectedSession.skill}</h3>
          <p>Status: {selectedSession.status}</p>
          <p>
            {new Date(selectedSession.startTime).toLocaleString()} →{" "}
            {new Date(selectedSession.endTime).toLocaleString()}
          </p>

          {(() => {
            const isHost = selectedSession.host._id === user._id;
            const otherUserId = isHost ? selectedSession.learner._id : selectedSession.host._id;

            return (
              <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                {isHost && selectedSession.status === "pending" && (
                  <button onClick={() => updateStatus(selectedSession._id, "confirmed")}>Confirm</button>
                )}
                {selectedSession.status !== "cancelled" && selectedSession.status !== "completed" && (
                  <button onClick={() => updateStatus(selectedSession._id, "cancelled")}>Cancel</button>
                )}
                {selectedSession.status === "confirmed" && canJoinCall(selectedSession) && (
                  <Link to={`/video-call?with=${otherUserId}`}>
                    <button style={{ background: "#0f9d64", color: "white", border: "none" }}>
                      Join Call
                    </button>
                  </Link>
                )}
                {selectedSession.status === "confirmed" && !canJoinCall(selectedSession) && (
                  <span style={{ fontSize: 13, color: "#888", alignSelf: "center" }}>
                    Call opens 5 minutes before start time
                  </span>
                )}
              </div>
            );
          })()}

          <button style={{ marginTop: 12 }} onClick={() => setSelectedSession(null)}>Close</button>
        </div>
      )}
    </div>
  );
}

export default Schedule;