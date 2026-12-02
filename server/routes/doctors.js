import { Router } from "express";
import pool from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, async (_req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, full_name, specialty, created_at FROM doctors ORDER BY full_name ASC"
    );
    return res.json({ doctors: result.rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "تعذر تحميل قائمة المدربين." });
  }
});

export default router;
