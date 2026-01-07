import { useEffect, useState } from "react";
import api from "../../api/axios";
import { useToast } from "../../context/ToastContext";
import Modal from "../../components/Modal";

const ManageTimetable = () => {
  const [sections, setSections] = useState<any[]>([]);
  const [selectedSection, setSelectedSection] = useState<string>("");
  const [timetable, setTimetable] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const { showToast } = useToast();

  // Form
  const [isBreak, setIsBreak] = useState(false);
  const [formData, setFormData] = useState({
    day: "Monday",
    startTime: "",
    endTime: "",
    room: "",
    courseId: "",
  });

  useEffect(() => {
    api.get("/Admin/sections").then((res) => setSections(res.data));
    api.get("/Admin/courses").then((res) => setCourses(res.data));
  }, []);

  const fetchTimetable = async (sectionId: string) => {
    setSelectedSection(sectionId);
    if (!sectionId) {
      setTimetable([]);
      return;
    }
    const res = await api.get(`/Admin/timetable/${sectionId}`);
    setTimetable(res.data);
  };

  const handleAddClass = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        sectionId: parseInt(selectedSection),
        courseId: isBreak ? null : formData.courseId ? parseInt(formData.courseId) : null,
      };

      await api.post("/Admin/timetable", payload);
      setShowModal(false);
      setFormData({ day: "Monday", startTime: "", endTime: "", room: "", courseId: "" });
      setIsBreak(false);
      fetchTimetable(selectedSection);
      showToast(isBreak ? "Break added successfully!" : "Class added successfully!", "success");
    } catch {
      showToast("Conflict detected or failed to add slot.", "error");
    }
  };

  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div>
          <h2 className="text-3xl font-extrabold text-stone-800 dark:text-white">
            Timetable Management
          </h2>
          <p className="mt-2 text-lg text-stone-600 dark:text-slate-400">
            View and schedule classes or breaks for each section.
          </p>
        </div>

        <select
          className="px-6 py-4 rounded-2xl bg-white/80 dark:bg-midnight-900/80 backdrop-blur border border-stone-300 dark:border-midnight-700 text-stone-800 dark:text-white focus:outline-none focus:ring-4 focus:ring-blue-500/50 shadow-lg"
          onChange={(e) => fetchTimetable(e.target.value)}
          value={selectedSection}
        >
          <option value="">Select a Section</option>
          {sections.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.sessionName})
            </option>
          ))}
        </select>
      </div>

      {selectedSection ? (
        <>
          {/* Add Slot Button */}
          <div className="flex justify-end">
            <button
              onClick={() => {
                setIsBreak(false);
                setShowModal(true);
              }}
              className="group relative inline-flex items-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-500 to-blue-600 px-8 py-4 text-white font-bold shadow-xl transition-all hover:scale-105 hover:shadow-2xl"
            >
              <span className="text-2xl">+</span>
              Add Time Slot
              <div className="absolute inset-0 bg-white/20 opacity-0 transition-opacity group-hover:opacity-100" />
            </button>
          </div>

          {/* Timetable Grid */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
            {days.map((day) => (
              <div
                key={day}
                className="overflow-hidden rounded-3xl bg-white/80 dark:bg-midnight-900/90 backdrop-blur-lg border border-stone-200/50 dark:border-midnight-800/50 shadow-2xl"
              >
                <div className="bg-gradient-to-r from-blue-500/10 to-indigo-500/10 px-8 py-6 border-b border-stone-200 dark:border-midnight-800">
                  <h4 className="text-xl font-bold text-stone-800 dark:text-white flex items-center gap-3">
                    <span className="text-3xl">📅</span> {day}
                  </h4>
                </div>

                <div className="p-6 space-y-4 min-h-96">
                  {timetable
                    .filter((t: any) => t.day === day)
                    .sort((a: any, b: any) => a.startTime.localeCompare(b.startTime))
                    .map((t: any) => (
                      <div
                        key={t.id}
                        className={`group relative p-5 rounded-2xl border-2 transition-all hover:scale-[1.02] hover:shadow-xl ${
                          t.isBreak
                            ? "bg-gradient-to-br from-green-500 to-emerald-600 text-white border-green-400"
                            : "bg-gradient-to-br from-blue-500 to-indigo-600 text-white border-blue-400"
                        }`}
                      >
                        <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl" />
                        <div className="relative z-10">
                          <p className="text-lg font-bold">
                            {t.isBreak ? "🛋️ Break / Free Time" : t.courseName}
                          </p>
                          <p className="text-sm opacity-90 mt-1">
                            ⏰ {t.startTime.slice(0, 5)} – {t.endTime.slice(0, 5)}
                          </p>
                          {!t.isBreak && (
                            <p className="text-sm opacity-90 mt-2 font-medium">
                              📍 Room: {t.room}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}

                  {timetable.filter((t: any) => t.day === day).length === 0 && (
                    <p className="text-center text-stone-500 dark:text-slate-500 py-12">
                      No slots scheduled
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="text-center py-20">
          <span className="text-8xl block mb-6">🗓️</span>
          <p className="text-2xl font-medium text-stone-600 dark:text-slate-400">
            Select a section to view and manage its timetable
          </p>
        </div>
      )}

      {/* Add Time Slot Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Add New Time Slot"
      >
        <form onSubmit={handleAddClass} className="space-y-6">
          {/* Break Toggle */}
          <div className="flex items-center gap-4 p-4 bg-stone-50 dark:bg-midnight-950 rounded-2xl border border-stone-200 dark:border-midnight-800">
            <input
              type="checkbox"
              id="breakToggle"
              checked={isBreak}
              onChange={(e) => setIsBreak(e.target.checked)}
              className="w-6 h-6 accent-green-600 rounded focus:ring-4 focus:ring-green-500/50"
            />
            <label
              htmlFor="breakToggle"
              className="text-lg font-bold text-stone-700 dark:text-white cursor-pointer select-none"
            >
              Mark as Break / Free Time
            </label>
          </div>

          {/* Course Selection - Hidden when Break */}
          {!isBreak && (
            <div>
              <label className="block text-sm font-bold text-stone-700 dark:text-slate-300 uppercase mb-2">
                Course
              </label>
              <select
                required={!isBreak}
                className="w-full px-5 py-4 rounded-2xl bg-white/50 dark:bg-midnight-950/50 backdrop-blur border border-stone-300 dark:border-midnight-700 focus:outline-none focus:ring-4 focus:ring-blue-500/50 text-stone-800 dark:text-white"
                value={formData.courseId}
                onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
              >
                <option value="">Select a course</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.code})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Day Selection */}
          <div>
            <label className="block text-sm font-bold text-stone-700 dark:text-slate-300 uppercase mb-2">
              Day
            </label>
            <select
              className="w-full px-5 py-4 rounded-2xl bg-white/50 dark:bg-midnight-950/50 backdrop-blur border border-stone-300 dark:border-midnight-700 focus:outline-none focus:ring-4 focus:ring-blue-500/50 text-stone-800 dark:text-white"
              value={formData.day}
              onChange={(e) => setFormData({ ...formData, day: e.target.value })}
            >
              {days.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          {/* Time Inputs */}
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-stone-700 dark:text-slate-300 uppercase mb-2">
                Start Time
              </label>
              <input
                type="time"
                required
                className="w-full px-5 py-4 rounded-2xl bg-white/50 dark:bg-midnight-950/50 backdrop-blur border border-stone-300 dark:border-midnight-700 focus:outline-none focus:ring-4 focus:ring-blue-500/50 text-stone-800 dark:text-white"
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-stone-700 dark:text-slate-300 uppercase mb-2">
                End Time
              </label>
              <input
                type="time"
                required
                className="w-full px-5 py-4 rounded-2xl bg-white/50 dark:bg-midnight-950/50 backdrop-blur border border-stone-300 dark:border-midnight-700 focus:outline-none focus:ring-4 focus:ring-blue-500/50 text-stone-800 dark:text-white"
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
              />
            </div>
          </div>

          {/* Room - Hidden when Break */}
          {!isBreak && (
            <div>
              <label className="block text-sm font-bold text-stone-700 dark:text-slate-300 uppercase mb-2">
                Room Number
              </label>
              <input
                type="text"
                required={!isBreak}
                placeholder="e.g. A-101"
                className="w-full px-5 py-4 rounded-2xl bg-white/50 dark:bg-midnight-950/50 backdrop-blur border border-stone-300 dark:border-midnight-700 focus:outline-none focus:ring-4 focus:ring-blue-500/50 text-stone-800 dark:text-white placeholder-stone-500"
                value={formData.room}
                onChange={(e) => setFormData({ ...formData, room: e.target.value })}
              />
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className={`w-full py-5 text-white font-bold text-lg rounded-2xl shadow-xl transition-all hover:scale-[1.02] ${
              isBreak
                ? "bg-gradient-to-r from-green-500 to-emerald-600 hover:shadow-green-500/30"
                : "bg-gradient-to-r from-blue-500 to-indigo-600 hover:shadow-blue-500/30"
            }`}
          >
            {isBreak ? "Add Break Slot" : "Add Class Slot"}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default ManageTimetable;