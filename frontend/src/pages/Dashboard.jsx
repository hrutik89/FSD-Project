import { useEffect, useState } from "react";
import { ClipboardCheck, Users, GraduationCap, UserCheck, UserX, CalendarDays, TrendingUp, Clock, RefreshCw } from "lucide-react";
import { NavLink } from "react-router-dom";
import { api } from "../api";

export default function Dashboard() {
  const [stats,setStats]=useState(null); const [loading,setLoading]=useState(true); const [error,setError]=useState("");
  const load=async()=>{setLoading(true);setError("");try{const r=await api("/dashboard/stats");setStats(r.stats);}catch(e){setError(e.message);}finally{setLoading(false);}};
  useEffect(()=>{load();},[]);
  const s=stats||{}; const marked=(s.presentToday||0)+(s.absentToday||0)+(s.lateToday||0)+(s.excusedToday||0); const rate=Number(s.attendanceRate||0);
  const today=new Date().toLocaleDateString(undefined,{weekday:"short",year:"numeric",month:"long",day:"numeric"});
  return <div className="dashboard-content"><div className="welcome-section"><div><h1>Welcome back 👋</h1><p>Here are your school's live statistics for today.</p></div><div className="date-button"><CalendarDays size={17}/>{today}</div></div>
    {error&&<div className="form-error page-error">{error} <button onClick={load}>Retry</button></div>}
    <section className="stats-grid"><Stat title="Total Students" value={s.totalStudents} subtitle="Active students" icon={Users} color="green" loading={loading}/><Stat title="Present Today" value={s.presentToday} subtitle="Marked present" icon={UserCheck} color="blue" loading={loading}/><Stat title="Absent Today" value={s.absentToday} subtitle="Marked absent" icon={UserX} color="orange" loading={loading}/><Stat title="Total Staff" value={s.totalStaff} subtitle="Active staff" icon={GraduationCap} color="purple" loading={loading}/></section>
    <section className="dashboard-grid"><div className="dashboard-panel attendance-panel"><div className="panel-header"><div><h2>Attendance Overview</h2><p>Today's recorded attendance</p></div><button className="icon-action" onClick={load} title="Refresh"><RefreshCw size={16}/></button></div>
      <div className="attendance-chart-container"><div className="attendance-chart" style={{background:`conic-gradient(#16834a 0% ${rate}%, #f59e0b ${rate}% 100%)`}}><div className="chart-inner"><strong>{rate}%</strong><span>Attendance</span></div></div><div className="attendance-legend"><Legend color="#16834a" label="Present" value={s.presentToday??0}/><Legend color="#f59e0b" label="Absent" value={s.absentToday??0}/><Legend color="#0d9488" label="Late" value={s.lateToday??0}/><Legend color="#94a3b8" label="Excused" value={s.excusedToday??0}/></div></div>
      <div className="attendance-summary"><TrendingUp size={17}/><span>{marked} attendance records marked today out of {s.totalStudents??0} active students.</span></div></div>
      <div className="dashboard-panel quick-actions-panel"><div className="panel-header"><div><h2>Quick Actions</h2><p>Frequently used features</p></div></div><div className="quick-actions"><Quick path="/attendance" icon={ClipboardCheck} title="Mark Attendance" desc="Record today's attendance" color="green"/><Quick path="/students" icon={Users} title="Manage Students" desc="View and update student records" color="blue"/><Quick path="/analytics" icon={TrendingUp} title="View Analytics" desc="Attendance overview" color="purple"/></div></div></section>
    <section className="dashboard-panel"><div className="panel-header"><div><h2>Today's Attendance Status</h2><p>Live data from your database</p></div></div><div className="dashboard-status-grid"><Status label="Marked" value={marked} icon={ClipboardCheck}/><Status label="Present" value={s.presentToday??0} icon={UserCheck}/><Status label="Absent" value={s.absentToday??0} icon={UserX}/><Status label="Unmarked" value={Math.max(0,(s.totalStudents||0)-marked)} icon={Clock}/><Status label="Classes" value={s.totalClasses??0} icon={GraduationCap}/></div></section>
  </div>;
}
function Stat({title,value,subtitle,icon:Icon,color,loading}){return <div className="stat-card"><div className={`stat-icon ${color}`}><Icon size={21}/></div><div className="stat-info"><span>{title}</span><h2>{loading?"—":(value??0).toLocaleString()}</h2><p>{subtitle}</p></div></div>}
function Legend({color,label,value}){return <div className="legend-item"><div className="legend-label"><span className="legend-dot" style={{background:color}}/><span>{label}</span></div><strong>{value}</strong></div>}
function Quick({path,icon:Icon,title,desc,color}){return <NavLink to={path} className="quick-action"><div className={`quick-action-icon ${color}`}><Icon size={20}/></div><div className="quick-action-text"><strong>{title}</strong><span>{desc}</span></div></NavLink>}
function Status({label,value,icon:Icon}){return <div className="dashboard-status-item"><Icon size={18}/><span>{label}</span><strong>{value}</strong></div>}
