import { useEffect, useState } from "react";
import { apiRequest } from "../api";

const statusLabels = {
  pending: "قيد المراجعة",
  confirmed: "مؤكد",
  cancelled: "ملغي",
  completed: "مكتمل",
};

export default function MyAppointmentsPage({ token }) {
  const [list, setList] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest("/api/appointments/mine", { token })
      .then((data) => setList(data.appointments || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <main className="page-wrap">
      <section className="panel content-panel wide">
        <div className="eyebrow">YOUR SCHEDULE</div>
        <h1>مواعيدي</h1>
        {error && <p className="alert error">{error}</p>}
        {loading ? <p className="muted">جارٍ تحميل المواعيد...</p> :
          list.length === 0 ? <p className="empty-state">لا توجد مواعيد محجوزة حالياً.</p> : (
            <div className="table-scroll">
              <table>
                <thead><tr><th>المدرب</th><th>التخصص</th><th>التاريخ</th><th>الوقت</th><th>الحالة</th></tr></thead>
                <tbody>{list.map((item) => (
                  <tr key={item.id}>
                    <td>{item.coach_name}</td><td>{item.specialty}</td>
                    <td>{String(item.appointment_date).slice(0, 10)}</td>
                    <td>{String(item.appointment_time).slice(0, 5)}</td>
                    <td><span className={`status ${item.status}`}>{statusLabels[item.status] || item.status}</span></td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}
      </section>
    </main>
  );
}
