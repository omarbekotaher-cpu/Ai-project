import { Router } from "express";
import pool from "../db.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, requireRole("receptionist"), async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT a.id, a.appointment_date, a.appointment_time, a.phone, a.status,
              p.full_name AS client_name, d.full_name AS coach_name
       FROM appointments a
       JOIN patients p ON p.id = a.patient_id
       JOIN doctors d ON d.id = a.doctor_id
       ORDER BY a.appointment_date ASC, a.appointment_time ASC`
    );
    return res.json({ appointments: result.rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "تعذر جلب المواعيد." });
  }
});

router.get("/mine", requireAuth, requireRole("client"), async (req, res) => {
  try {
    const patient = await pool.query(
      "SELECT id FROM patients WHERE user_id = $1", [req.user.id]
    );
    if (patient.rows.length === 0) {
      return res.status(404).json({ error: "ملف العميل غير موجود." });
    }

    const result = await pool.query(
      `SELECT a.id, a.appointment_date, a.appointment_time, a.phone, a.status,
              d.full_name AS coach_name, d.specialty
       FROM appointments a
       JOIN doctors d ON d.id = a.doctor_id
       WHERE a.patient_id = $1
       ORDER BY a.appointment_date DESC, a.appointment_time DESC`,
      [patient.rows[0].id]
    );
    return res.json({ appointments: result.rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "تعذر جلب مواعيدك." });
  }
});

router.post("/", requireAuth, requireRole("client"), async (req, res) => {
  try {
    const { doctor_id, appointment_date, appointment_time, phone } = req.body ?? {};
    if (!doctor_id || !appointment_date || !appointment_time ||
        typeof phone !== "string" || !phone.trim()) {
      return res.status(400).json({ error: "جميع حقول الحجز مطلوبة." });
    }

    const patient = await pool.query(
      "SELECT id FROM patients WHERE user_id = $1", [req.user.id]
    );
    if (patient.rows.length === 0) {
      return res.status(404).json({ error: "ملف العميل غير موجود." });
    }

    const inserted = await pool.query(
      `INSERT INTO appointments
       (patient_id, doctor_id, appointment_date, appointment_time, phone, status)
       VALUES ($1, $2, $3, $4, $5, 'pending')
       RETURNING id, patient_id, doctor_id, appointment_date, appointment_time, phone, status`,
      [patient.rows[0].id, doctor_id, appointment_date, appointment_time, phone.trim()]
    );

    return res.status(201).json({ appointment: inserted.rows[0] });
  } catch (err) {
    console.error(err);
    if (err.code === "23503") {
      return res.status(400).json({ error: "المدرب المحدد غير موجود." });
    }
    return res.status(500).json({ error: "تعذر حجز الموعد." });
  }
});

router.patch("/:id/status", requireAuth, requireRole("receptionist"), async (req, res) => {
  try {
    const { status } = req.body ?? {};
    const allowed = ["pending", "confirmed", "cancelled", "completed"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: "حالة غير صالحة." });
    }

    const updated = await pool.query(
      `UPDATE appointments SET status = $1 WHERE id = $2
       RETURNING id, status, appointment_date, appointment_time`,
      [status, req.params.id]
    );
    if (updated.rows.length === 0) {
      return res.status(404).json({ error: "الموعد غير موجود." });
    }
    return res.json({ appointment: updated.rows[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "تعذر تحديث حالة الموعد." });
  }
});

export default router;
