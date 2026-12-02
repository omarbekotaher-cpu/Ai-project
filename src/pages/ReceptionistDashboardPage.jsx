import { useEffect, useState, useCallback } from "react";
import { apiRequest } from "../api";

const statusLabels = {
  pending: "قيد المراجعة",
  confirmed: "مؤكد",
  cancelled: "ملغي",
  completed: "مكتمل",
};

export default function ReceptionistDashboardPage({ token }) {
  const [appointments, setAppointments] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    try {
      const data = await apiRequest("/api/appointments", { token });
      setAppointments(data.appointments || []);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { loadAll(); }, [loadAll]);

  async function updateStatus(id, status) {
    setError("");
    try {
      await apiRequest(`/api/appointments/${id}/status`, {
        method: "PATCH", token, body: { status },
      });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="page-wrap">
      <section className="panel content-panel wide">
        <div className="eyebrow">RECEPTION DESK</div>
        <div className="heading-row">
          <div><h1>لوحة الريسبشن</h1><p className="muted">إدارة جميع طلبات المواعيد.</p></div>
          <button className="secondary-button" onClick={loadAll}>تحديث</button>
        </div>
        {error && <p className="alert error">{error}</p>}
        {loading ? <p className="muted">جارٍ تحميل المواعيد...</p> :
          appointments.length === 0 ? <p className="empty-state">لا توجد مواعيد حالياً.</p> : (
            <div className="table-scroll">
              <table>
                <thead><tr><th>العميل</th><th>الهاتف</th><th>المدرب</th><th>التاريخ</th><th>الوقت</th><th>الحالة</th><th>إجراء</th></tr></thead>
                <tbody>{appointments.map((a) => (
                  <tr key={a.id}>
                    <td>{a.client_name}</td><td>{a.phone}</td><td>{a.coach_name}</td>
                    <td>{String(a.appointment_date).slice(0, 10)}</td>
                    <td>{String(a.appointment_time).slice(0, 5)}</td>
                    <td><span className={`status ${a.status}`}>{statusLabels[a.status] || a.status}</span></td>
                    <td className="actions">
                      <button className="small-button confirm" onClick={() => updateStatus(a.id, "confirmed")}>تأكيد</button>
                      <button className="small-button cancel" onClick={() => updateStatus(a.id, "cancelled")}>إلغاء</button>
                      <button className="small-button" onClick={() => updateStatus(a.id, "completed")}>مكتمل</button>
                    </td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}
      </section>
    </main>
  );
}
