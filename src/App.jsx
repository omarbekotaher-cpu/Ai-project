import { useState } from "react";
import LoginPage from "./pages/LoginPage.jsx";
import BookAppointmentPage from "./pages/BookAppointmentPage.jsx";
import MyAppointmentsPage from "./pages/MyAppointmentsPage.jsx";
import ReceptionistDashboardPage from "./pages/ReceptionistDashboardPage.jsx";

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  });
  const [page, setPage] = useState("mine");

  function handleAuthSuccess(newToken, newUser) {
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    setPage(newUser.role === "receptionist" ? "receptionist" : "mine");
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken("");
    setUser(null);
  }

  if (!token || !user) {
    return <LoginPage onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div dir="rtl">
      <nav className="topbar">
        <div className="brand">نظام حجز المواعيد</div>
        <span className="user-label">{user.email} · {user.role}</span>
        {user.role === "client" && (
          <>
            <button className="nav-button" onClick={() => setPage("mine")}>مواعيدي</button>
            <button className="nav-button" onClick={() => setPage("book")}>حجز موعد</button>
          </>
        )}
        {user.role === "receptionist" && (
          <button className="nav-button" onClick={() => setPage("receptionist")}>لوحة الريسبشن</button>
        )}
        <button className="nav-button logout" onClick={handleLogout}>خروج</button>
      </nav>

      {user.role === "client" && page === "mine" && <MyAppointmentsPage token={token} />}
      {user.role === "client" && page === "book" && (
        <BookAppointmentPage token={token} onBooked={() => setPage("mine")} />
      )}
      {user.role === "receptionist" && <ReceptionistDashboardPage token={token} />}
    </div>
  );
}
