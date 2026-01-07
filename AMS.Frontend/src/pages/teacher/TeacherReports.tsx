import { useEffect, useState } from "react";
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
import api from "../../api/axios";
import { useToast } from "../../context/ToastContext";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const TeacherReports = () => {
  const { showToast } = useToast();

  const [allocations, setAllocations] = useState<any[]>([]);
  const [selectedAllocationId, setSelectedAllocationId] = useState<number | string>("");

  const [startDate, setStartDate] = useState(
    new Date(new Date().setDate(new Date().getDate() - 30))
      .toISOString()
      .split("T")[0]
  );
  const [endDate, setEndDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const [reportData, setReportData] = useState<any>(null);
  const [chartData, setChartData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get("/Teacher/my-allocations").then((res) => {
      setAllocations(res.data);
      if (res.data.length > 0) {
        setSelectedAllocationId(res.data[0].id);
      }
    });
  }, []);

  useEffect(() => {
    if (selectedAllocationId) fetchReport();
  }, [selectedAllocationId, startDate, endDate]);

  const fetchReport = async () => {
    const alloc = allocations.find((a) => a.id == selectedAllocationId);
    if (!alloc) return;

    setLoading(true);
    try {
      const res = await api.get(
        `/Teacher/reports?courseId=${alloc.courseId}&sectionId=${alloc.sectionId}&startDate=${startDate}&endDate=${endDate}`
      );
      setReportData(res.data);

      const cData = res.data.chart || [];

      setChartData({
        labels: cData.map((d: any) => d.date),
        datasets: [
          {
            label: "Present",
            data: cData.map((d: any) => d.present),
            backgroundColor: "rgba(34, 197, 94, 0.8)",
            borderColor: "rgb(34, 197, 94)",
            borderWidth: 2,
            borderRadius: 8,
          },
          {
            label: "Absent",
            data: cData.map((d: any) => d.absent),
            backgroundColor: "rgba(239, 68, 68, 0.8)",
            borderColor: "rgb(239, 68, 68)",
            borderWidth: 2,
            borderRadius: 8,
          },
        ],
      });
    } catch (err) {
      console.error(err);
      showToast("Failed to fetch report", "error");
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = () => {
    if (!reportData) return;

    const doc = new jsPDF();
    const alloc = allocations.find((a) => a.id == selectedAllocationId);
    const title = alloc
      ? `${alloc.courseName} - ${alloc.sectionName}`
      : "Attendance Report";

    doc.setFontSize(20);
    doc.text(`Attendance Report: ${title}`, 14, 25);

    doc.setFontSize(12);
    doc.text(
      `Period: ${new Date(startDate).toLocaleDateString()} – ${new Date(endDate).toLocaleDateString()}`,
      14,
      35
    );

    const canvas = document.querySelector("canvas");
    if (canvas) {
      const chartImg = canvas.toDataURL("image/png");
      doc.addImage(chartImg, "PNG", 14, 45, 180, 90);
    }

    const tableData = reportData.table || [];

    autoTable(doc, {
      startY: 145,
      head: [["Student Name", "Present", "Absent", "Attendance %"]],
      body: tableData.map((row: any) => [
        row.studentName,
        row.totalPresent,
        row.totalAbsent,
        `${row.percentage.toFixed(1)}%`,
      ]),
      theme: "striped",
      headStyles: { fillColor: [34, 197, 94] }, // green-500
      alternateRowStyles: { fillColor: [240, 253, 244] },
    });

    doc.save(`Attendance_Report_${title.replace(/[^a-z0-9]/gi, '_')}.pdf`);
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "top" as const },
      tooltip: { mode: "index" as const, intersect: false },
    },
    scales: {
      x: { grid: { display: false } },
      y: { beginAtZero: true, grid: { color: "rgba(0,0,0,0.05)" } },
    },
  };

  const selectedAlloc = allocations.find((a) => a.id == selectedAllocationId);

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div>
          <h2 className="text-3xl font-extrabold text-stone-800 dark:text-white">
            Attendance Reports
          </h2>
          <p className="mt-2 text-lg text-stone-600 dark:text-slate-400">
            Analyze attendance trends for your assigned classes.
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="block text-sm font-bold text-stone-700 dark:text-slate-300 uppercase mb-2">
              Class
            </label>
            <select
              className="px-6 py-4 rounded-2xl bg-white/80 dark:bg-midnight-900/80 backdrop-blur border border-stone-300 dark:border-midnight-700 text-stone-800 dark:text-white focus:outline-none focus:ring-4 focus:ring-green-500/50 shadow-lg"
              value={selectedAllocationId}
              onChange={(e) => setSelectedAllocationId(e.target.value)}
            >
              <option value="">Select a class</option>
              {allocations.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.courseName} - {a.sectionName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-stone-700 dark:text-slate-300 uppercase mb-2">
              From
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-6 py-4 rounded-2xl bg-white/80 dark:bg-midnight-900/80 backdrop-blur border border-stone-300 dark:border-midnight-700 text-stone-800 dark:text-white focus:outline-none focus:ring-4 focus:ring-green-500/50"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-stone-700 dark:text-slate-300 uppercase mb-2">
              To
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-6 py-4 rounded-2xl bg-white/80 dark:bg-midnight-900/80 backdrop-blur border border-stone-300 dark:border-midnight-700 text-stone-800 dark:text-white focus:outline-none focus:ring-4 focus:ring-green-500/50"
            />
          </div>

          <button
            onClick={downloadPDF}
            disabled={!reportData || loading}
            className="group relative inline-flex items-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-green-500 to-emerald-600 px-8 py-4 text-white font-bold shadow-xl transition-all hover:scale-105 hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="text-xl">📄</span>
            Download PDF
            <div className="absolute inset-0 bg-white/20 opacity-0 transition-opacity group-hover:opacity-100" />
          </button>
        </div>
      </div>

      {/* Current Class Info */}
      {selectedAlloc && (
        <div className="p-6 rounded-3xl bg-gradient-to-br from-green-500/10 to-emerald-600/10 border border-green-200/50 dark:border-green-800/50">
          <p className="text-xl font-semibold text-stone-800 dark:text-white">
            Currently Viewing: <span className="text-green-600 dark:text-green-400">{selectedAlloc.courseName}</span> — Section <span className="text-green-600 dark:text-green-400">{selectedAlloc.sectionName}</span>
          </p>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-green-500 border-t-transparent mb-4" />
          <p className="text-lg text-stone-500 dark:text-slate-400">
            Generating report...
          </p>
        </div>
      )}

      {/* Chart & Summary Table */}
      {!loading && reportData && (
        <>
          {/* Attendance Trend Chart */}
          <div className="overflow-hidden rounded-3xl bg-white/80 dark:bg-midnight-900/90 backdrop-blur-lg border border-stone-200/50 dark:border-midnight-800/50 shadow-2xl p-8">
            <h3 className="text-2xl font-bold text-stone-800 dark:text-white mb-6 flex items-center gap-3">
              <span className="text-3xl">📊</span> Daily Attendance Trend
            </h3>
            <div className="h-96">
              {chartData && chartData.labels.length > 0 ? (
                <Bar data={chartData} options={chartOptions} />
              ) : (
                <div className="h-full flex items-center justify-center text-stone-500 dark:text-slate-400">
                  No daily data available for the selected period.
                </div>
              )}
            </div>
          </div>

          {/* Student Summary Table */}
          <div className="overflow-hidden rounded-3xl bg-white/80 dark:bg-midnight-900/90 backdrop-blur-lg border border-stone-200/50 dark:border-midnight-800/50 shadow-2xl">
            <div className="bg-gradient-to-r from-green-500/10 to-emerald-600/10 px-8 py-6 border-b border-stone-200 dark:border-midnight-800">
              <h3 className="text-2xl font-bold text-stone-800 dark:text-white flex items-center gap-3">
                <span className="text-3xl">👥</span> Student Attendance Summary
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-green-500/5 text-left text-sm font-semibold text-stone-700 dark:text-slate-300">
                    <th className="px-8 py-5">Student Name</th>
                    <th className="px-8 py-5">Present</th>
                    <th className="px-8 py-5">Absent</th>
                    <th className="px-8 py-5">Attendance %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200/50 dark:divide-midnight-800">
                  {(reportData.table || []).length > 0 ? (
                    (reportData.table || []).map((row: any) => (
                      <tr
                        key={row.studentName}
                        className="hover:bg-green-50/50 dark:hover:bg-green-900/20 transition-colors"
                      >
                        <td className="px-8 py-6 font-medium text-stone-800 dark:text-white">
                          {row.studentName}
                        </td>
                        <td className="px-8 py-6 text-green-600 dark:text-green-400 font-bold text-lg">
                          {row.totalPresent}
                        </td>
                        <td className="px-8 py-6 text-red-600 dark:text-red-400 font-bold text-lg">
                          {row.totalAbsent}
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-4">
                            <span className={`text-2xl font-extrabold ${row.percentage >= 75 ? "text-green-600" : "text-red-600"}`}>
                              {row.percentage.toFixed(1)}%
                            </span>
                            <div className="flex-1 h-4 bg-stone-200 dark:bg-midnight-800 rounded-full overflow-hidden">
                              <div
                                className={`h-full transition-all ${row.percentage >= 75 ? "bg-green-500" : "bg-red-500"}`}
                                style={{ width: `${row.percentage}%` }}
                              />
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="py-16 text-center text-stone-500 dark:text-slate-400">
                        No student attendance data for the selected period.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* No Selection / No Data */}
      {!loading && !reportData && selectedAllocationId && (
        <div className="text-center py-20">
          <span className="text-8xl block mb-6">📉</span>
          <p className="text-2xl font-medium text-stone-600 dark:text-slate-400">
            No attendance data available
          </p>
          <p className="mt-4 text-lg text-stone-500 dark:text-slate-500">
            Try adjusting the date range.
          </p>
        </div>
      )}
    </div>
  );
};

export default TeacherReports;