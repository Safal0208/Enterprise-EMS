import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import FormInput from "../../components/forms/FormInput";
import { loginUser } from "../../redux/slices/authSlice";

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: "" });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newErrors = {};
    if (!formData.email) newErrors.email = "Email is required";
    if (!formData.password) newErrors.password = "Password is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    dispatch(loginUser({ email: formData.email, password: formData.password }))
      .unwrap()
      .then(() => {
        navigate("/");
      })
      .catch((err) => {
        alert(err || "Invalid credentials");
      });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center font-extrabold text-white text-xl mx-auto shadow-lg shadow-blue-500/20">
            E
          </div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">Welcome to EAMS</h2>
          <p className="text-xs font-semibold text-slate-400">Employee Asset Management System ERP</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <FormInput
            label="Email Address"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="name@enterprise.com"
            error={errors.email}
            required
          />
          <FormInput
            label="Password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="••••••••"
            error={errors.password}
            required
          />

          <div className="flex items-center justify-between text-xs font-semibold">
            <label className="flex items-center gap-2 text-slate-600 select-none">
              <input type="checkbox" className="rounded text-blue-600 focus:ring-blue-500" />
              Remember me
            </label>
            <Link to="/forgot-password" className="text-blue-600 hover:text-blue-800 transition">
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-bold tracking-wide rounded-lg shadow-lg hover:shadow-slate-800/10 transition duration-200 cursor-pointer"
          >
            Sign In to Dashboard
          </button>
        </form>

        <div className="text-center text-xs font-semibold text-slate-500">
          New to the enterprise?{" "}
          <Link to="/signup" className="text-blue-600 hover:text-blue-800 font-bold transition">
            Request an Account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
