import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import FormInput from "../../components/forms/FormInput";

const ForgetPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) return;
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center font-extrabold text-white text-xl mx-auto shadow-lg shadow-blue-500/20">
            E
          </div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">Reset Password</h2>
          <p className="text-xs font-semibold text-slate-400">Recover your access key to ERP</p>
        </div>

        {submitted ? (
          <div className="text-center space-y-4">
            <div className="p-4 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-lg border border-emerald-100">
              Reset instructions have been sent to <span className="font-bold">{email}</span>.
            </div>
            <Link
              to="/login"
              className="inline-block py-2.5 px-4 bg-slate-900 text-white text-xs font-bold rounded-lg"
            >
              Back to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <FormInput
              label="Email Address"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@enterprise.com"
              required
            />

            <button
              type="submit"
              className="w-full py-3 px-4 bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-bold tracking-wide rounded-lg shadow-lg hover:shadow-slate-800/10 transition duration-200 cursor-pointer"
            >
              Send Instructions
            </button>
          </form>
        )}

        {!submitted && (
          <div className="text-center text-xs font-semibold text-slate-500">
            Remembered your credentials?{" "}
            <Link to="/login" className="text-blue-600 hover:text-blue-800 font-bold transition">
              Sign In
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default ForgetPassword;
