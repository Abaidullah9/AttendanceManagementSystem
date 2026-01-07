import { useEffect, useState } from "react";
import api from "../../api/axios";
import { useToast } from "../../context/ToastContext";
import Modal from "../../components/Modal";

const ManageSections = () => {
  const [sections, setSections] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const { showToast } = useToast();
  const [formData, setFormData] = useState({ name: "", academicSessionId: "" });

  useEffect(() => {
    fetchSections();
    fetchSessions();
  }, []);

  const fetchSections = async () => {
    try {
      const res = await api.get("/Admin/sections");
      setSections(res.data);
    } catch (error) {
      showToast("Failed to load sections", "error");
    }
  };

  const fetchSessions = async () => {
    try {
      const res = await api.get("/Admin/sessions");
      setSessions(res.data);
    } catch (error) {
      showToast("Failed to load sessions", "error");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/Admin/sections", {
        ...formData,
        academicSessionId: parseInt(formData.academicSessionId),
      });
      setShowModal(false);
      setFormData({ name: "", academicSessionId: "" });
      fetchSections();
      showToast("Section created successfully!", "success");
    } catch (e) {
      showToast("Failed to create section.", "error");
    }
  };

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div>
          <h2 className="text-3xl font-extrabold text-stone-800 dark:text-white">
            Sections Management
          </h2>
          <p className="mt-2 text-lg text-stone-600 dark:text-slate-400">
            Create and manage class sections for each academic session.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="group relative inline-flex items-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-500 to-blue-600 px-8 py-4 text-white font-bold shadow-xl transition-all hover:scale-105 hover:shadow-2xl"
        >
          <span className="text-2xl">+</span>
          Add New Section
          <div className="absolute inset-0 bg-white/20 opacity-0 transition-opacity group-hover:opacity-100" />
        </button>
      </div>

      {/* Sections Table */}
      <div className="overflow-hidden rounded-3xl bg-white/80 dark:bg-midnight-900/90 backdrop-blur-lg border border-stone-200/50 dark:border-midnight-800/50 shadow-2xl">
        <div className="p-8 border-b border-stone-200 dark:border-midnight-800">
          <h3 className="text-2xl font-bold text-stone-800 dark:text-white">
            All Sections ({sections.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-blue-500/10 to-indigo-500/10 text-left text-sm font-semibold text-stone-700 dark:text-slate-300">
                <th className="px-8 py-5">Section Name</th>
                <th className="px-8 py-5">Academic Session</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200/50 dark:divide-midnight-800">
              {sections.length === 0 ? (
                <tr>
                  <td colSpan={2} className="py-16 text-center text-stone-500 dark:text-slate-400">
                    <div className="max-w-md mx-auto">
                      <span className="text-6xl block mb-4">🗂️</span>
                      <p className="text-xl font-medium">No sections created yet</p>
                      <p className="mt-2">Add your first section using the button above.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                sections.map((s) => (
                  <tr
                    key={s.id}
                    className="hover:bg-blue-50/50 dark:hover:bg-blue-900/20 transition-colors"
                  >
                    <td className="px-8 py-6 font-semibold text-stone-800 dark:text-white">
                      <span className="inline-flex items-center gap-2">
                        <span className="text-2xl">🏷️</span>
                        {s.name}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-stone-600 dark:text-slate-300">
                      <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 text-sm font-medium">
                        <span className="text-xl">📅</span>
                        {s.sessionName}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Section Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Create New Section"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-stone-700 dark:text-slate-300 uppercase mb-2">
              Section Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. BSCS-5A"
              className="w-full px-5 py-4 rounded-2xl bg-white/50 dark:bg-midnight-950/50 backdrop-blur border border-stone-300 dark:border-midnight-700 focus:outline-none focus:ring-4 focus:ring-blue-500/50 text-stone-800 dark:text-white placeholder-stone-500"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-stone-700 dark:text-slate-300 uppercase mb-2">
              Academic Session
            </label>
            <select
              required
              className="w-full px-5 py-4 rounded-2xl bg-white/50 dark:bg-midnight-950/50 backdrop-blur border border-stone-300 dark:border-midnight-700 focus:outline-none focus:ring-4 focus:ring-blue-500/50 text-stone-800 dark:text-white"
              value={formData.academicSessionId}
              onChange={(e) =>
                setFormData({ ...formData, academicSessionId: e.target.value })
              }
            >
              <option value="">Select a session</option>
              {sessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="w-full py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold text-lg rounded-2xl shadow-xl hover:shadow-2xl transition-all hover:scale-[1.02]"
          >
            Create Section
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default ManageSections;