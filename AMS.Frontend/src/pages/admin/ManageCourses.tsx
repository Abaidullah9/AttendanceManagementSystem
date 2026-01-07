import { useEffect, useState } from "react";
import api from "../../api/axios";
import { useToast } from "../../context/ToastContext";
import Modal from "../../components/Modal";

interface Course {
  id: number;
  name: string;
  code: string;
  creditHours: number;
}

const ManageCourses = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const { showToast } = useToast();

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    creditHours: 3,
  });

  const fetchCourses = async () => {
    try {
      const res = await api.get("/Admin/courses");
      setCourses(res.data);
    } catch (error) {
      showToast("Failed to fetch courses", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/Admin/courses", formData);
      setShowModal(false);
      setFormData({ name: "", code: "", creditHours: 3 });
      fetchCourses();
      showToast("Course added successfully!", "success");
    } catch (error) {
      showToast("Failed to add course.", "error");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this course? This action cannot be undone.")) return;
    try {
      await api.delete(`/Admin/courses/${id}`);
      setCourses(courses.filter((c) => c.id !== id));
      showToast("Course deleted successfully.", "success");
    } catch (error) {
      showToast("Failed to delete. It might be assigned to a teacher or have enrollments.", "error");
    }
  };

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div>
          <h2 className="text-3xl font-extrabold text-stone-800 dark:text-white">
            Courses Management
          </h2>
          <p className="mt-2 text-lg text-stone-600 dark:text-slate-400">
            Add, view, and manage all curriculum subjects in the system.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="group relative inline-flex items-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-500 to-blue-600 px-8 py-4 text-white font-bold shadow-xl transition-all hover:scale-105 hover:shadow-2xl"
        >
          <span className="text-2xl">+</span>
          Add New Course
          <div className="absolute inset-0 bg-white/20 opacity-0 transition-opacity group-hover:opacity-100" />
        </button>
      </div>

      {/* Courses Table */}
      <div className="overflow-hidden rounded-3xl bg-white/80 dark:bg-midnight-900/90 backdrop-blur-lg border border-stone-200/50 dark:border-midnight-800/50 shadow-2xl">
        <div className="p-8 border-b border-stone-200 dark:border-midnight-800">
          <h3 className="text-2xl font-bold text-stone-800 dark:text-white">
            All Courses ({courses.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-blue-500/10 to-indigo-500/10 text-left text-sm font-semibold text-stone-700 dark:text-slate-300">
                <th className="px-8 py-5">Course Name</th>
                <th className="px-8 py-5">Code</th>
                <th className="px-8 py-5">Credit Hours</th>
                <th className="px-8 py-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200/50 dark:divide-midnight-800">
              {loading ? (
                <tr>
                  <td colSpan={4} className="py-16 text-center text-stone-500 dark:text-slate-400">
                    <div className="inline-flex items-center gap-3">
                      <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
                      Loading courses...
                    </div>
                  </td>
                </tr>
              ) : courses.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-16 text-center text-stone-500 dark:text-slate-400">
                    <div className="max-w-md mx-auto">
                      <span className="text-6xl block mb-4">📚</span>
                      <p className="text-xl font-medium">No courses added yet</p>
                      <p className="mt-2">Start by adding your first course using the button above.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                courses.map((c) => (
                  <tr
                    key={c.id}
                    className="hover:bg-blue-50/50 dark:hover:bg-blue-900/20 transition-colors"
                  >
                    <td className="px-8 py-6 font-semibold text-stone-800 dark:text-white">
                      {c.name}
                    </td>
                    <td className="px-8 py-6">
                      <span className="inline-flex items-center px-4 py-2 rounded-full bg-stone-100 dark:bg-midnight-800 text-stone-700 dark:text-slate-300 text-sm font-mono font-bold">
                        {c.code.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-stone-600 dark:text-slate-300">
                      <span className="inline-flex items-center gap-2">
                        <span className="text-2xl">⏰</span>
                        {c.creditHours} {c.creditHours === 1 ? "hour" : "hours"}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <button
                        onClick={() => handleDelete(c.id)}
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

      {/* Add Course Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Add New Course"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-stone-700 dark:text-slate-300 uppercase mb-2">
              Course Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Data Structures and Algorithms"
              className="w-full px-5 py-4 rounded-2xl bg-white/50 dark:bg-midnight-950/50 backdrop-blur border border-stone-300 dark:border-midnight-700 focus:outline-none focus:ring-4 focus:ring-blue-500/50 text-stone-800 dark:text-white placeholder-stone-500"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-stone-700 dark:text-slate-300 uppercase mb-2">
                Course Code
              </label>
              <input
                type="text"
                required
                placeholder="e.g. CSC-301"
                className="w-full px-5 py-4 rounded-2xl bg-white/50 dark:bg-midnight-950/50 backdrop-blur border border-stone-300 dark:border-midnight-700 focus:outline-none focus:ring-4 focus:ring-blue-500/50 text-stone-800 dark:text-white placeholder-stone-500 uppercase"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-stone-700 dark:text-slate-300 uppercase mb-2">
                Credit Hours
              </label>
              <select
                required
                className="w-full px-5 py-4 rounded-2xl bg-white/50 dark:bg-midnight-950/50 backdrop-blur border border-stone-300 dark:border-midnight-700 focus:outline-none focus:ring-4 focus:ring-blue-500/50 text-stone-800 dark:text-white"
                value={formData.creditHours}
                onChange={(e) => setFormData({ ...formData, creditHours: parseInt(e.target.value) })}
              >
                {[1, 2, 3, 4, 5, 6].map((h) => (
                  <option key={h} value={h}>{h} {h === 1 ? "hour" : "hours"}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold text-lg rounded-2xl shadow-xl hover:shadow-2xl transition-all hover:scale-[1.02]"
          >
            Add Course
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default ManageCourses;