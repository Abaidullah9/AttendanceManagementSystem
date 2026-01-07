import { useEffect, useState } from "react";
import api from "../../api/axios";

const DashboardHome = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeSessions: 0,
    totalCourses: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get("/admin/stats");
        setStats(response.data);
      } catch (error) {
        console.error("Failed to fetch dashboard stats", error);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="space-y-8">
      {/* Stats Grid - Modern Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Total Users Card */}
        <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-500 to-blue-600 p-8 text-white shadow-xl transition-all duration-300 hover:scale-105 hover:shadow-2xl">
          <div className="absolute inset-0 bg-white/10 opacity-0 transition-opacity group-hover:opacity-100" />
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-blue-100 font-medium text-lg">Total Users</h3>
              <div className="text-4xl">👥</div>
            </div>
            <p className="text-5xl font-extrabold mb-2">{stats.totalUsers}</p>
            <p className="text-blue-100 text-sm opacity-90">Active in system</p>
          </div>
          <div className="absolute bottom-0 left-0 w-full h-1 bg-white/20" />
        </div>

        {/* Active Sessions Card */}
        <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-500 to-purple-600 p-8 text-white shadow-xl transition-all duration-300 hover:scale-105 hover:shadow-2xl">
          <div className="absolute inset-0 bg-white/10 opacity-0 transition-opacity group-hover:opacity-100" />
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-purple-100 font-medium text-lg">Active Sessions</h3>
              <div className="text-4xl">📅</div>
            </div>
            <p className="text-5xl font-extrabold mb-2">{stats.activeSessions}</p>
            <p className="text-purple-100 text-sm opacity-90">Current Semester</p>
          </div>
          <div className="absolute bottom-0 left-0 w-full h-1 bg-white/20" />
        </div>

        {/* Courses Card */}
        <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-orange-500 to-amber-500 p-8 text-white shadow-xl transition-all duration-300 hover:scale-105 hover:shadow-2xl">
          <div className="absolute inset-0 bg-white/10 opacity-0 transition-opacity group-hover:opacity-100" />
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-orange-100 font-medium text-lg">Courses</h3>
              <div className="text-4xl">📚</div>
            </div>
            <p className="text-5xl font-extrabold mb-2">{stats.totalCourses}</p>
            <p className="text-orange-100 text-sm opacity-90">Total subjects</p>
          </div>
          <div className="absolute bottom-0 left-0 w-full h-1 bg-white/20" />
        </div>
      </div>

      {/* System Status Section */}
      <div className="relative overflow-hidden rounded-3xl bg-white/80 dark:bg-midnight-900/90 backdrop-blur-lg border border-stone-200/50 dark:border-midnight-800/50 shadow-xl p-10">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 dark:from-blue-500/10 dark:to-purple-500/10" />
        <div className="relative z-10">
          <h3 className="text-2xl font-bold mb-4 text-stone-800 dark:text-white">
            System Status
          </h3>
          <p className="text-lg text-stone-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            System is running smoothly. Select an option from the sidebar to manage users, courses, sessions, or view detailed reports.
          </p>
          <div className="mt-6 flex items-center gap-3">
            <span className="inline-flex items-center px-4 py-2 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-sm font-medium">
              <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse" />
              All systems operational
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;