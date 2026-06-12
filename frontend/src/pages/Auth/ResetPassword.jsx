import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import FormInput from "../../components/forms/FormInput";

const ResetPassword = () => {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!password || password !== confirmPassword) return;
    setSubmitted(true);
    setTimeout(() => {
      navigate("/login");
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center font-extrabold text-white text-xl mx-auto shadow-lg shadow-blue-500/20">
            E
          </div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">Set New Password</h2>
          <p className="text-xs font-semibold text-slate-400">Establish your new access credentials</p>
        </div>

        {submitted ? (
          <div className="p-4 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-lg border border-emerald-100 text-center">
            Password has been reset successfully. Redirecting you to login...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <FormInput
              label="New Password"
              name="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
            <FormInput
              label="Confirm New Password"
              name="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              required
            />

            <button
              type="submit"
              className="w-full py-3 px-4 bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-bold tracking-wide rounded-lg shadow-lg hover:shadow-slate-800/10 transition duration-200 cursor-pointer"
            >
              Reset Password
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;
