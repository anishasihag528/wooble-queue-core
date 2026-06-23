import { useEffect, useState, useRef } from "react";
import ResumeCodeLookup from "./ResumeCodeLookup";
import { io } from "socket.io-client";

const BASE = import.meta.env.VITE_API_URL || "";


export default function ReceptionistDashboard() {
  const [queue, setQueue] = useState([]);
  const [currentToken, setCurrentToken] = useState(0);
  const [avgConsultTime, setAvgConsultTime] = useState(10);
  const [records, setRecords] = useState({});
  const [mobileFilter, setMobileFilter] = useState("");
  const [tab, setTab] = useState("queue"); // "queue" | "records"
  const [calling, setCalling] = useState(false);
  const [toast, setToast] = useState(null);
  const socketRef = useRef(null);

  const token = sessionStorage.getItem("token");

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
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

  const fetchRecords = async (mobile = "") => {
    try {
      const url = mobile
        ? `${BASE}/api/queue/all-records?mobile=${encodeURIComponent(mobile)}`
        : `${BASE}/api/queue/all-records`;
      const res = await fetch(url, { headers: authHeaders });
      const data = await res.json();
      setRecords(data.grouped || {});
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchQueue();
    fetchRecords();

    socketRef.current = io(BASE || window.location.origin);
    socketRef.current.on("queue_updated", (data) => {
      setQueue(data.queue || []);
      setCurrentToken(data.currentToken || 0);
      setAvgConsultTime(data.avgConsultTime || 10);
    });

    return () => socketRef.current?.disconnect();
  }, []);

  const handleCallNext = async () => {
    setCalling(true);
    try {
      const res = await fetch(`${BASE}/api/queue/callNextPatient`, {
        method: "POST",
        headers: authHeaders,
      });
      const data = await res.json();
      if (data.completed) {
        showToast(`✅ Token #${data.completed.tokenNumber} — ${data.completed.name} completed`);
        fetchRecords(mobileFilter);
      } else {
        showToast(data.message || "Could not call next", "error");
      }
    } catch (e) {
      showToast("Network error", "error");
    } finally {
      setCalling(false);
    }
  };

  const handleRecordSearch = (e) => {
    e.preventDefault();
    fetchRecords(mobileFilter);
  };

  const logout = () => {
    sessionStorage.clear();
    window.location.href = "/";
  };

  const totalRecords = Object.values(records).reduce(
    (acc, g) => acc + g.patient.length,
    0
  );

  return (
    <div className="min-h-screen bg-[#f8f9ff] relative overflow-hidden font-sans">
      {/* Background blobs */}
      <div className="fixed top-[-80px] right-[-80px] w-[340px] h-[340px] bg-emerald-200 rounded-full blur-[80px] opacity-40 pointer-events-none z-0" />
      <div className="fixed bottom-[-60px] left-[-60px] w-[300px] h-[300px] bg-teal-200 rounded-full blur-[80px] opacity-40 pointer-events-none z-0" />
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[220px] h-[220px] bg-sky-200 rounded-full blur-[80px] opacity-30 pointer-events-none z-0" />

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
          <span className="ml-2 text-xs font-semibold bg-emerald-100 text-emerald-600 px-2 py-0.5 rounded-full align-middle">
            Reception
          </span>
        </span>
        <button
          onClick={logout}
          className="text-xs text-gray-400 hover:text-red-400 transition-colors font-medium border border-gray-200 rounded-xl px-3 py-1.5"
        >
          Logout
        </button>
      </header>

      <main className="relative z-10 max-w-2xl mx-auto px-4 py-6 space-y-4">
        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white/85 backdrop-blur-xl rounded-2xl border border-white/90 shadow p-4 text-center">
            <p className="text-3xl font-black text-gray-800">{queue.length}</p>
            <p className="text-[11px] text-gray-400 mt-0.5 font-medium">Waiting</p>
          </div>
          <div className="bg-gradient-to-br from-emerald-400 to-teal-400 rounded-2xl shadow-lg shadow-emerald-100 p-4 text-center">
            <p className="text-3xl font-black text-white">
              {currentToken || "—"}
            </p>
            <p className="text-[11px] text-white/80 mt-0.5 font-medium">Now serving</p>
          </div>
          <div className="bg-white/85 backdrop-blur-xl rounded-2xl border border-white/90 shadow p-4 text-center">
            <p className="text-3xl font-black text-gray-800">
              {queue.length * avgConsultTime}
            </p>
            <p className="text-[11px] text-gray-400 mt-0.5 font-medium">Min wait</p>
          </div>
        </div>

        {/* Call Next Button */}
        <button
          onClick={handleCallNext}
          disabled={calling || queue.length === 0}
          className="w-full bg-gradient-to-r from-emerald-400 to-teal-400 text-white py-4 rounded-2xl font-bold text-base hover:opacity-90 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-emerald-200 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-y-0 flex items-center justify-center gap-2"
        >
          {calling ? (
            <>
              <span className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin" />
              Processing…
            </>
          ) : queue.length === 0 ? (
            "Queue is empty"
          ) : (
            <>
              📢 Call Next Patient
              {queue[0] && (
                <span className="bg-white/20 text-white text-xs font-semibold px-2 py-0.5 rounded-full">
                  Token #{queue[0].tokenNumber}
                </span>
              )}
            </>
          )}
        </button>

        {/* Tabs */}
        <div className="flex gap-2 bg-white/60 backdrop-blur-xl rounded-2xl p-1 border border-white/80">
          {["queue", "records","lookup"].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                tab === t
                  ? "bg-white shadow text-emerald-600"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              {t === "queue" ? `Live Queue (${queue.length})` : t=="records"? `Records (${totalRecords})`:"Find Code"}
            </button>
          ))}
        </div>

        {/* Live Queue Tab */}
        {tab === "queue" && (
          <div className="bg-white/85 backdrop-blur-xl rounded-3xl border border-white/90 shadow-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100">
              <p className="font-bold text-gray-800 text-sm">Current Queue</p>
              <p className="text-xs text-gray-400 mt-0.5">
                Updates live via socket
              </p>
            </div>

            {queue.length === 0 ? (
              <div className="py-14 text-center">
                <div className="text-5xl mb-3">🎉</div>
                <p className="text-sm text-gray-500 font-semibold">
                  All patients seen!
                </p>
                <p className="text-xs text-gray-400 mt-1">Queue is currently empty</p>
              </div>
            ) : (
              <ul className="divide-y divide-gray-50">
                {queue.map((p, i) => (
                  <li
                    key={p._id}
                    className={`flex items-center gap-4 px-5 py-4 transition-colors ${
                      i === 0 ? "bg-emerald-50/60" : ""
                    }`}
                  >
                    {/* Token badge */}
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center font-black text-sm shrink-0 ${
                        i === 0
                          ? "bg-gradient-to-br from-emerald-400 to-teal-400 text-white shadow-md shadow-emerald-200"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {p.tokenNumber}
                    </div>

                    {/* Patient info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-gray-800 truncate">
                        {p.name}
                      </p>
                      <p className="text-xs text-gray-400">{p.mobile}</p>
                    </div>

                    {/* Position / wait */}
                    <div className="text-right shrink-0">
                      {i === 0 ? (
                        <span className="text-[11px] bg-emerald-100 text-emerald-600 font-bold px-2.5 py-1 rounded-full">
                          Next up
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400 font-medium">
                          ~{i * avgConsultTime} min
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Records Tab */}
        {tab === "records" && (
          <div className="space-y-4">
            {/* Search */}
            <div className="bg-white/85 backdrop-blur-xl rounded-2xl border border-white/90 shadow p-4">
              <form onSubmit={handleRecordSearch} className="flex gap-2">
                <input
                  type="tel"
                  value={mobileFilter}
                  onChange={(e) => setMobileFilter(e.target.value)}
                  placeholder="Search by mobile…"
                  className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-800 outline-none focus:border-emerald-400 focus:bg-white transition-colors bg-slate-50"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-gradient-to-r from-emerald-400 to-teal-400 text-white rounded-xl text-sm font-semibold hover:opacity-90 transition-all"
                >
                  Search
                </button>
                {mobileFilter && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileFilter("");
                      fetchRecords("");
                    }}
                    className="px-3 py-2.5 text-gray-400 hover:text-gray-600 rounded-xl border border-gray-200 text-sm transition-colors"
                  >
                    ✕
                  </button>
                )}
              </form>
            </div>

            {/* Grouped Records */}
            {Object.keys(records).length === 0 ? (
              <div className="bg-white/85 backdrop-blur-xl rounded-3xl border border-white/90 shadow-lg py-14 text-center">
                <div className="text-4xl mb-2">📋</div>
                <p className="text-sm text-gray-400 font-medium">No records found</p>
              </div>
            ) : (
              Object.entries(records)
                .sort(([a], [b]) => b.localeCompare(a))
                .map(([key, group]) => (
                  <div
                    key={key}
                    className="bg-white/85 backdrop-blur-xl rounded-3xl border border-white/90 shadow-lg overflow-hidden"
                  >
                    {/* Month header */}
                    <div className="px-5 py-3 bg-gradient-to-r from-slate-50 to-gray-50 border-b border-gray-100 flex items-center justify-between">
                      <p className="text-sm font-bold text-gray-700">
                        {group.label}
                      </p>
                      <span className="text-xs bg-gray-200 text-gray-600 font-semibold px-2.5 py-0.5 rounded-full">
                        {group.patient.length} visits
                      </span>
                    </div>

                    <ul className="divide-y divide-gray-50">
                      {group.patient.map((p) => {
                        const date = new Date(p.completedAt || p.createdAt);
                        return (
                          <li
                            key={p._id}
                            className="flex items-center gap-4 px-5 py-3.5"
                          >
                            <div className="w-10 h-10 rounded-2xl bg-gray-100 flex items-center justify-center font-bold text-gray-500 text-sm shrink-0">
                              #{p.tokenNumber}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-gray-800 truncate">
                                {p.name}
                              </p>
                              <p className="text-xs text-gray-400">{p.mobile}</p>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="text-xs font-medium text-gray-500">
                                {date.toLocaleDateString("en-IN", {
                                  day: "numeric",
                                  month: "short",
                                })}
                              </p>
                              <p className="text-[10px] text-gray-400">
                                {date.toLocaleTimeString("en-IN", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </p>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))
            )}
          </div>
        )}
        {/* Lookup Tab */}
        {tab === "lookup" && <ResumeCodeLookup />}
      </main>
    </div>
  );
}