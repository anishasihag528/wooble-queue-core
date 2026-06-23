import { useState } from "react";
const BASE = import.meta.env.VITE_API_URL || "";


function ResumeCodeLookup() {
  const [searchMobile, setSearchMobile] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  

  const handleLookup = async () => {
    setError("");
    setResult(null);
    if (!searchMobile.trim()) return setError("Enter mobile number");

    try {
      const token = sessionStorage.getItem("token");
      const res = await fetch(`${BASE}/api/auth/receptionist/lookup-resume-code`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ mobile: searchMobile }),
      });
      const data = await res.json();
      if (res.ok) {
        setResult(data);
      } else {
        setError(data.message || "Patient not found");
      }
    } catch {
      setError("Something went wrong");
    }
  };

  return (
    <div className="p-4 rounded-2xl bg-white border border-gray-200 max-w-sm">
      <p className="text-sm font-semibold text-gray-700 mb-3">Find Patient Resume Code</p>
      <div className="flex gap-2 mb-3">
        <input
          type="tel"
          value={searchMobile}
          onChange={(e) => setSearchMobile(e.target.value)}
          placeholder="Patient mobile number"
          className="flex-1 px-3 py-2 rounded-xl border-[1.5px] border-gray-200 text-sm outline-none focus:border-violet-400"
        />
        <button
          onClick={handleLookup}
          className="px-4 py-2 rounded-xl bg-violet-400 text-white text-sm font-semibold hover:opacity-90"
        >
          Search
        </button>
      </div>

      {error && <p className="text-xs text-red-500">{error}</p>}

      {result && (
        <div className="mt-2 p-3 rounded-xl bg-violet-50 border border-violet-200 text-center">
          <p className="text-xs text-gray-500">{result.name}</p>
          <p className="text-lg font-bold text-violet-600 tracking-wide">{result.resumeCode}</p>
        </div>
      )}
    </div>
  );
}

export default ResumeCodeLookup;