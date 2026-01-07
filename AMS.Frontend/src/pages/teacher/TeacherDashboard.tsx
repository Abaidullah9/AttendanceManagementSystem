import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

interface Allocation {
  courseId: number;
  courseName: string;
  courseCode: string;
  sectionId: number;
  sectionName: string;
}

const TeacherDashboard = () => {
  const [allocations, setAllocations] = useState<Allocation[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAllocations();
  }, []);

  const fetchAllocations = async () => {
    try {
      const res = await api.get("/Teacher/my-allocations");
      setAllocations(res.data);
    } catch (error) {
      console.error("Failed to fetch classes", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div>
          <h2 className="text-3xl font-extrabold text-stone-800 dark:text-white">
            My Classes
          </h2>
          <p className="mt-2 text-lg text-stone-600 dark:text-slate-400">
            Manage attendance and view details for all your assigned courses.
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-stone-500 dark:text-slate-500">
            Total Classes
          </p>
          <p className="text-4xl font-bold text-stone-800 dark:text-white">
            {allocations.length}
          </p>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-green-500 border-t-transparent mb-4" />
          <p className="text-lg text-stone-500 dark:text-slate-400">
            Loading your classes...
          </p>
        </div>
      )}

      {/* Empty State */}
      {!loading && allocations.length === 0 && (
        <div className="overflow-hidden rounded-3xl bg-white/80 dark:bg-midnight-900/90 backdrop-blur-lg border border-stone-200/50 dark:border-midnight-800/50 shadow-2xl p-16 text-center">
          <span className="text-8xl block mb-6">📚</span>
          <h3 className="text-2xl font-bold text-stone-700 dark:text-white mb-3">
            No Classes Assigned
          </h3>
          <p className="text-lg text-stone-500 dark:text-slate-400 max-w-md mx-auto">
            You have not been assigned any courses yet. Contact your administrator for allocation.
          </p>
        </div>
      )}

      {/* Classes Grid */}
      {!loading && allocations.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {allocations.map((alloc) => (
            <div
              key={`${alloc.courseId}-${alloc.sectionId}`}
              onClick={() =>
                navigate(`/teacher/class/${alloc.courseId}/${alloc.sectionId}`)
              }
              className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-green-500 to-emerald-600 p-1 shadow-2xl cursor-pointer transition-all hover:scale-[1.03] hover:shadow-3xl"
            >
              <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity rounded-3xl" />
              <div className="relative h-full bg-white dark:bg-midnight-900 rounded-[22px] p-8 flex flex-col justify-between transition-all">
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="p-4 bg-green-100 dark:bg-green-900/40 rounded-2xl text-green-600 dark:text-green-300">
                      <svg
                        className="w-10 h-10"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.5"
                          d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                        />
                      </svg>
                    </div>
                    <span className="px-4 py-2 bg-stone-100 dark:bg-midnight-800 rounded-full text-sm font-bold text-stone-600 dark:text-slate-300">
                      {alloc.courseCode}
                    </span>
                  </div>

                  <h3 className="text-2xl font-extrabold text-stone-800 dark:text-white mb-4 line-clamp-2">
                    {alloc.courseName}
                  </h3>

                  <p className="text-stone-600 dark:text-slate-400">
                    <span className="font-semibold">Section:</span>{" "}
                    <span className="text-green-600 dark:text-green-400 font-bold">
                      {alloc.sectionName}
                    </span>
                  </p>
                </div>

                <div className="mt-8 flex items-center justify-end text-green-600 dark:text-green-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-sm font-medium mr-2">Manage Class</span>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TeacherDashboard;