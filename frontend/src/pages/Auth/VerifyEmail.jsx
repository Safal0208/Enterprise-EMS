import React from "react";
import { Link } from "react-router-dom";

const VerifyEmail = () => {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden p-8 text-center space-y-6">
        <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center font-extrabold text-white text-xl mx-auto shadow-lg shadow-blue-500/20">
          E
        </div>
        <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">Verify Your Email</h2>
        <p className="text-sm text-slate-500">
          We have sent a verification link to your email. Please check your inbox and click the link to verify.
        </p>
        <Link
          to="/login"
          className="inline-block w-full py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold rounded-lg"
        >
          Proceed to Login
        </Link>
      </div>
    </div>
  );
};

export default VerifyEmail;
