import { useEffect, useState } from "react";
import { apiRequest } from "../api";

export default function BookAppointmentPage({ token, onBooked }) {
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    apiRequest("/api/doctors", { token })
      .then((data) => {
        setDoctors(data.doctors || []);
        if (data.doctors?.[0]) setDoctorId(String(data.doctors[0].id));
      })
      .catch((err) => setError(err.message));
  }, [token]);

  async function handleBook(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      await apiRequest("/api/appointments", {
        method: "POST", token,
        body: { doctor_id: doctorId, appointment_date: date, appointment_time: time, phone },
      });
      setMessage("تم إرسال طلب الحجز بنجاح.");
      setTimeout(() => onBooked?.(), 700);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page-wrap">
      <section className="panel content-panel">
        <div className="eyebrow">BOOK A SESSION</div>
        <h1>حجز موعد مع مدرب</h1>
        <p className="muted">اختر المدرب والموعد المناسب لك.</p>
        {error && <p className="alert error">{error}</p>}
        {message && <p className="alert success">{message}</p>}
        <form onSubmit={handleBook} className="form-grid">
          <label>المدرب
            <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} required>
              <option value="" disabled>اختر المدرب</option>
              {doctors.map((d) => <option key={d.id} value={d.id}>{d.full_name} — {d.specialty}</option>)}
            </select>
          </label>
          <label>التاريخ
            <input type="date" value={date} min={new Date().toISOString().slice(0, 10)}
              onChange={(e) => setDate(e.target.value)} required />
          </label>
          <label>الوقت
            <input type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
          </label>
          <label>رقم الهاتف
            <input type="tel" placeholder="01xxxxxxxxx" value={phone}
              onChange={(e) => setPhone(e.target.value)} required />
          </label>
          <button className="primary-button" type="submit" disabled={loading || doctors.length === 0}>
            {loading ? "جارٍ إرسال الطلب..." : "تأكيد الحجز"}
          </button>
        </form>
      </section>
    </main>
  );
}
