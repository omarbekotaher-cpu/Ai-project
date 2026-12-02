import { Router } from "express";
import pool from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  try {
    if (req.user.role === "receptionist") {
      const all = await pool.query(
        `SELECT p.id, p.user_id, p.full_name, p.phone, p.created_at, u.email
         FROM patients p JOIN users u ON u.id = p.user_id
         ORDER BY p.created_at DESC`
      );
      return res.json({ patients: all.rows });
    }

    const mine = await pool.query(
      `SELECT p.id, p.user_id, p.full_name, p.phone, p.created_at, u.email
       FROM patients p JOIN users u ON u.id = p.user_id
       WHERE p.user_id = $1`,
      [req.user.id]
    );
    return res.json({ patients: mine.rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "تعذر تحميل بيانات العملاء." });
  }
});

export default router;
