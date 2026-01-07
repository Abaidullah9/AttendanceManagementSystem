import { useEffect, useState } from "react";
import api from "../../api/axios";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useToast } from "../../context/ToastContext";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const StudentReports = () => {
  const { showToast } = useToast();
  const [startDate, setStartDate] = useState(
    new Date(new Date().setDate(new Date().getDate() - 30))
      .toISOString()
      .split("T")[0]
  );
  const [endDate, setEndDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchReport();
  }, [startDate, endDate]);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const res = await api.get(
        `/Student/report?startDate=${startDate}&endDate=${endDate}`
      );
      setData(res.data);
    } catch (err) {
      showToast("Failed to load attendance report", "error");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = () => {
    if (!data || !data.records) {
      showToast("No data available to download", "error");
      return;
    }

    const doc = new jsPDF();

    // Header
    doc.setFontSize(20);
    doc.text("My Attendance Report", 14, 25);

    doc.setFontSize(12);
    doc.text(`Period: ${new Date(startDate).toLocaleDateString()} – ${new Date(endDate).toLocaleDateString()}`, 14, 35);

    // Chart Image
    const canvas = document.querySelector("canvas");
    if (canvas) {
      const chartImg = canvas.toDataURL("image/png");
      doc.addImage(chartImg, "PNG", 14, 45, 180, 90);
    }

    // Course Summary Table
    let yPos = 145;
    doc.setFontSize(16);
    doc.text("Course Summary", 14, yPos);

    autoTable(doc, {
      startY: yPos + 10,
      head: [["Course", "Present", "Absent", "Attendance %"]],
      body: (data.summary || []).map((s: any) => [
        s.courseName,
        s.present,
        s.absent,
        `${s.percentage.toFixed(1)}%`,
      ]),
      theme: "striped",
      headStyles: { fillColor: [99, 102, 241] }, // Indigo-500
      alternateRowStyles: { fillColor: [239, 246, 255] },
    });

    // Detailed Records
    // @ts-ignore
    const finalY = doc.lastAutoTable.finalY + 20;
    doc.setFontSize(16);
    doc.text("Detailed Attendance History", 14, finalY);

    autoTable(doc, {
      startY: finalY + 10,
      head: [["Date", "Course", "Status"]],
      body: (data.records || []).map((r: any) => [
        new Date(r.date).toLocaleDateString("en-US", {
          weekday: "short",
          year: "numeric",
          month: "short",
          day: "numeric",
        }),
        r.courseName,
        r.status,
      ]),
      theme: "grid",
      headStyles: { fillColor: [55, 48, 163] }, // Indigo-700
    });

    doc.save(`Attendance_Report_${startDate}_to_${endDate}.pdf`);
  };

  const chartData = {
    labels: data?.summary?.map((s: any) => s.courseName) || [],
    datasets: [
      {
        label: "Attendance Percentage",
        data: data?.summary?.map((s: any) => s.percentage) || [],
        backgroundColor: data?.summary?.map((s: any) =>
          s.percentage >= 75
            ? "rgba(34, 197, 94, 0.8)"   // green-500
            : "rgba(239, 68, 68, 0.8)"   // red-500
        ),
        borderColor: data?.summary?.map((s: any) =>
          s.percentage >= 75 ? "rgb(34, 197, 94)" : "rgb(239, 68, 68)"
        ),
        borderWidth: 2,
        borderRadius: 8,
      },
    ],
  };

  const chartOptions = {
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: (ctx: any) => `${ctx.raw.toFixed(1)}%` } },
    },
    scales: {
      y: {
        max: 100,
        ticks: { callback: (value: any) => `${value}%` },
        grid: { color: "rgba(0,0,0,0.05)" },
      },
      x: { grid: { display: false } },
    },
  };

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div>
          <h2 className="text-3xl font-extrabold text-stone-800 dark:text-white">
            Attendance Report
          </h2>
          <p className="mt-2 text-lg text-stone-600 dark:text-slate-400">
            Track your attendance across all enrolled courses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-5 py-3 rounded-2xl bg-white/80 dark:bg-midnight-900/80 backdrop-blur border border-stone-300 dark:border-midnight-700 text-stone-800 dark:text-white focus:outline-none focus:ring-4 focus:ring-indigo-500/50"
          />
          <span className="text-stone-500 dark:text-slate-400 font-medium">to</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="px-5 py-3 rounded-2xl bg-white/80 dark:bg-midnight-900/80 backdrop-blur border border-stone-300 dark:border-midnight-700 text-stone-800 dark:text-white focus:outline-none focus:ring-4 focus:ring-indigo-500/50"
          />

          <button
            onClick={downloadPDF}
            disabled={loading || !data}
            className="group relative inline-flex items-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 px-8 py-4 text-white font-bold shadow-xl transition-all hover:scale-105 hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="text-xl">📄</span>
            Download PDF
            <div className="absolute inset-0 bg-white/20 opacity-0 transition-opacity group-hover:opacity-100" />
          </button>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent mb-4" />
          <p className="text-lg text-stone-500 dark:text-slate-400">
            Generating your attendance report...
          </p>
        </div>
      )}

      {/* Main Content */}
      {!loading && data && (
        <>
          {/* Chart + Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Attendance Bar Chart */}
            <div className="overflow-hidden rounded-3xl bg-white/80 dark:bg-midnight-900/90 backdrop-blur-lg border border-stone-200/50 dark:border-midnight-800/50 shadow-2xl p-8">
              <h3 className="text-2xl font-bold text-stone-800 dark:text-white mb-6 flex items-center gap-3">
                <span className="text-3xl">📊</span> Attendance Overview
              </h3>
              <div className="h-80">
                <Bar data={chartData} options={chartOptions} />
              </div>
            </div>

            {/* Course Summary Cards */}
            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-stone-800 dark:text-white flex items-center gap-3">
                <span className="text-3xl">🎯</span> Course Summary
              </h3>
              <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                {data.summary?.map((course: any) => (
                  <div
                    key={course.courseName}
                    className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 p-6 border border-stone-200/50 dark:border-midnight-800/50 shadow-lg transition-all hover:scale-[1.02]"
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-xl font-bold text-stone-800 dark:text-white">
                          {course.courseName}
                        </p>
                        <p className="text-sm text-stone-600 dark:text-slate-400 mt-1">
                          Present: <span className="font-semibold text-green-600">{course.present}</span> | 
                          Absent: <span className="font-semibold text-red-600 ml-2">{course.absent}</span>
                        </p>
                      </div>
                      <div className={`text-4xl font-extrabold ${course.percentage >= 75 ? "text-green-600" : "text-red-600"}`}>
                        {course.percentage.toFixed(1)}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Detailed History Table */}
          <div className="overflow-hidden rounded-3xl bg-white/80 dark:bg-midnight-900/90 backdrop-blur-lg border border-stone-200/50 dark:border-midnight-800/50 shadow-2xl">
            <div className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 px-8 py-6 border-b border-stone-200 dark:border-midnight-800">
              <h3 className="text-2xl font-bold text-stone-800 dark:text-white flex items-center gap-3">
                <span className="text-3xl">📋</span> Detailed Attendance History
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-indigo-500/5 text-left text-sm font-semibold text-stone-700 dark:text-slate-300">
                    <th className="px-8 py-5">Date</th>
                    <th className="px-8 py-5">Course</th>
                    <th className="px-8 py-5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200/50 dark:divide-midnight-800">
                  {data.records?.length > 0 ? (
                    data.records.map((record: any, idx: number) => (
                      <tr
                        key={idx}
                        className="hover:bg-indigo-50/50 dark:hover:bg-indigo-900/20 transition-colors"
                      >
                        <td className="px-8 py-6 text-stone-600 dark:text-slate-300">
                          {new Date(record.date).toLocaleDateString("en-US", {
                            weekday: "short",
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </td>
                        <td className="px-8 py-6 font-medium text-stone-800 dark:text-white">
                          {record.courseName}
                        </td>
                        <td className="px-8 py-6">
                          <span
                            className={`inline-flex items-center px-5 py-2 rounded-full text-sm font-bold ${
                              record.status === "Present"
                                ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300"
                                : "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400"
                            }`}
                          >
                            {record.status === "Present" ? "✓ Present" : "✗ Absent"}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3} className="py-16 text-center text-stone-500 dark:text-slate-400">
                        No attendance records found for the selected period.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* No Data State */}
      {!loading && !data && (
        <div className="text-center py-20">
          <span className="text-8xl block mb-6">📉</span>
          <p className="text-2xl font-medium text-stone-600 dark:text-slate-400">
            No attendance data available
          </p>
          <p className="mt-4 text-lg text-stone-500 dark:text-slate-500">
            Try adjusting the date range or contact your administrator.
          </p>
        </div>
      )}
    </div>
  );
};

export default StudentReports;