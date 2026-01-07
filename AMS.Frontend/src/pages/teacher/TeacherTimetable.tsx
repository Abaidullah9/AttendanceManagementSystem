import { useEffect, useState } from "react";
import api from "../../api/axios";

interface TimetableEntry {
  day: string;
  startTime: string;
  endTime: string;
  courseName: string;
  sectionName: string;
  room: string;
}

const TeacherTimetable = () => {
  const [schedule, setSchedule] = useState<TimetableEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

  useEffect(() => {
    api
      .get("/Teacher/my-timetable")
      .then((res) => setSchedule(res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-extrabold text-stone-800 dark:text-white">
          My Weekly Schedule
        </h2>
        <p className="mt-2 text-lg text-stone-600 dark:text-slate-400">
          Overview of all your classes across the week.
        </p>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-green-500 border-t-transparent mb-4" />
          <p className="text-lg text-stone-500 dark:text-slate-400">
            Loading your timetable...
          </p>
        </div>
      )}

      {/* Timetable Grid */}
      {!loading && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
          {days.map((day) => {
            const dayEntries = schedule
              .filter((s) => s.day === day)
              .sort((a, b) => a.startTime.localeCompare(b.startTime));

            return (
              <div
                key={day}
                className="overflow-hidden rounded-3xl bg-white/80 dark:bg-midnight-900/90 backdrop-blur-lg border border-stone-200/50 dark:border-midnight-800/50 shadow-2xl"
              >
                <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-6 text-white">
                  <h3 className="text-2xl font-bold text-center">{day}</h3>
                </div>

                <div className="p-6 space-y-5 min-h-96">
                  {dayEntries.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center text-stone-500 dark:text-slate-500">
                      <span className="text-6xl mb-4">🕐</span>
                      <p className="text-lg font-medium">No classes scheduled</p>
                      <p className="text-sm mt-2">Enjoy your free day!</p>
                    </div>
                  ) : (
                    dayEntries.map((entry, idx) => (
                      <div
                        key={idx}
                        className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 p-5 text-white shadow-lg transition-all hover:scale-[1.02] hover:shadow-xl"
                      >
                        <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl" />
                        <div className="relative z-10">
                          <p className="text-lg font-bold">{entry.courseName}</p>
                          <p className="text-sm opacity-90 mt-1">
                            Section: {entry.sectionName}
                          </p>
                          <p className="text-sm font-mono mt-3 opacity-90">
                            ⏰ {entry.startTime.slice(0, 5)} – {entry.endTime.slice(0, 5)}
                          </p>
                          <p className="text-sm mt-3 opacity-90 font-medium">
                            📍 Room {entry.room}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TeacherTimetable;