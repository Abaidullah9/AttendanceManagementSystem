import { useEffect, useState } from "react";
import api from "../../api/axios";

const StudentDashboard = () => {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/Student/my-courses")
      .then((res) => setCourses(res.data))
      .catch((err) => console.error("Failed to load courses", err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div>
          <h2 className="text-3xl font-extrabold text-stone-800 dark:text-white">
            My Registered Courses
          </h2>
          <p className="mt-2 text-lg text-stone-600 dark:text-slate-400">
            View all courses you're currently enrolled in this semester.
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-stone-500 dark:text-slate-500">
            Total Enrolled
          </p>
          <p className="text-4xl font-bold text-stone-800 dark:text-white">
            {courses.length}
          </p>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-500 border-t-transparent mb-4" />
          <p className="text-lg text-stone-500 dark:text-slate-400">
            Loading your courses...
          </p>
        </div>
      )}

      {/* Empty State */}
      {!loading && courses.length === 0 && (
        <div className="overflow-hidden rounded-3xl bg-white/80 dark:bg-midnight-900/90 backdrop-blur-lg border border-stone-200/50 dark:border-midnight-800/50 shadow-2xl p-16 text-center">
          <span className="text-8xl block mb-6">📚</span>
          <h3 className="text-2xl font-bold text-stone-700 dark:text-white mb-3">
            No Courses Yet
          </h3>
          <p className="text-lg text-stone-500 dark:text-slate-400 max-w-md mx-auto">
            You are not enrolled in any courses for the current semester. Contact your admin if this seems incorrect.
          </p>
        </div>
      )}

      {/* Courses Grid */}
      {!loading && courses.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {courses.map((course, index) => (
            <div
              key={index}
              className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 p-1 shadow-xl transition-all hover:scale-[1.03] hover:shadow-2xl"
            >
              <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative h-full bg-white dark:bg-midnight-900 rounded-[22px] p-8 flex flex-col justify-between">
                {/* Top Section */}
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="p-4 bg-indigo-100 dark:bg-indigo-900/40 rounded-2xl text-indigo-600 dark:text-indigo-300">
                      <span className="text-4xl">📖</span>
                    </div>
                    <span className="px-4 py-2 bg-stone-100 dark:bg-midnight-800 rounded-full text-sm font-bold text-stone-600 dark:text-slate-300">
                      {course.courseCode}
                    </span>
                  </div>

                  <h3 className="text-2xl font-extrabold text-stone-800 dark:text-white mb-3 line-clamp-2">
                    {course.courseName}
                  </h3>

                  <p className="text-stone-600 dark:text-slate-400 mb-6">
                    <span className="font-semibold">Section:</span>{" "}
                    {course.sectionName}
                  </p>
                </div>

                {/* Instructor */}
                <div className="flex items-center gap-4 pt-6 border-t border-stone-200/50 dark:border-midnight-800">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xl font-bold shadow-lg">
                    {course.teacherName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-xs uppercase font-bold text-stone-500 dark:text-slate-500">
                      Instructor
                    </p>
                    <p className="text-lg font-semibold text-stone-800 dark:text-white">
                      {course.teacherName}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;