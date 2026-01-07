import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../api/axios";
import { useToast } from "../../context/ToastContext";

interface Student {
  studentId: number;
  studentName: string;
  studentEmail: string;
}

interface AttendanceHistory {
  studentName: string;
  date: string;
  status: string;
}

const ClassManager = () => {
  const { courseId, sectionId } = useParams();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<"mark" | "history">("mark");
  const [students, setStudents] = useState<Student[]>([]);
  const [history, setHistory] = useState<AttendanceHistory[]>([]);

  // Form State
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [attendanceData, setAttendanceData] = useState<Record<number, boolean>>(
    {}
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (activeTab === "mark") fetchStudents();
    else fetchHistory();
  }, [activeTab, courseId, sectionId]);

  const fetchStudents = async () => {
    try {
      const res = await api.get(`/Teacher/students/${courseId}/${sectionId}`);
      setStudents(res.data);
      const initialStatus: Record<number, boolean> = {};
      res.data.forEach((s: Student) => (initialStatus[s.studentId] = true));
      setAttendanceData(initialStatus);
    } catch (err) {
      console.error(err);
      showToast("Failed to load students", "error");
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await api.get(`/Teacher/attendance/${courseId}/${sectionId}`);
      setHistory(res.data);
    } catch (err) {
      console.error(err);
      showToast("Failed to load attendance history", "error");
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const promises = students.map((student) =>
        api.post("/Teacher/mark-attendance", {
          studentId: student.studentId,
          courseId: Number(courseId),
          sectionId: Number(sectionId),
          date: date,
          isPresent: attendanceData[student.studentId],
        })
      );

      await Promise.all(promises);
      showToast("Attendance marked successfully!", "success");
    } catch (err) {
      console.error(err);
      showToast("Failed to mark attendance", "error");
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = (studentId: number) => {
    setAttendanceData((prev) => ({
      ...prev,
      [studentId]: !prev[studentId],
    }));
  };

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div>
          <h2 className="text-3xl font-extrabold text-stone-800 dark:text-white">
            Class Management
          </h2>
          <p className="mt-2 text-lg text-stone-600 dark:text-slate-400">
            Mark daily attendance or view historical records for this class.
          </p>
        </div>

        <div className="flex bg-white/80 dark:bg-midnight-900/80 backdrop-blur rounded-2xl p-1 border border-stone-300 dark:border-midnight-700 shadow-lg">
          <button
            onClick={() => setActiveTab("mark")}
            className={`px-8 py-4 rounded-2xl font-bold text-sm transition-all ${
              activeTab === "mark"
                ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-xl"
                : "text-stone-600 dark:text-slate-400 hover:text-stone-800 dark:hover:text-white"
            }`}
          >
            Mark Attendance
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`px-8 py-4 rounded-2xl font-bold text-sm transition-all ${
              activeTab === "history"
                ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-xl"
                : "text-stone-600 dark:text-slate-400 hover:text-stone-800 dark:hover:text-white"
            }`}
          >
            View History
          </button>
        </div>
      </div>

      {/* Mark Attendance Tab */}
      {activeTab === "mark" && (
        <div className="overflow-hidden rounded-3xl bg-white/80 dark:bg-midnight-900/90 backdrop-blur-lg border border-stone-200/50 dark:border-midnight-800/50 shadow-2xl">
          <div className="bg-gradient-to-r from-green-500/10 to-emerald-600/10 px-8 py-6 border-b border-stone-200 dark:border-midnight-800">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
              <h3 className="text-2xl font-bold text-stone-800 dark:text-white flex items-center gap-3">
                <span className="text-3xl">✔️</span> Mark Attendance for {date}
              </h3>
              <div>
                <label className="block text-sm font-bold text-stone-700 dark:text-slate-300 uppercase mb-2">
                  Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="px-6 py-4 rounded-2xl bg-white/50 dark:bg-midnight-950/50 backdrop-blur border border-stone-300 dark:border-midnight-700 focus:outline-none focus:ring-4 focus:ring-green-500/50 text-stone-800 dark:text-white"
                />
              </div>
            </div>
          </div>

          <div className="p-8 space-y-6">
            {students.length === 0 ? (
              <p className="text-center text-stone-500 dark:text-slate-400 py-12">
                No students enrolled in this section.
              </p>
            ) : (
              students.map((student) => (
                <div
                  key={student.studentId}
                  className="group relative overflow-hidden rounded-2xl bg-white/50 dark:bg-midnight-950/50 backdrop-blur border border-stone-300 dark:border-midnight-700 p-6 transition-all hover:scale-[1.01] hover:shadow-xl"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xl font-bold text-stone-800 dark:text-white">
                        {student.studentName}
                      </p>
                      <p className="text-sm text-stone-600 dark:text-slate-400 mt-1">
                        {student.studentEmail}
                      </p>
                    </div>
                    <button
                      onClick={() => toggleStatus(student.studentId)}
                      className={`px-8 py-4 rounded-2xl font-bold text-lg transition-all shadow-lg ${
                        attendanceData[student.studentId]
                          ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:shadow-green-500/50"
                          : "bg-gradient-to-r from-red-500 to-rose-600 text-white hover:shadow-red-500/50"
                      }`}
                    >
                      {attendanceData[student.studentId] ? "Present" : "Absent"}
                    </button>
                  </div>
                </div>
              ))
            )}

            {students.length > 0 && (
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full py-5 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold text-xl rounded-2xl shadow-xl hover:shadow-2xl transition-all hover:scale-[1.02] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-3"
              >
                {loading ? (
                  <>
                    <div className="h-6 w-6 animate-spin rounded-full border-4 border-white border-t-transparent" />
                    Saving...
                  </>
                ) : (
                  <>
                    <span className="text-2xl">💾</span>
                    Save Attendance
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      )}

      {/* History Tab */}
      {activeTab === "history" && (
        <div className="overflow-hidden rounded-3xl bg-white/80 dark:bg-midnight-900/90 backdrop-blur-lg border border-stone-200/50 dark:border-midnight-800/50 shadow-2xl">
          <div className="bg-gradient-to-r from-green-500/10 to-emerald-600/10 px-8 py-6 border-b border-stone-200 dark:border-midnight-800">
            <h3 className="text-2xl font-bold text-stone-800 dark:text-white flex items-center gap-3">
              <span className="text-3xl">📜</span> Attendance History
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-green-500/5 text-left text-sm font-semibold text-stone-700 dark:text-slate-300">
                  <th className="px-8 py-5">Date</th>
                  <th className="px-8 py-5">Student</th>
                  <th className="px-8 py-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200/50 dark:divide-midnight-800">
                {history.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-16 text-center text-stone-500 dark:text-slate-400">
                      <div className="max-w-md mx-auto">
                        <span className="text-6xl block mb-4">📭</span>
                        <p className="text-xl font-medium">No records yet</p>
                        <p className="mt-2">Attendance history will appear here once marked.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  history.map((record, idx) => (
                    <tr
                      key={idx}
                      className="hover:bg-green-50/50 dark:hover:bg-green-900/20 transition-colors"
                    >
                      <td className="px-8 py-6 text-stone-600 dark:text-slate-300">
                        {new Date(record.date).toLocaleDateString("en-US", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </td>
                      <td className="px-8 py-6 font-semibold text-stone-800 dark:text-white">
                        {record.studentName}
                      </td>
                      <td className="px-8 py-6">
                        <span
                          className={`inline-flex items-center px-6 py-3 rounded-full text-sm font-bold shadow-md ${
                            record.status === "Present"
                              ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300"
                              : "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400"
                          }`}
                        >
                          {record.status === "Present" ? "Present" : "Absent"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClassManager;