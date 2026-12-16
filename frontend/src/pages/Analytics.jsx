
import { useEffect, useState } from "react";
import {
  BarChart3,
  RefreshCw,
  CalendarDays,
  Users,
  TrendingUp,
  ClipboardCheck
} from "lucide-react";
import { api } from "../api";

const todayLocal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const daysAgo = days => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const statusColors = {
  Present: "#16834a",
  Absent: "#f59e0b",
  Late: "#0d9488",
  Excused: "#64748b"
};

export default function Analytics() {
  const [todayStats, setTodayStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);

  const [preset, setPreset] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");

    try {
      const todayResponse = await api("/dashboard/stats");
      setTodayStats(todayResponse.stats);

      let url = "/dashboard/analytics";

      if (startDate || endDate) {
        const params = new URLSearchParams();

        if (startDate) params.set("startDate", startDate);
        if (endDate) params.set("endDate", endDate);

        url += `?${params.toString()}`;
      }

      const analyticsResponse = await api(url);
      setAnalytics(analyticsResponse);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [startDate, endDate]);

  const applyPreset = value => {
    setPreset(value);

    const today = todayLocal();

    if (value === "all") {
      setStartDate("");
      setEndDate("");
    } else if (value === "today") {
      setStartDate(today);
      setEndDate(today);
    } else if (value === "7days") {
      setStartDate(daysAgo(6));
      setEndDate(today);
    } else if (value === "30days") {
      setStartDate(daysAgo(29));
      setEndDate(today);
    } else if (value === "month") {
      const d = new Date();
      const first = new Date(d.getFullYear(), d.getMonth(), 1);

      setStartDate(
        `${first.getFullYear()}-${String(first.getMonth() + 1).padStart(2, "0")}-${String(first.getDate()).padStart(2, "0")}`
      );

      setEndDate(today);
    }
  };

  const summary = analytics?.summary;

  const totalStatusRecords = summary
    ? summary.present + summary.absent + summary.late + summary.excused
    : 0;

  const daily = analytics?.daily || [];
  const students = analytics?.students || [];
  const classes = analytics?.classes || [];

  return (
    <div className="module-page">
      <div className="module-header">
        <div className="module-icon">
          <BarChart3 size={24} />
        </div>

        <div>
          <h1>Analytics</h1>
          <p>Attendance statistics and reports from your live database.</p>
        </div>
      </div>

      {error && <div className="form-error page-error">{error}</div>}

      {/* TODAY'S ATTENDANCE */}
      <div className="module-card">
        <div className="panel-header">
          <div>
            <h2>Today's Attendance</h2>
            <p>Attendance records marked today</p>
          </div>

          <button className="icon-action" onClick={load}>
            <RefreshCw size={16} />
          </button>
        </div>

        {loading ? (
          <div className="data-loading">Loading analytics...</div>
        ) : (
          <>
            <div className="analytics-summary-grid">
              <Metric
                label="Active Students"
                value={todayStats?.totalStudents || 0}
              />

              <Metric
                label="Attendance Records"
                value={todayStats?.attendanceToday || 0}
              />

              <Metric
                label="Attendance Rate"
                value={`${todayStats?.attendanceRate || 0}%`}
              />

              <Metric
                label="Classes"
                value={todayStats?.totalClasses || 0}
              />
            </div>

            <StatusBars
              values={{
                Present: todayStats?.presentToday || 0,
                Absent: todayStats?.absentToday || 0,
                Late: todayStats?.lateToday || 0,
                Excused: todayStats?.excusedToday || 0
              }}
            />
          </>
        )}
      </div>

      {/* DATE FILTER */}
      <div className="module-card">
        <div className="panel-header">
          <div>
            <h2>
              <CalendarDays size={18} style={{ display: "inline", marginRight: 8 }} />
              Attendance Report
            </h2>
            <p>View attendance across different dates</p>
          </div>
        </div>

        <div className="analytics-filter-row">
          {[
            ["all", "All Time"],
            ["today", "Today"],
            ["7days", "Last 7 Days"],
            ["30days", "Last 30 Days"],
            ["month", "This Month"]
          ].map(([value, label]) => (
            <button
              key={value}
              className={`analytics-filter-button ${preset === value ? "active" : ""}`}
              onClick={() => applyPreset(value)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="analytics-date-range">
          <div>
            <label>Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={e => {
                setPreset("custom");
                setStartDate(e.target.value);
              }}
            />
          </div>

          <div>
            <label>End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={e => {
                setPreset("custom");
                setEndDate(e.target.value);
              }}
            />
          </div>

          <button
            className="primary-button"
            onClick={load}
          >
            <RefreshCw size={16} />
            Refresh Report
          </button>
        </div>

        <p className="analytics-filter-description">
          {startDate || endDate
            ? `Showing attendance from ${startDate || "the beginning"} to ${endDate || "the latest date"}`
            : "Showing all attendance records from the beginning"}
        </p>
      </div>

      {/* OVERALL SUMMARY */}
      <div className="module-card">
        <div className="panel-header">
          <div>
            <h2>Overall Attendance Summary</h2>
            <p>Statistics for the selected date range</p>
          </div>
        </div>

        {loading ? (
          <div className="data-loading">Loading report...</div>
        ) : (
          <>
            <div className="analytics-summary-grid">
              <Metric
                label="Total Records"
                value={summary?.totalRecords || 0}
                icon={<ClipboardCheck size={18} />}
              />

              <Metric
                label="Overall Attendance"
                value={`${summary?.attendanceRate || 0}%`}
                icon={<TrendingUp size={18} />}
              />

              <Metric
                label="Present"
                value={summary?.present || 0}
              />

              <Metric
                label="Absent"
                value={summary?.absent || 0}
              />
            </div>

            <StatusBars
              values={{
                Present: summary?.present || 0,
                Absent: summary?.absent || 0,
                Late: summary?.late || 0,
                Excused: summary?.excused || 0
              }}
            />
          </>
        )}
      </div>

      {/* DAILY TREND */}
      <div className="module-card">
        <div className="panel-header">
          <div>
            <h2>Daily Attendance Trend</h2>
            <p>Attendance distribution for each recorded date</p>
          </div>
        </div>

        {daily.length === 0 ? (
          <div className="data-loading">
            No attendance records available for this period.
          </div>
        ) : (
          <div className="analytics-trend-list">
            {daily.map(day => (
              <div className="analytics-trend-item" key={day._id}>
                <div className="analytics-trend-date">
                  {new Date(`${day._id}T00:00:00`).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric"
                  })}
                </div>

                <div className="analytics-trend-bar">
                  {["Present", "Absent", "Late", "Excused"].map(status => {
                    const value = day[status] || 0;
                    const width = day.total
                      ? (value / day.total) * 100
                      : 0;

                    return width > 0 ? (
                      <div
                        key={status}
                        title={`${status}: ${value}`}
                        style={{
                          width: `${width}%`,
                          background: statusColors[status]
                        }}
                      />
                    ) : null;
                  })}
                </div>

                <strong>{day.total}</strong>

                <span className="analytics-trend-percentage">
                  {day.total
                    ? `${((day.Present / day.total) * 100).toFixed(0)}%`
                    : "0%"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* STUDENT ANALYTICS */}
      <div className="module-card">
        <div className="panel-header">
          <div>
            <h2>
              <Users size={18} style={{ display: "inline", marginRight: 8 }} />
              Student-wise Attendance
            </h2>
            <p>Attendance performance of individual students</p>
          </div>
        </div>

        {students.length === 0 ? (
          <div className="data-loading">No student attendance data.</div>
        ) : (
          <div className="analytics-table-wrapper">
            <table className="analytics-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Class</th>
                  <th>Present</th>
                  <th>Absent</th>
                  <th>Late</th>
                  <th>Records</th>
                  <th>Attendance</th>
                </tr>
              </thead>

              <tbody>
                {students.map(student => (
                  <tr key={student.studentId}>
                    <td>{student.name}</td>
                    <td>{student.className}</td>
                    <td>{student.present}</td>
                    <td>{student.absent}</td>
                    <td>{student.late}</td>
                    <td>{student.total}</td>
                    <td>
                      <div className="analytics-percentage-cell">
                        <strong>{student.percentage}%</strong>
                        <div className="analytics-mini-track">
                          <div
                            style={{
                              width: `${student.percentage}%`,
                              background:
                                student.percentage >= 75
                                  ? "#16834a"
                                  : "#f59e0b"
                            }}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CLASS ANALYTICS */}
      <div className="module-card">
        <div className="panel-header">
          <div>
            <h2>Class-wise Comparison</h2>
            <p>Compare attendance between classes</p>
          </div>
        </div>

        {classes.length === 0 ? (
          <div className="data-loading">No class attendance data.</div>
        ) : (
          <div className="analytics-class-grid">
            {classes.map(cls => (
              <div className="analytics-class-card" key={cls.classId}>
                <div className="analytics-class-name">{cls.name}</div>

                <div className="analytics-class-rate">
                  {cls.percentage}%
                </div>

                <div className="analytics-mini-track">
                  <div
                    style={{
                      width: `${cls.percentage}%`,
                      background:
                        cls.percentage >= 75
                          ? "#16834a"
                          : "#f59e0b"
                    }}
                  />
                </div>

                <div className="analytics-class-details">
                  <span>Present: {cls.present}</span>
                  <span>Absent: {cls.absent}</span>
                  <span>Records: {cls.total}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div className="analytics-metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function StatusBars({ values }) {
  const total = Object.values(values).reduce(
    (sum, value) => sum + value,
    0
  );

  return (
    <div className="analytics-bars">
      {Object.entries(values).map(([label, value]) => (
        <div className="analytics-bar-row" key={label}>
          <span>{label}</span>

          <div className="analytics-bar-track">
            <div
              className="analytics-bar-fill"
              style={{
                width: `${total ? (value / total) * 100 : 0}%`,
                background: statusColors[label]
              }}
            />
          </div>

          <strong>{value}</strong>
        </div>
      ))}
    </div>
  );
}
