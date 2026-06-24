import { useState } from "react";
import axios from "axios";
const BASE = import.meta.env.VITE_API_URL || "";

export default function Login(){
    const [role, setRole] = useState(null);
    const [name, setName] = useState("");
    const [mobile, setMobile] = useState("");
    const [clinicKey, setClinicKey] = useState("");
    const [resumeCode, setResumeCode] = useState("");



   const handlePatientLogin = async () => {
  if (!name.trim() || !mobile.trim()) return alert("Enter name and mobile");
  try {
    const res = await fetch(`${BASE}/api/auth/patient/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, mobile }),
    });
    const data = await res.json();
    if (data.token) {
      sessionStorage.setItem("token", data.token);
      sessionStorage.setItem("role", "patient");
      sessionStorage.setItem("name", data.name);
      sessionStorage.setItem("mobile", mobile);
      sessionStorage.setItem("resumeCode", data.resumeCode);
      window.location.href = "/patient";
    } else {
      alert(data.message || "Login failed");
    }
  } catch (err) {
    console.log(err);
    alert("Something went wrong. Try again.");
  }
   }; 

    const handleClinicLogin = async () => {
      if (!clinicKey) return alert("Enter clinic key");
      try{
        const res = await axios.post(`${BASE}/api/auth/receptionist/login`,{clinicKey});

        const data = await res.data;
        if(data.token){
            sessionStorage.setItem("token", data.token);
            sessionStorage.setItem("role", "receptionist");
            window.location.href = "/receptionist";       
         }else{
            alert(data.message || "Invalid clinic Key");
         }
      }
      catch(err){
        alert("InValid clinick key try again...")
      }
    };
    const handleResume = async () => {
       if (!resumeCode.trim() || !mobile.trim()) return alert("Enter resume code and mobile number");
       try {
            const res = await fetch(`${BASE}/api/auth/patient/resume`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ resumeCode, mobile }),
            });
            const data = await res.json();
            if (data.token) {
                sessionStorage.setItem("token", data.token);
                sessionStorage.setItem("role", "patient");
                sessionStorage.setItem("name", data.name);
                sessionStorage.setItem("mobile", mobile);
                sessionStorage.setItem("resumeCode", data.resumeCode); 
                window.location.href = "/patient";
            } else {
                alert(data.message || "Invalid code or mobile number");
            }
        } catch {
            alert("Something went wrong. Try again.");
        }
    };

    return (
        <div className= "min-h-screen bg-[#f8f9ff] flex items-center justify-center px-4 py-10 relative overflow-hidden">
            {/* Background blobs */}
            <div className = "fixed top-[-80px] left-[-80px] w-[340px] h-[340px] bg-pink-200 rounded-full blur-[80px] opacity-50 pointer-events-none z-0"/>
            <div className= "fixed bottom-[-60px] right-[-60px] w-[300px] h-[300px] bg-blue-200 rounded-full blur-[80px] opacity-50 pointer-events-none z-0"/>
            <div className= "fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[220px] h-[220px] bg-green-200 rounded-full blur-[80px] opacity-40 pointer-events-none z-0"/>

            {/* Card */}
            <div className= " relative z-10 w-full max-w-md bg-white/85 backdrop-blur-xl rounded-3xl shodow-2xl border border-white/90 px-9 py-10">
                 
                 {/* name */}
                 <div className = " flex items-center justify-center gap-3 mb-1" >
                     <span className="text-2xl font-bold text-gray-900 tracking-tight">
                        Queue<span className="text-sky-400">Cure</span>
                     </span>
                 </div>
                 <p className= " text-center text-xs text-gray-400 mb-7">Smart clinic queue management</p>

                 {/* role selector*/}
                 <p className="text-center text-[11px] font-semibold tracking-widest text-gray-400 uppercase mb-3">
                    I am a
                 </p>

                 <div className="flex gap-3 mb-7">
                    {/* patient card*/}
                    <button
                    onClick={()=>{setRole("patient")}}
                    className={`flex-1 py-4 px-3 rounded-2xl border-2 text-center transition-all duration-200 hover:-translate-y-1 hover:shadow-md ${role ==="patient" ? "border-sky-400 bg-sky-50": "border-transparent bg-slate-50 hover:bg-sky-50/50"}`}>
                        <div className="text-3xl mb-1">👤</div>
                        <div className="text-sm font-semibold text-gray-500">Patient</div>
                        <div className="text-[11px] text-gray-400 mt-0.5">Register with Mobile</div>
                    </button>

                    {/* Receptionist card*/}
                    <button
                    onClick={()=>{setRole("receptionist")}}
                    className={`flex-1 py-4 px-3 rounded-2xl border-2 text-center trasition-all duration-200 hover:-translate-y-1 hover:shadow-md ${role ==="receptionist" ? "border-emerald-400 bg-emerald-50": "border-transparent bg-slate-50 hover:bg-emerald-50/50"}`}>
                        <div className="text-3xl mb-1">💼</div>
                        <div className="text-sm font-semibold text-gray-500">Receptionist</div>
                        <div className="text-[11px] text-gray-400 mt-0.5">Login with clinic key</div>
                    </button>
                    {/* Resume card*/}
                    <button
                        onClick={()=>{setRole("resume")}}
                        className={`flex-1 py-4 px-3 rounded-2xl border-2 text-center transition-all duration-200 hover:-translate-y-1 hover:shadow-md ${role ==="resume" ? "border-violet-400 bg-violet-50": "border-transparent bg-slate-50 hover:bg-violet-50/50"}`}>
                        <div className="text-3xl mb-1">🔑</div>
                        <div className="text-sm font-semibold text-gray-500">Resume</div>
                        <div className="text-[11px] text-gray-400 mt-0.5">Have a code?</div>
                    </button>
                 </div>

                 {/* --PATIENT STEP 1 --*/}
                {role === "patient" && (
                    <div className="animate-fadeUp">
                        <div className="mb-4">
                            <label className="block text-sm font-semibold text-gray-500 mb-1.5">Full name</label>
                            <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter your name"
                            className="w-full px-4 py-3 rounded-xl border-[1.5px] border-gray-200 border-slate-50 text-sm text-gray-800 outline-none focus:border-sky-400 focus:bg-white transition-colors"/>
                        </div>
                        <div className="mb-5">
                            <label className="block text-xs font-semibold text-gray-500 mb-1.5">Mobile Number</label>
                            <input
                                type="tel"
                                value={mobile}
                                onChange={(e) => setMobile(e.target.value)}
                                placeholder="Enter your Mobile number"
                                maxLength={13}
                                className="w-full px-4 py-3 rounded-xl border-[1.5px] border-gray-200 border-slate-50 text-sm text-gray-800 outline-none focus:border-sky-400 focus:bg-white transition-colors"/>
                            </div>
                            <button
                            onClick={handlePatientLogin}
                            className="w-full bg-gradient-to-r from-sky-400 to-cyan-400 text-white py-3.5 rounded-2xl font-semibold text-sm hover:opacity-90 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-sky-200 transition-all duration-200">
                            Continue
                            </button>
                            </div>
                )}
                 {/* ---RECEPTIONIST LOGIN---*/}
                 {role ==="receptionist" && (
                    <div className="animate-fadeUp">
                        <div className ="text-4xl text-center mb-2">👋</div>
                        <p className="text-center text-xs text-gray-400 font-medium mb-5 leading-relaxed">Enter the clinic key provided <br/> by your administrator to Login to Dashboard</p>

                        <div className="mb-5">
                            <label className="block text-xs font-semibold text-gray-500 mb-1.5">Clinic Key</label>
                            <input
                            type= "password"
                            value={clinicKey}
                            onChange={(e)=>setClinicKey(e.target.value)}
                            placeholder="Enter your Clinic Key"
                            className="w-full px-4 py-3 rounded-xl border-[1.5px] border-gray-200 border-slate-50 text-sm text-gray-800 outline-none focus:border-sky-400 focus:bg-white transition-colors"/>
                        </div>
                        <button
                         onClick={handleClinicLogin}
                         className="w-full bg-gradient-to-r from-emerald-400 to-teal-400 text-white py-3.5 rounded-2xl font-semibold text-sm hover:opacity-90 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-200 transition-all duration-200">Enter Clinic Dashboard</button>
                    </div>
                 )}
                 {/* ---RESUME SESSION--- */}
                 {role === "resume" && (
                    <div className="animate-fadeUp">
                        <div className="text-4xl text-center mb-2">🔑</div>
                        <p className="text-center text-xs text-gray-400 font-medium mb-5 leading-relaxed">
                            Enter your resume code and mobile number<br/> to get back to your dashboard
                        </p>

                        <div className="mb-4">
                            <label className="block text-xs font-semibold text-gray-500 mb-1.5">Resume Code</label>
                            <input
                                type="text"
                                value={resumeCode}
                                onChange={(e) => setResumeCode(e.target.value.toUpperCase())}
                                placeholder="e.g. QC-7F3K9X"
                                className="w-full px-4 py-3 rounded-xl border-[1.5px] border-gray-200 text-sm text-gray-800 outline-none focus:border-violet-400 focus:bg-white transition-colors"/>
                        </div>

                        <div className="mb-5">
                            <label className="block text-xs font-semibold text-gray-500 mb-1.5">Mobile Number</label>
                            <input
                                type="tel"
                                value={mobile}
                                onChange={(e) => setMobile(e.target.value)}
                                placeholder="Enter your Mobile number"
                                maxLength={13}
                                className="w-full px-4 py-3 rounded-xl border-[1.5px] border-gray-200 text-sm text-gray-800 outline-none focus:border-violet-400 focus:bg-white transition-colors"/>
                        </div>

                        <button
                            onClick={handleResume}
                            className="w-full bg-gradient-to-r from-violet-400 to-purple-400 text-white py-3.5 rounded-2xl font-semibold text-sm hover:opacity-90 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-violet-200 transition-all duration-200">
                            Resume Session
                        </button>
                    </div>
                 )}

            </div>
             
        </div>
    );
    
}