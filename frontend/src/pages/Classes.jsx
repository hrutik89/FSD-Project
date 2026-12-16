import { useEffect, useState } from "react";
import { School, Plus, Search, Pencil, Trash2, RefreshCw, X } from "lucide-react";
import { api, getUser } from "../api";

const emptyForm = { className: "", section: "", academicYear: "", capacity: 50, classTeacher: "" };
export default function Classes() {
  const user = getUser() || {};
  const canManage = ["admin", "headmaster"].includes(user.role);
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [show, setShow] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      // Load classes independently so a restricted teachers endpoint
      // cannot prevent the Headmaster from viewing/managing classes.
      const c = await api("/classes");
      setClasses(c.classes || []);

      // The teachers route is intentionally Admin-only.
      if (user.role === "admin") {
        try {
          const t = await api("/teachers");
          setTeachers(t.teachers || []);
        } catch (e) {
          setTeachers([]);
          setError(`Classes loaded, but teacher list could not be loaded: ${e.message}`);
        }
      } else {
        setTeachers([]);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);
  const filtered = classes.filter(c => `${c.className} ${c.section} ${c.academicYear} ${c.classTeacher?.name || ""}`.toLowerCase().includes(search.toLowerCase()));
  const startAdd = () => { setEditing(null); setForm(emptyForm); setShow(true); };
  const startEdit = c => { setEditing(c._id); setForm({ className: c.className, section: c.section, academicYear: c.academicYear, capacity: c.capacity || 50, classTeacher: c.classTeacher?._id || "" }); setShow(true); };
  const submit = async e => { e.preventDefault(); setSaving(true); setError("");
    try { const payload = { ...form, capacity: Number(form.capacity), classTeacher: form.classTeacher || null };
      if (editing) await api(`/classes/${editing}`, { method: "PUT", body: JSON.stringify(payload) });
      else await api("/classes", { method: "POST", body: JSON.stringify(payload) });
      setShow(false); setForm(emptyForm); await load();
    } catch (e) { setError(e.message); } finally { setSaving(false); }
  };
  const remove = async c => { if (!confirm(`Delete ${c.className} - ${c.section} (${c.academicYear})?`)) return;
    try { await api(`/classes/${c._id}`, { method: "DELETE" }); await load(); } catch (e) { setError(e.message); }
  };
  const set = (key, value) => setForm(f => ({ ...f, [key]: value }));
  return <div className="module-page"><div className="module-header"><div className="module-icon"><School size={24}/></div><div><h1>Classes</h1><p>{canManage?"Manage class sections, academic years, teachers and capacity.":"View the classes assigned to you."}</p></div></div>
    <div className="module-card"><div className="classes-toolbar"><div className="students-search"><Search size={17}/><input placeholder="Search class, section, year or teacher..." value={search} onChange={e=>setSearch(e.target.value)}/></div>{canManage&&<button className="add-student-button" onClick={startAdd}><Plus size={17}/>Add Class</button>}<button className="icon-action" onClick={load} title="Refresh"><RefreshCw size={16}/></button></div>
    {error&&<div className="form-error page-error">{error}</div>}
    {show&&canManage&&<div className="data-form-card"><div className="form-card-header"><h3>{editing?"Edit Class":"Create Class"}</h3><button className="icon-action" onClick={()=>setShow(false)}><X size={17}/></button></div><form className="data-form-grid" onSubmit={submit}><label>Class Name<input placeholder="e.g. Grade 5" value={form.className} onChange={e=>set("className",e.target.value)} required/></label><label>Section<input placeholder="e.g. A" value={form.section} onChange={e=>set("section",e.target.value)} required/></label><label>Academic Year<input placeholder="e.g. 2026-27" value={form.academicYear} onChange={e=>set("academicYear",e.target.value)} required/></label><label>Capacity<input type="number" min="1" max="500" value={form.capacity} onChange={e=>set("capacity",e.target.value)} required/></label>{user.role === "admin" ? <label className="form-wide">Class Teacher<select value={form.classTeacher} onChange={e=>set("classTeacher",e.target.value)}><option value="">Unassigned</option>{teachers.map(t=><option key={t._id} value={t._id}>{t.name} ({t.email})</option>)}</select></label> : <p className="form-wide">Class teacher assignment is managed by Admin.</p>}<div className="form-actions form-wide"><button type="button" className="secondary-button" onClick={()=>setShow(false)}>Cancel</button><button className="primary-button" disabled={saving}>{saving?"Saving...":editing?"Update Class":"Create Class"}</button></div></form></div>}
    {loading?<div className="data-loading">Loading classes...</div>:filtered.length===0?<div className="empty-students"><School size={40}/><h3>No classes found</h3><p>{search?"Try another search.":"Create your first class to get started."}</p></div>:<div className="data-table-wrap"><table className="data-table"><thead><tr><th>Class</th><th>Section</th><th>Academic Year</th><th>Class Teacher</th><th>Students</th><th>Capacity</th>{canManage&&<th>Actions</th>}</tr></thead><tbody>{filtered.map(c=><tr key={c._id}><td><strong>{c.className}</strong></td><td>{c.section}</td><td>{c.academicYear}</td><td>{c.classTeacher?.name||"Unassigned"}</td><td>{c.studentCount||0}</td><td>{c.studentCount||0} / {c.capacity||50}</td>{canManage&&<td className="table-actions"><button title="Edit" onClick={()=>startEdit(c)}><Pencil size={16}/></button><button title="Delete" onClick={()=>remove(c)}><Trash2 size={16}/></button></td>}</tr>)}</tbody></table></div>}</div></div>;
}
