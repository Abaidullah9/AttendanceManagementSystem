import { useEffect, useState } from "react";
import api from "../../api/axios";
import { useToast } from "../../context/ToastContext";

const ManageAllocations = () => {
  const [allocations, setAllocations] = useState<{
    teachers: any[];
    students: any[];
  }>({ teachers: [], students: [] });
  const { showToast } = useToast();

  // Data for Dropdowns
  const [teachers, setTeachers] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [sections, setSections] = useState<any[]>([]);

  // Form States
  const [teacherForm, setTeacherForm] = useState({
    teacherId: "",
    courseId: "",
    sectionId: "",
  });
  const [studentForm, setStudentForm] = useState({
    studentId: "",
    courseId: "",
    sectionId: "",
  });

  useEffect(() => {
    fetchData();
    fetchDropdowns();
  }, []);

  const fetchData = async () => {
    const res = await api.get("/Admin/assignments");
    setAllocations(res.data);
  };

  const fetchDropdowns = async () => {
    const [uRes, cRes, sRes] = await Promise.all([
      api.get("/Admin/users"),
      api.get("/Admin/courses"),
      api.get("/Admin/sections"),
    ]);

    setTeachers(uRes.data.filter((u: any) => u.role === "Teacher"));
    setStudents(uRes.data.filter((u: any) => u.role === "Student"));
    setCourses(cRes.data);
    setSections(sRes.data);
  };

  const handleAssignTeacher = async (e: React.FormEvent) => {
    e.preventDefault();

    const alreadyAssigned = allocations.teachers.find(
      (t) =>
        t.courseId === parseInt(teacherForm.courseId) &&
        t.sectionId === parseInt(teacherForm.sectionId)
    );

    if (alreadyAssigned) {
      showToast(
        `Error: ${alreadyAssigned.name} is already teaching this course for this section.`,
        "error"
      );
      return;
    }

    try {
      await api.post("/Admin/assign-teacher", teacherForm);
      showToast("Teacher Assigned Successfully!", "success");
      fetchData();
      setTeacherForm({ teacherId: "", courseId: "", sectionId: "" }); // Reset form
    } catch {
      showToast("Failed to assign teacher.", "error");
    }
  };

  const handleEnrollStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/Admin/enroll-student", studentForm);
      showToast("Student Enrolled!", "success");
      fetchData();
      setStudentForm({ studentId: "", courseId: "", sectionId: "" }); // Reset form
    } catch {
      showToast("Failed to enroll student.", "error");
    }
  };

  return (
    <div className="space-y-10 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-extrabold text-stone-800 dark:text-white">
          Allocations & Enrollments
        </h2>
        <div className="flex items-center gap-3 text-sm text-stone-500 dark:text-slate-400">
          <span className="w-3 h-3 bg-blue-500 rounded-full" />
          Teachers
          <span className="w-3 h-3 bg-green-500 rounded-full ml-4" />
          Students
        </div>
      </div>

      {/* Assignment & Enrollment Cards */}
      <div className="grid md:grid-cols-2 gap-8">
        {/* Assign Teacher Card */}
        <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-500 to-blue-600 p-8 shadow-2xl transition-all hover:scale-[1.02] hover:shadow-3xl">
          <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative z-10 text-white">
            <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
              <span className="text-3xl">👨‍🏫</span> Assign Teacher to Course
            </h3>
            <form onSubmit={handleAssignTeacher} className="space-y-5">
              <select
                className="w-full px-5 py-4 rounded-2xl bg-white/20 backdrop-blur-md text-white placeholder-white/70 border border-white/30 focus:outline-none focus:ring-4 focus:ring-white/50"
                onChange={(e) =>
                  setTeacherForm({ ...teacherForm, teacherId: e.target.value })
                }
                value={teacherForm.teacherId}
                required
              >
                <option value="" className="text-gray-800">
                  Select Teacher
                </option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id} className="text-gray-800">
                    {t.name}
                  </option>
                ))}
              </select>

              <select
                className="w-full px-5 py-4 rounded-2xl bg-white/20 backdrop-blur-md text-white placeholder-white/70 border border-white/30 focus:outline-none focus:ring-4 focus:ring-white/50"
                onChange={(e) =>
                  setTeacherForm({ ...teacherForm, courseId: e.target.value })
                }
                value={teacherForm.courseId}
                required
              >
                <option value="" className="text-gray-800">
                  Select Course
                </option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id} className="text-gray-800">
                    {c.name}
                  </option>
                ))}
              </select>

              <select
                className="w-full px-5 py-4 rounded-2xl bg-white/20 backdrop-blur-md text-white placeholder-white/70 border border-white/30 focus:outline-none focus:ring-4 focus:ring-white/50"
                onChange={(e) =>
                  setTeacherForm({ ...teacherForm, sectionId: e.target.value })
                }
                value={teacherForm.sectionId}
                required
              >
                <option value="" className="text-gray-800">
                  Select Section
                </option>
                {sections.map((s) => (
                  <option key={s.id} value={s.id} className="text-gray-800">
                    {s.name}
                  </option>
                ))}
              </select>

              <button
                type="submit"
                className="w-full py-4 bg-white text-blue-600 rounded-2xl font-bold text-lg hover:bg-blue-50 transition-all shadow-lg hover:shadow-xl"
              >
                Assign Teacher
              </button>
            </form>
          </div>
        </div>

        {/* Enroll Student Card */}
        <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-green-500 to-emerald-600 p-8 shadow-2xl transition-all hover:scale-[1.02] hover:shadow-3xl">
          <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative z-10 text-white">
            <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
              <span className="text-3xl">🎓</span> Enroll Student in Course
            </h3>
            <form onSubmit={handleEnrollStudent} className="space-y-5">
              <select
                className="w-full px-5 py-4 rounded-2xl bg-white/20 backdrop-blur-md text-white placeholder-white/70 border border-white/30 focus:outline-none focus:ring-4 focus:ring-white/50"
                onChange={(e) =>
                  setStudentForm({ ...studentForm, studentId: e.target.value })
                }
                value={studentForm.studentId}
                required
              >
                <option value="" className="text-gray-800">
                  Select Student
                </option>
                {students.map((s) => (
                  <option key={s.id} value={s.id} className="text-gray-800">
                    {s.name}
                  </option>
                ))}
              </select>

              <select
                className="w-full px-5 py-4 rounded-2xl bg-white/20 backdrop-blur-md text-white placeholder-white/70 border border-white/30 focus:outline-none focus:ring-4 focus:ring-white/50"
                onChange={(e) =>
                  setStudentForm({ ...studentForm, courseId: e.target.value })
                }
                value={studentForm.courseId}
                required
              >
                <option value="" className="text-gray-800">
                  Select Course
                </option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id} className="text-gray-800">
                    {c.name}
                  </option>
                ))}
              </select>

              <select
                className="w-full px-5 py-4 rounded-2xl bg-white/20 backdrop-blur-md text-white placeholder-white/70 border border-white/30 focus:outline-none focus:ring-4 focus:ring-white/50"
                onChange={(e) =>
                  setStudentForm({ ...studentForm, sectionId: e.target.value })
                }
                value={studentForm.sectionId}
                required
              >
                <option value="" className="text-gray-800">
                  Select Section
                </option>
                {sections.map((s) => (
                  <option key={s.id} value={s.id} className="text-gray-800">
                    {s.name}
                  </option>
                ))}
              </select>

              <button
                type="submit"
                className="w-full py-4 bg-white text-green-600 rounded-2xl font-bold text-lg hover:bg-green-50 transition-all shadow-lg hover:shadow-xl"
              >
                Enroll Student
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Allocations Table */}
      <div className="overflow-hidden rounded-3xl bg-white/80 dark:bg-midnight-900/90 backdrop-blur-lg border border-stone-200/50 dark:border-midnight-800/50 shadow-2xl">
        <div className="p-8 border-b border-stone-200 dark:border-midnight-800">
          <h3 className="text-2xl font-bold text-stone-800 dark:text-white">
            Current Allocations
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-blue-500/10 to-green-500/10 text-left text-sm font-semibold text-stone-700 dark:text-slate-300">
                <th className="px-8 py-5">Type</th>
                <th className="px-8 py-5">Name</th>
                <th className="px-8 py-5">Course</th>
                <th className="px-8 py-5">Section</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200/50 dark:divide-midnight-800">
              {allocations.teachers.map((t: any) => (
                <tr
                  key={"t" + t.id}
                  className="hover:bg-blue-50/50 dark:hover:bg-blue-900/20 transition-colors"
                >
                  <td className="px-8 py-6">
                    <span className="inline-flex items-center px-4 py-2 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-sm font-medium">
                      👨‍🏫 Teacher
                    </span>
                  </td>
                  <td className="px-8 py-6 font-medium text-stone-800 dark:text-white">
                    {t.name}
                  </td>
                  <td className="px-8 py-6 text-stone-600 dark:text-slate-300">
                    {t.course}
                  </td>
                  <td className="px-8 py-6 text-stone-600 dark:text-slate-300">
                    {t.section}
                  </td>
                </tr>
              ))}
              {allocations.students.map((s: any) => (
                <tr
                  key={"s" + s.id}
                  className="hover:bg-green-50/50 dark:hover:bg-green-900/20 transition-colors"
                >
                  <td className="px-8 py-6">
                    <span className="inline-flex items-center px-4 py-2 rounded-full bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 text-sm font-medium">
                      🎓 Student
                    </span>
                  </td>
                  <td className="px-8 py-6 font-medium text-stone-800 dark:text-white">
                    {s.name}
                  </td>
                  <td className="px-8 py-6 text-stone-600 dark:text-slate-300">
                    {s.course}
                  </td>
                  <td className="px-8 py-6 text-stone-600 dark:text-slate-300">
                    {s.section}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {allocations.teachers.length === 0 && allocations.students.length === 0 && (
            <div className="text-center py-12 text-stone-500 dark:text-slate-400">
              No allocations or enrollments yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ManageAllocations;