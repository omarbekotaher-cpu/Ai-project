import { useState } from "react";
import { apiRequest } from "../api";

export default function LoginPage({ onAuthSuccess }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload = mode === "login"
        ? { email, password }
        : { email, password, full_name: fullName, phone };
      const data = await apiRequest(endpoint, { method: "POST", body: payload });
      onAuthSuccess(data.token, data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="panel auth-panel">
        <div className="eyebrow">ADAPTIVE CALISTHENICS</div>
        <h1>{mode === "login" ? "مرحباً بعودتك" : "إنشاء حساب عميل"}</h1>
        <p className="muted">سجّل الدخول لإدارة مواعيدك بسهولة.</p>
        {error && <p className="alert error">{error}</p>}
        <form onSubmit={handleSubmit} className="form-grid">
          <label>البريد الإلكتروني
            <input type="email" placeholder="name@example.com" value={email}
              onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label>كلمة المرور
            <input type="password" placeholder="6 أحرف على الأقل" value={password}
              onChange={(e) => setPassword(e.target.value)} minLength="6" required />
          </label>
          {mode === "register" && <>
            <label>الاسم الكامل
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </label>
            <label>رقم الهاتف
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required />
            </label>
          </>}
          <button className="primary-button" type="submit" disabled={loading}>
            {loading ? "جاري التنفيذ..." : mode === "login" ? "تسجيل الدخول" : "إنشاء الحساب"}
          </button>
        </form>
        <button className="text-button" type="button"
          onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>
          {mode === "login" ? "ليس لديك حساب؟ أنشئ حساباً" : "لديك حساب؟ سجّل الدخول"}
        </button>
      </section>
    </main>
  );
}
