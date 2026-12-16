import { useEffect, useState, useCallback, useRef } from "react";
import {
  ClipboardCheck,
  RefreshCw,
  Save,
  CheckCircle2,
  Lock, Unlock,
} from "lucide-react";
import { getUser } from "../api";
import { api } from "../api";

const todayLocal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const statuses = ["Present", "Absent", "Late", "Excused"];

export default function Attendance() {
  const [classes, setClasses] = useState([]);
  const [classId, setClassId] = useState("");
  const [date, setDate] = useState(todayLocal());
  const [students, setStudents] = useState([]);
  const [records, setRecords] = useState({});
  const originalRecordsRef = useRef({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [locked, setLocked] = useState(false);
  const [workflowStatus, setWorkflowStatus] = useState("Draft");
  const [permissions, setPermissions] = useState({headmasterLock:false});
  const [audit, setAudit] = useState([]);
  const currentUser = getUser() || {};

  useEffect(() => {
    Promise.all([api("/classes"), currentUser.role === "headmaster" ? api("/settings/attendance").catch(()=>({settings:{}})) : Promise.resolve({settings:{}})])
      .then(([r,ps]) => {
        setClasses(r.classes || []); setPermissions(ps.settings||{});
        if (r.classes?.length) {
          setClassId(r.classes[0]._id);
        }
      })
      .catch((e) => setError(e.message));
  }, []);

  const load = useCallback(async (selectedClass = classId, selectedDate = date) => {
    if (!selectedClass || !selectedDate) return;

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const [sr, ar] = await Promise.all([
        api(
          `/students?limit=100&classId=${encodeURIComponent(selectedClass)}`
        ),
        api(
          `/attendance?classId=${encodeURIComponent(selectedClass)}&date=${encodeURIComponent(selectedDate)}`
        ),
      ]);

      setLocked(!!ar.locked); setWorkflowStatus(ar.workflowStatus||"Draft");
      if (currentUser.role === "admin") { try { const log = await api(`/attendance/audit?classId=${encodeURIComponent(selectedClass)}&date=${encodeURIComponent(selectedDate)}`); setAudit(log.logs || []); } catch {} }
      const list = sr.students || [];
      const mapped = {};
      const savedRecords = {};

      // Keep only records that actually exist in MongoDB as the original
      // attendance. These are the only records that can require a correction reason.
      (ar.attendance || []).forEach((a) => {
        const studentId = a.student?._id || a.student;
        if (studentId) {
          mapped[studentId] = a.status;
          savedRecords[studentId] = a.status;
        }
      });

      // Present is only a UI default for students without a saved record.
      // It must not be treated as previously submitted attendance.
      list.forEach((student) => {
        if (!mapped[student._id]) {
          mapped[student._id] = "Present";
        }
      });

      // Only update state if this is still the selected class/date
      setStudents(list);
      setRecords(mapped);
      originalRecordsRef.current = savedRecords;
    } catch (e) {
      setError(e.message);
      setStudents([]);
      setRecords({});
    } finally {
      setLoading(false);
    }
  }, [classId, date]);

  useEffect(() => {
    if (classId && date) {
      load(classId, date);
    }
  }, [classId, date, load]);

  const update = (id, status) => {
    setRecords((prev) => ({
      ...prev,
      [id]: status,
    }));
  };

  const setAll = (status) => {
    setRecords(
      Object.fromEntries(students.map((student) => [student._id, status]))
    );
  };

  const save = async () => {
    if (!classId || !students.length || locked) return;

    // Capture class and date before starting the save
    const selectedClass = classId;
    const selectedDate = date;
    const currentStudents = [...students];
    const currentRecords = { ...records };
    const changedExisting = currentStudents.some(student => originalRecordsRef.current[student._id] !== undefined && originalRecordsRef.current[student._id] !== (currentRecords[student._id] || "Present"));
    const correctionReason = changedExisting ? prompt("Reason for attendance correction (minimum 5 characters):") : "";
    if (changedExisting && (!correctionReason || correctionReason.trim().length < 5)) { setError("Correction cancelled. Please provide a reason of at least 5 characters."); return; }

    setSaving(true);
    setError("");
    setMessage("");

    let saved = 0;
    const failed = [];

    try {
      for (const student of currentStudents) {
        try {
          await api("/attendance", {
            method: "POST",
            body: JSON.stringify({
              studentId: student._id,
              classId: selectedClass,
              date: selectedDate,
              status: currentRecords[student._id] || "Present",
              reason: correctionReason,
            }),
          });

          saved++;
        } catch (e) {
          failed.push(
            `${student.firstName} ${student.lastName}: ${e.message}`
          );
        }
      }

      if (failed.length) {
        setError(
          `${saved} saved. ${failed.length} failed: ${failed.slice(0, 3).join("; ")}`
        );
      } else {
        const submitted = await api("/attendance/submit", { method: "POST", body: JSON.stringify({ classId: selectedClass, date: selectedDate }) });
        setMessage(`${submitted.message} — saved ${saved} student records for ${selectedDate}.`);
      }

      // Reload the exact class/date that was saved
      await load(selectedClass, selectedDate);
    } finally {
      setSaving(false);
    }
  };

  const toggleLock = async () => {
    try { setError(""); const r = await api("/attendance/lock", { method: "POST", body: JSON.stringify({ classId, date, locked: !locked }) }); setMessage(r.message); setLocked(!locked); await load(classId,date); } catch(e) { setError(e.message); }
  };

  const markedCount = students.filter(
    (student) => records[student._id]
  ).length;

  return (
    <div className="module-page">
      <div className="module-header">
        <div className="module-icon">
          <ClipboardCheck size={24} />
        </div>

        <div>
          <h1>Attendance Management</h1>
          <p>Record daily attendance by class and date.</p>
        </div>
      </div>

      <div className="module-card">
        <div className="attendance-controls">
          <label>
            Class
            <select
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
            >
              <option value="">Select class</option>
              {classes.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.className} - {c.section} ({c.academicYear})
                </option>
              ))}
            </select>
          </label>

          <label>
            Date
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>

          <button
            className="secondary-button"
            onClick={() => load(classId, date)}
            disabled={loading || saving}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {(currentUser.role === "admin" || (currentUser.role === "headmaster" && permissions.headmasterLock && !locked)) && classId && <button className="secondary-button" onClick={toggleLock} disabled={loading || saving}>{locked ? <Unlock size={16}/> : <Lock size={16}/>} {locked ? "Unlock Attendance" : "Lock Attendance"}</button>}
        {locked && <div className="form-error page-error">Attendance is locked. Only Admin can unlock it.</div>}
        {error && <div className="form-error page-error">{error}</div>}

        {message && (
          <div className="success-message">
            <CheckCircle2 size={17} />
            {message}
          </div>
        )}

        {loading ? (
          <div className="data-loading">Loading class attendance...</div>
        ) : !classId ? (
          <div className="empty-students">
            Create a class first to begin marking attendance.
          </div>
        ) : students.length === 0 ? (
          <div className="empty-students">
            <ClipboardCheck size={40} />
            <h3>No active students in this class</h3>
          </div>
        ) : (
          <>
            <div className="attendance-toolbar"><span className={`workflow-pill workflow-${workflowStatus.toLowerCase()}`}>Status: {workflowStatus}</span>
              <span>
                <strong>{students.length}</strong> students ·{" "}
                <strong>{markedCount}</strong> statuses selected
              </span>

              <div className="attendance-bulk">
                <button onClick={() => setAll("Present")}>All Present</button>
                <button onClick={() => setAll("Absent")}>All Absent</button>
              </div>
            </div>

            <div className="data-table-wrap">
              <table className="data-table attendance-table">
                <thead>
                  <tr>
                    <th>Admission No.</th>
                    <th>Student Name</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {students.map((student) => (
                    <tr key={student._id}>
                      <td>{student.admissionNumber}</td>
                      <td>
                        {student.firstName} {student.lastName}
                      </td>

                      <td>
                        <div className="status-options">
                          {statuses.map((status) => (
                            <button
                              key={status}
                              className={`status-choice ${
                                records[student._id] === status
                                  ? `selected ${status.toLowerCase()}`
                                  : ""
                              }`}
                              onClick={() => update(student._id, status)}
                              disabled={saving}
                            >
                              {status}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="form-actions attendance-submit">
              <button
                className="primary-button"
                onClick={save}
                disabled={saving || loading || locked}
              >
                {saving ? (
                  <>
                    <RefreshCw size={16} className="spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    Save Attendance
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </div>
      {currentUser.role === "admin" && audit.length > 0 && <div className="module-card"><h2>Attendance Correction Audit</h2><div className="data-table-wrap"><table className="data-table"><thead><tr><th>Student</th><th>Change</th><th>Changed by</th><th>Time</th><th>Reason</th></tr></thead><tbody>{audit.map(a=><tr key={a._id}><td>{a.student?.firstName} {a.student?.lastName}</td><td>{a.oldStatus} → {a.newStatus}</td><td>{a.changedBy?.name||"—"}</td><td>{new Date(a.createdAt).toLocaleString()}</td><td>{a.reason}</td></tr>)}</tbody></table></div></div>}
    </div>
  );
}