import { useState } from "react";
import api from "../../api/axios";
import { useToast } from "../../context/ToastContext";

const TeacherProfile = () => {
  const [passwords, setPasswords] = useState({ current: "", new: "" });
  const { showToast } = useToast();

  const handleChange = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/Auth/change-password", {
        currentPassword: passwords.current,
        newPassword: passwords.new,
      });
      showToast("Password updated successfully!", "success");
      setPasswords({ current: "", new: "" });
    } catch (err: any) {
      showToast(
        err.response?.data?.message || err.response?.data || "Failed to update password",
        "error"
      );
    }
  };

  return (
    <div className="space-y-10 animate-fade-in max-w-2xl mx-auto">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 text-white text-4xl font-bold shadow-2xl mb-6">
          👨‍🏫
        </div>
        <h2 className="text-3xl font-extrabold text-stone-800 dark:text-white">
          My Profile
        </h2>
        <p className="mt-2 text-lg text-stone-600 dark:text-slate-400">
          Keep your account secure by regularly updating your password.
        </p>
      </div>

      {/* Change Password Card */}
      <div className="overflow-hidden rounded-3xl bg-white/80 dark:bg-midnight-900/90 backdrop-blur-lg border border-stone-200/50 dark:border-midnight-800/50 shadow-2xl">
        <div className="bg-gradient-to-r from-green-500/10 to-emerald-600/10 px-8 py-6 border-b border-stone-200 dark:border-midnight-800">
          <h3 className="text-2xl font-bold text-stone-800 dark:text-white flex items-center gap-3">
            <span className="text-3xl">🔒</span> Change Password
          </h3>
        </div>

        <div className="p-8 lg:p-12">
          <form onSubmit={handleChange} className="space-y-8">
            <div>
              <label className="block text-sm font-bold text-stone-700 dark:text-slate-300 uppercase mb-3">
                Current Password
              </label>
              <input
                type="password"
                required
                placeholder="Enter your current password"
                className="w-full px-6 py-4 rounded-2xl bg-white/50 dark:bg-midnight-950/50 backdrop-blur border border-stone-300 dark:border-midnight-700 focus:outline-none focus:ring-4 focus:ring-green-500/50 text-stone-800 dark:text-white placeholder-stone-500 transition-all"
                value={passwords.current}
                onChange={(e) =>
                  setPasswords({ ...passwords, current: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-stone-700 dark:text-slate-300 uppercase mb-3">
                New Password
              </label>
              <input
                type="password"
                required
                placeholder="Enter a strong new password"
                className="w-full px-6 py-4 rounded-2xl bg-white/50 dark:bg-midnight-950/50 backdrop-blur border border-stone-300 dark:border-midnight-700 focus:outline-none focus:ring-4 focus:ring-green-500/50 text-stone-800 dark:text-white placeholder-stone-500 transition-all"
                value={passwords.new}
                onChange={(e) =>
                  setPasswords({ ...passwords, new: e.target.value })
                }
              />
            </div>

            <button
              type="submit"
              className="w-full py-5 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold text-lg rounded-2xl shadow-xl hover:shadow-2xl transition-all hover:scale-[1.02] flex items-center justify-center gap-3"
            >
              <span>🔐</span>
              Update Password
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TeacherProfile;