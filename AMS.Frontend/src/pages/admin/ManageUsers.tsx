import { useEffect, useState } from "react";
import api from "../../api/axios";
import { useToast } from "../../context/ToastContext";
import Modal from "../../components/Modal";

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

const ManageUsers = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "Student",
  });

  const fetchUsers = async () => {
    try {
      const res = await api.get("/Admin/users");
      setUsers(res.data);
    } catch (error) {
      showToast("Failed to fetch users", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/Auth/register", formData);
      setShowModal(false);
      setFormData({ name: "", email: "", password: "", role: "Student" });
      fetchUsers();
      showToast("User created successfully!", "success");
    } catch (error) {
      showToast("Failed to create user. Email might already be taken.", "error");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this user? This action cannot be undone.")) return;
    try {
      await api.delete(`/Admin/users/${id}`);
      setUsers(users.filter((u) => u.id !== id));
      showToast("User deleted successfully.", "success");
    } catch (error) {
      showToast("Failed to delete user.", "error");
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "Admin":
        return "bg-gradient-to-br from-red-500 to-rose-600 text-white border-red-400";
      case "Teacher":
        return "bg-gradient-to-br from-blue-500 to-indigo-600 text-white border-blue-400";
      default:
        return "bg-gradient-to-br from-emerald-500 to-green-600 text-white border-emerald-400";
    }
  };

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div>
          <h2 className="text-3xl font-extrabold text-stone-800 dark:text-white">
            User Management
          </h2>
          <p className="mt-2 text-lg text-stone-600 dark:text-slate-400">
            Create, view, and manage all system accounts (Admins, Teachers & Students).
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="group relative inline-flex items-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-500 to-blue-600 px-8 py-4 text-white font-bold shadow-xl transition-all hover:scale-105 hover:shadow-2xl"
        >
          <span className="text-2xl">+</span>
          Add New User
          <div className="absolute inset-0 bg-white/20 opacity-0 transition-opacity group-hover:opacity-100" />
        </button>
      </div>

      {/* Users Table */}
      <div className="overflow-hidden rounded-3xl bg-white/80 dark:bg-midnight-900/90 backdrop-blur-lg border border-stone-200/50 dark:border-midnight-800/50 shadow-2xl">
        <div className="p-8 border-b border-stone-200 dark:border-midnight-800">
          <h3 className="text-2xl font-bold text-stone-800 dark:text-white">
            All Users ({users.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-blue-500/10 to-indigo-500/10 text-left text-sm font-semibold text-stone-700 dark:text-slate-300">
                <th className="px-8 py-5">ID</th>
                <th className="px-8 py-5">Name</th>
                <th className="px-8 py-5">Email</th>
                <th className="px-8 py-5">Role</th>
                <th className="px-8 py-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200/50 dark:divide-midnight-800">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-16 text-center text-stone-500 dark:text-slate-400">
                    <div className="inline-flex items-center gap-3">
                      <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
                      Loading users...
                    </div>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-16 text-center text-stone-500 dark:text-slate-400">
                    <div className="max-w-md mx-auto">
                      <span className="text-6xl block mb-4">👥</span>
                      <p className="text-xl font-medium">No users yet</p>
                      <p className="mt-2">Start by creating your first user account.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr
                    key={user.id}
                    className="hover:bg-blue-50/50 dark:hover:bg-blue-900/20 transition-colors"
                  >
                    <td className="px-8 py-6 text-sm text-stone-500 dark:text-slate-400">
                      #{user.id}
                    </td>
                    <td className="px-8 py-6 font-semibold text-stone-800 dark:text-white">
                      <span className="flex items-center gap-3">
                        <span className="text-2xl">👤</span>
                        {user.name}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-stone-600 dark:text-slate-300">
                      {user.email}
                    </td>
                    <td className="px-8 py-6">
                      <span
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold border-2 ${getRoleBadge(
                          user.role
                        )}`}
                      >
                        {user.role === "Admin" && "👑"}
                        {user.role === "Teacher" && "👨‍🏫"}
                        {user.role === "Student" && "🎓"}
                        {user.role}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <button
                        onClick={() => handleDelete(user.id)}
                        className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create User Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Create New User Account"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-stone-700 dark:text-slate-300 uppercase mb-2">
              Full Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. John Doe"
              className="w-full px-5 py-4 rounded-2xl bg-white/50 dark:bg-midnight-950/50 backdrop-blur border border-stone-300 dark:border-midnight-700 focus:outline-none focus:ring-4 focus:ring-blue-500/50 text-stone-800 dark:text-white placeholder-stone-500"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-stone-700 dark:text-slate-300 uppercase mb-2">
              Email Address
            </label>
            <input
              type="email"
              required
              placeholder="e.g. john@example.com"
              className="w-full px-5 py-4 rounded-2xl bg-white/50 dark:bg-midnight-950/50 backdrop-blur border border-stone-300 dark:border-midnight-700 focus:outline-none focus:ring-4 focus:ring-blue-500/50 text-stone-800 dark:text-white placeholder-stone-500"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-stone-700 dark:text-slate-300 uppercase mb-2">
              Password
            </label>
            <input
              type="password"
              required
              placeholder="Enter a secure password"
              className="w-full px-5 py-4 rounded-2xl bg-white/50 dark:bg-midnight-950/50 backdrop-blur border border-stone-300 dark:border-midnight-700 focus:outline-none focus:ring-4 focus:ring-blue-500/50 text-stone-800 dark:text-white placeholder-stone-500"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-stone-700 dark:text-slate-300 uppercase mb-2">
              Role
            </label>
            <select
              className="w-full px-5 py-4 rounded-2xl bg-white/50 dark:bg-midnight-950/50 backdrop-blur border border-stone-300 dark:border-midnight-700 focus:outline-none focus:ring-4 focus:ring-blue-500/50 text-stone-800 dark:text-white"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            >
              <option value="Student">Student 🎓</option>
              <option value="Teacher">Teacher 👨‍🏫</option>
              <option value="Admin">Admin 👑</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold text-lg rounded-2xl shadow-xl hover:shadow-2xl transition-all hover:scale-[1.02]"
          >
            Create Account
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default ManageUsers;