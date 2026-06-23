import { useEffect, useState, useRef } from "react";
import { io } from "socket.io-client";

const BASE = import.meta.env.VITE_API_URL || "";

export default function PatientDashboard() {
  const [queue, setQueue] = useState([]);
  const [currentToken, setCurrentToken] = useState(0);
  const [avgConsultTime, setAvgConsultTime] = useState(10);
  const [estimate, setEstimate] = useState(null);
  const [myToken, setMyToken] = useState(null);
  const [joining, setJoining] = useState(false);
  const [tab, setTab] = useState("queue"); // "queue" | "estimate"
  const [toast, setToast] = useState(null);
  const socketRef = useRef(null);

  const resumeCode = sessionStorage.getItem("resumeCode");
  const token = sessionStorage.getItem("token");
  const name = sessionStorage.getItem("name") || "Patient";

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  const fetchQueue = async () => {
    try {
      const res = await fetch(`${BASE}/api/queue/getQueue`, { headers: authHeaders });
      const data = await res.json();
      setQueue(data.queue || []);
      setCurrentToken(data.currentToken || 0);
      setAvgConsultTime(data.avgConsultTime || 10);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchEstimate = async () => {
    try {
      const res = await fetch(`${BASE}/api/queue/estimateTime`, { headers: authHeaders });
      const data = await res.json();
      setEstimate(data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchQueue();
    fetchEstimate();

    socketRef.current = io(BASE || window.location.origin);
    socketRef.current.on("queue_updated", (data) => {
      setQueue(data.queue || []);
      setCurrentToken(data.currentToken || 0);
      setAvgConsultTime(data.avgConsultTime || 10);
    });

    return () => socketRef.current?.disconnect();
  }, []);

  const handleJoinQueue = async () => {
    const storedName = sessionStorage.getItem("name");
    const storedMobile = sessionStorage.getItem("mobile");

    if (!storedName || !storedMobile) {
      showToast("Missing profile info. Please login again.", "error");
      return;
    }

    setJoining(true);
    try {
      const res = await fetch(`${BASE}/api/queue/addPatient`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ name: storedName, mobile: storedMobile }),
      });
      const data = await res.json();
      if (data.newpatient) {
        setMyToken(data.newpatient.tokenNumber);
        showToast(`Joined queue! Your token: #${data.newpatient.tokenNumber}`);
        fetchQueue();
        fetchEstimate();
      } else {
        showToast(data.message || "Could not join queue", "error");
      }
    } catch (e) {
      showToast("Network error", "error");
    } finally {
      setJoining(false);
    }
  };

  const myPosition = myToken
    ? queue.findIndex((p) => p.tokenNumber === myToken) + 1
    : null;
  const myWait = myPosition ? (myPosition - 1) * avgConsultTime : null;

  const logout = () => {
    sessionStorage.clear();
    window.location.href = "/";
  };

  return (
    <div className="min-h-screen bg-[#f8f9ff] relative overflow-hidden font-sans">
      {/* Background blobs */}
      <div className="fixed top-[-80px] left-[-80px] w-[340px] h-[340px] bg-pink-200 rounded-full blur-[80px] opacity-40 pointer-events-none z-0" />
      <div className="fixed bottom-[-60px] right-[-60px] w-[300px] h-[300px] bg-blue-200 rounded-full blur-[80px] opacity-40 pointer-events-none z-0" />
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[220px] h-[220px] bg-green-200 rounded-full blur-[80px] opacity-30 pointer-events-none z-0" />

      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-5 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl text-sm font-semibold shadow-lg transition-all ${
            toast.type === "error"
              ? "bg-red-500 text-white"
              : "bg-emerald-500 text-white"
          }`}
        >
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-5 py-4 bg-white/70 backdrop-blur-xl border-b border-white/80 shadow-sm">
        <span className="text-xl font-bold text-gray-900 tracking-tight">
          Queue<span className="text-sky-400">Cure</span>
        </span>
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-500 font-medium hidden sm:block">
            👤 {name}
          </span>
          <button
            onClick={logout}
            className="text-xs text-gray-400 hover:text-red-400 transition-colors font-medium border border-gray-200 rounded-xl px-3 py-1.5"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="relative z-10 max-w-lg mx-auto px-4 py-6 space-y-4">
        {/* My Token Card */}
        {myToken ? (
          <div className="bg-gradient-to-br from-sky-400 to-cyan-400 rounded-3xl p-6 text-white shadow-xl shadow-sky-200">
            <p className="text-xs font-semibold uppercase tracking-widest opacity-80 mb-1">
              Your Token
            </p>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-6xl font-black leading-none">#{myToken}</p>
                {myPosition && (
                  <p className="text-sm mt-2 opacity-90">
                    Position:{" "}
                    <span className="font-bold">
                      {myPosition === 1 ? "🎉 You're next!" : `#${myPosition} in line`}
                    </span>
                  </p>
                )}
              </div>
              {myWait !== null && myWait > 0 && (
                <div className="text-right">
                  <p className="text-3xl font-bold">{myWait}</p>
                  <p className="text-xs opacity-80">min wait</p>
                </div>
              )}
            </div>
            {currentToken > 0 && (
              <div className="mt-4 bg-white/20 rounded-2xl px-4 py-2 text-sm">
                🔔 Now serving: <span className="font-bold">Token #{currentToken}</span>
              </div>
            )}
          </div>
        ) : (
          /* Join Queue CTA */
          <div className="bg-white/85 backdrop-blur-xl rounded-3xl border border-white/90 shadow-lg p-6 text-center">
            <div className="text-5xl mb-3">🏥</div>
            <p className="font-bold text-gray-800 text-lg mb-1">Ready to visit?</p>
            <p className="text-sm text-gray-400 mb-5">
              Join the queue and we'll track your position in real time.
            </p>
            <button
              onClick={handleJoinQueue}
              disabled={joining}
              className="w-full bg-gradient-to-r from-sky-400 to-cyan-400 text-white py-3.5 rounded-2xl font-semibold text-sm hover:opacity-90 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-sky-200 transition-all duration-200 disabled:opacity-60"
            >
              {joining ? "Joining…" : "Join Queue"}
            </button>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 bg-white/60 backdrop-blur-xl rounded-2xl p-1 border border-white/80">
          {["queue", "estimate"].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                tab === t
                  ? "bg-white shadow text-sky-500"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              {t === "queue" ? "Live Queue" : "Wait Estimate"}
            </button>
          ))}
        </div>

        {/* Live Queue Tab */}
        {tab === "queue" && (
          <div className="bg-white/85 backdrop-blur-xl rounded-3xl border border-white/90 shadow-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <p className="font-bold text-gray-800 text-sm">Waiting Patients</p>
              <span className="text-xs bg-sky-50 text-sky-500 font-semibold px-2.5 py-1 rounded-full">
                {queue.length} waiting
              </span>
            </div>
            {queue.length === 0 ? (
              <div className="py-10 text-center">
                <div className="text-4xl mb-2">✅</div>
                <p className="text-sm text-gray-400 font-medium">Queue is empty</p>
              </div>
            ) : (
              <ul className="divide-y divide-gray-50">
                {queue.map((p, i) => (
                  <li
                    key={p._id}
                    className={`flex items-center gap-4 px-5 py-3.5 transition-colors ${
                      p.tokenNumber === myToken ? "bg-sky-50" : ""
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-sm shrink-0 ${
                        i === 0
                          ? "bg-gradient-to-br from-sky-400 to-cyan-400 text-white shadow-md shadow-sky-200"
                          : p.tokenNumber === myToken
                          ? "bg-sky-100 text-sky-600"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {p.tokenNumber}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate">
                        {p.name}
                        {p.tokenNumber === myToken && (
                          <span className="ml-2 text-[10px] bg-sky-100 text-sky-500 font-bold px-1.5 py-0.5 rounded-full">
                            You
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-gray-400">
                        ~{i * avgConsultTime} min wait
                      </p>
                    </div>
                    {i === 0 && (
                      <span className="text-[10px] bg-emerald-100 text-emerald-600 font-bold px-2 py-1 rounded-full shrink-0">
                        Next
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Estimate Tab */}
        {tab === "estimate" && estimate && (
          <div className="space-y-3">
            <div className="bg-white/85 backdrop-blur-xl rounded-3xl border border-white/90 shadow-lg p-6 text-center">
              <p className="text-xs font-semibold tracking-widest text-gray-400 uppercase mb-3">
                Total Wait Time
              </p>
              <p className="text-6xl font-black text-sky-500 leading-none">
                {estimate.estimatedTime}
              </p>
              <p className="text-sm text-gray-400 mt-1">minutes</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/85 backdrop-blur-xl rounded-2xl border border-white/90 shadow p-4 text-center">
                <p className="text-3xl font-black text-gray-800">
                  {estimate.countPatient}
                </p>
                <p className="text-xs text-gray-400 mt-1">Patients waiting</p>
              </div>
              <div className="bg-white/85 backdrop-blur-xl rounded-2xl border border-white/90 shadow p-4 text-center">
                <p className="text-3xl font-black text-gray-800">{avgConsultTime}</p>
                <p className="text-xs text-gray-400 mt-1">Min per patient</p>
              </div>
            </div>
          </div>
        )}
        {/* ...your existing dashboard content... */}

      {resumeCode && (
        <div className="mt-4 mx-4 p-3 rounded-xl bg-violet-50 border border-violet-200 text-center">
          <p className="text-[11px] text-gray-500 mb-1">Your Resume Code (save this!)</p>
          <p className="text-lg font-bold text-violet-600 tracking-wide">{resumeCode}</p>
          <p className="text-[10px] text-gray-400 mt-1">
            Use this with your mobile number to get back in if you close the browser
          </p>
        </div>
      )}
      </main>
    </div>
  );
}