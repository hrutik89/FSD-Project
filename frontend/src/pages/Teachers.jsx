import {useEffect,useState} from "react";
import {GraduationCap,Plus,Search,Pencil,UserMinus,X,RefreshCw} from "lucide-react";
import {api} from "../api";
export default function Teachers(){const [teachers,setTeachers]=useState([]);const [search,setSearch]=useState("");const [loading,setLoading]=useState(true);const [error,setError]=useState("");const [show,setShow]=useState(false);const [editId,setEditId]=useState(null);const [form,setForm]=useState({name:"",email:"",password:""});const [saving,setSaving]=useState(false);
 const load=async()=>{setLoading(true);setError("");try{let r;
      try { r = await api(`/teachers?limit=100&search=${encodeURIComponent(search)}`); }
      catch (primaryError) {
        // Admin fallback: User Management endpoint is the canonical staff list.
        const staff = await api("/users");
        r = { teachers: (staff.users || []).filter(u => u.role === "teacher" && u.isActive !== false && u.approved !== false) };
      }
      let rows = r.teachers || [];
      // If the teachers endpoint returns an incomplete list, merge in active teacher accounts from User Management.
      try {
        const staff = await api("/users");
        const fallbackRows = (staff.users || []).filter(u => u.role === "teacher" && u.isActive !== false && u.approved !== false);
        const byId = new Map(rows.map(t => [String(t._id || t.id), t]));
        for (const t of fallbackRows) byId.set(String(t._id || t.id), { ...byId.get(String(t._id || t.id)), ...t });
        rows = [...byId.values()];
      } catch { /* user endpoint is admin-only; retain primary results */ }
      const normalizedSearch = search.trim().toLowerCase();
      setTeachers(rows.filter(t => !normalizedSearch || `${t.name||""} ${t.email||""}`.toLowerCase().includes(normalizedSearch)));}catch(e){setError(e.message);}finally{setLoading(false);}};useEffect(()=>{load();},[search]);
 const add=()=>{setEditId(null);setForm({name:"",email:"",password:""});setShow(true);};const edit=t=>{setEditId(t._id);setForm({name:t.name,email:t.email,password:""});setShow(true);};
 const submit=async e=>{e.preventDefault();setSaving(true);setError("");try{if(editId)await api(`/teachers/${editId}`,{method:"PUT",body:JSON.stringify({name:form.name,email:form.email})});else await api("/teachers",{method:"POST",body:JSON.stringify(form)});setShow(false);await load();}catch(err){setError(err.message);}finally{setSaving(false);}};
 const deactivate=async t=>{if(!confirm(`Deactivate teacher ${t.name}?`))return;try{await api(`/teachers/${t._id}`,{method:"DELETE"});load();}catch(e){setError(e.message);}};
 return <div className="module-page"><div className="module-header"><div className="module-icon"><GraduationCap size={24}/></div><div><h1>Teachers</h1><p>Manage teacher accounts and staff information.</p></div></div><div className="module-card"><div className="students-toolbar"><div className="students-search"><Search size={17}/><input placeholder="Search teacher name or email..." value={search} onChange={e=>setSearch(e.target.value)}/></div><button className="add-student-button" onClick={add}><Plus size={17}/>Add Teacher</button><button className="icon-action" onClick={load}><RefreshCw size={16}/></button></div>{error&&<div className="form-error page-error">{error}</div>}
 {show&&<div className="data-form-card"><div className="form-card-header"><h3>{editId?"Edit Teacher":"Create Teacher Account"}</h3><button className="icon-action" onClick={()=>setShow(false)}><X size={17}/></button></div><form className="data-form-grid" onSubmit={submit}><label>Name<input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} required/></label><label>Email<input type="email" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} required/></label>{!editId&&<label>Password<input type="password" minLength="8" value={form.password} onChange={e=>setForm(f=>({...f,password:e.target.value}))} required/></label>}<div className="form-actions form-wide"><button type="button" className="secondary-button" onClick={()=>setShow(false)}>Cancel</button><button className="primary-button" disabled={saving}>{saving?"Saving...":editId?"Update Teacher":"Create Account"}</button></div></form></div>}
 {loading?<div className="data-loading">Loading teachers...</div>:teachers.length===0?<div className="empty-students"><GraduationCap size={40}/><h3>No teachers found</h3><p>Add a teacher account or try another search.</p></div>:<div className="data-table-wrap"><table className="data-table"><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Actions</th></tr></thead><tbody>{teachers.map(t=><tr key={t._id}><td><strong>{t.name}</strong></td><td>{t.email}</td><td><span className="role-badge">{t.role}</span></td><td className="table-actions"><button onClick={()=>edit(t)} title="Edit"><Pencil size={16}/></button><button onClick={()=>deactivate(t)} title="Deactivate"><UserMinus size={16}/></button></td></tr>)}</tbody></table></div>}</div></div>;
}
