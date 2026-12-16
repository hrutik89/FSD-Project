import { useState } from "react";
import { School, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { api, saveSession } from "../api";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      const result = await api("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
      saveSession(result.token, result.user);
      navigate(result.user.mustChangePassword ? "/settings" : "/dashboard", { replace: true });
    } catch (err) { setError(err.message || "Login failed. Check your credentials."); }
    finally { setLoading(false); }
  };

  return (
    <div className="login-page"><div className="login-card">
      <div className="login-logo"><div className="logo-icon"><School size={28} /></div><div><h2>SmartAttend</h2><p>Rural Education Management</p></div></div>
      <div className="login-heading"><h1>Welcome back 👋</h1><p>Sign in to manage your school attendance</p></div>
      <form onSubmit={handleLogin}>
        <label>Email Address</label><input type="email" placeholder="Enter your email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="username" />
        <label>Password</label><div className="password-input"><input type={showPassword?"text":"password"} placeholder="Enter your password" value={password} onChange={e=>setPassword(e.target.value)} required autoComplete="current-password"/><button type="button" className="password-toggle" onClick={()=>setShowPassword(!showPassword)} aria-label="Toggle password visibility">{showPassword?<EyeOff size={18}/>:<Eye size={18}/>}</button></div>
        {error && <div className="form-error" role="alert">{error}</div>}
        <button type="submit" className="login-button" disabled={loading}>{loading?<><LoaderCircle size={17} className="spin"/> Signing in...</>:"Sign In"}</button>
      </form>
      <div className="batch4-login-links"><Link className="batch4-register-link" to="/teacher-register">Register as Teacher</Link><span>Forgot password? Contact your School Admin.</span></div><div className="login-footer"><p>SmartAttend Rural</p><span>Empowering rural education through technology</span></div>
    </div></div>
  );
}
