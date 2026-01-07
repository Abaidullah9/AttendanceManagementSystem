import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const res = await api.post("/Auth/login", { email, password });
      login(res.data.token);
      const role = res.data.role;
      if (role === "Admin") navigate("/admin");
      else if (role === "Teacher") navigate("/teacher");
      else if (role === "Student") navigate("/student");
    } catch (err: any) {
      console.error(err);
      setError("Invalid credentials. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="relative flex items-center justify-center min-h-screen overflow-hidden 
                 bg-gradient-to-br from-cream-50 via-stone-100 to-stone-200
                 dark:from-midnight-950 dark:via-midnight-900 dark:to-black
                 transition-all duration-1000"
    >
      {/* Animated Background Orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 -left-4 w-96 h-96 bg-blue-400/30 rounded-full blur-3xl animate-float-slow" />
        <div className="absolute bottom-0 -right-4 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl animate-float-reverse" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-purple-400/20 rounded-full blur-3xl animate-pulse-slow" />
      </div>

      {/* Theme Toggle */}
      <button
        onClick={toggleTheme}
        className="absolute top-8 right-8 p-4 rounded-2xl 
                   bg-white/60 dark:bg-midnight-800/60 backdrop-blur-lg 
                   border border-white/50 dark:border-slate-700/50
                   shadow-xl hover:shadow-2xl hover:scale-110 transition-all z-30"
      >
        {theme === "dark" ? (
          <svg className="w-6 h-6 text-yellow-400" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        ) : (
          <svg className="w-6 h-6 text-midnight-900" fill="currentColor" viewBox="0 0 24 24">
            <path d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
        )}
      </button>

      {/* Main Login Card */}
      <div
        className="relative z-20 w-full max-w-lg p-10 mx-4 
                   bg-white/85 dark:bg-midnight-900/90 backdrop-blur-2xl
                   rounded-3xl border border-white/60 dark:border-slate-800/60
                   shadow-2xl shadow-stone-400/30 dark:shadow-black/70
                   animate-fade-in"
      >
        {/* Logo & Title */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl mb-6 
                          bg-gradient-to-br from-blue-600 to-indigo-700 
                          shadow-2xl shadow-blue-600/40">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          <h1 className="text-4xl font-extrabold text-stone-800 dark:text-white tracking-tight">
            AMS Portal
          </h1>
          <p className="mt-3 text-base font-medium text-stone-600 dark:text-slate-400">
            Academic Management System
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-8 p-5 rounded-2xl bg-red-50/80 dark:bg-red-900/30 border border-red-200/50 dark:border-red-800/50 
                          flex items-center gap-3 text-red-700 dark:text-red-300">
            <svg className="w-6 h-6 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span className="font-medium">{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-7">
          {/* Email Field */}
          <div>
            <label className="block text-sm font-bold uppercase tracking-wider text-stone-600 dark:text-slate-400 mb-3">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@university.edu"
              className="w-full px-6 py-4 rounded-2xl bg-cream-100/70 dark:bg-midnight-800/70 
                         border border-transparent focus:border-blue-500 
                         text-stone-800 dark:text-white placeholder-stone-500 dark:placeholder-slate-500
                         outline-none focus:ring-4 focus:ring-blue-500/20 transition-all duration-300"
            />
          </div>

          {/* Password Field */}
          <div>
            <label className="block text-sm font-bold uppercase tracking-wider text-stone-600 dark:text-slate-400 mb-3">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-6 py-4 rounded-2xl bg-cream-100/70 dark:bg-midnight-800/70 
                           border border-transparent focus:border-blue-500 
                           text-stone-800 dark:text-white placeholder-stone-500 dark:placeholder-slate-500
                           outline-none focus:ring-4 focus:ring-blue-500/20 transition-all duration-300"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-5 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-700 
                           dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
              >
                {showPassword ? (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                      d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                ) : (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-5 mt-4 text-white font-bold text-xl rounded-2xl 
                       bg-gradient-to-r from-blue-600 to-indigo-700 
                       hover:from-blue-700 hover:to-indigo-800 
                       shadow-2xl shadow-blue-600/40 
                       hover:shadow-blue-600/60 hover:-translate-y-1
                       transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed
                       flex items-center justify-center gap-3"
          >
            {isSubmitting ? (
              <>
                <div className="h-6 w-6 animate-spin rounded-full border-4 border-white border-t-transparent" />
                Authenticating...
              </>
            ) : (
              <>
                <span>Sign In</span>
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                </svg>
              </>
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-10 text-center">
          <p className="text-sm font-medium text-stone-500 dark:text-slate-500">
            © 2026 University of Engineering & Technology
          </p>
          <p className="text-xs mt-2 text-stone-400 dark:text-slate-600">
            Secured with enterprise-grade encryption
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;