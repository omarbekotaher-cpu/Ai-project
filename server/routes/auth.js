import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../db.js";

const router = Router();

function createToken(user) {
  return jwt.sign(
    { userId: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

router.post("/register", async (req, res) => {
  const { email, password, full_name, phone } = req.body ?? {};

  if (!email || typeof email !== "string" || !email.includes("@")) {
    return res.status(400).json({ error: "البريد الإلكتروني غير صحيح." });
  }
  if (!password || typeof password !== "string" || password.length < 6) {
    return res.status(400).json({ error: "كلمة المرور يجب أن تكون 6 أحرف على الأقل." });
  }
  if (typeof full_name !== "string" || !full_name.trim() ||
      typeof phone !== "string" || !phone.trim()) {
    return res.status(400).json({ error: "الاسم ورقم الهاتف مطلوبان لحساب العميل." });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const passwordHash = await bcrypt.hash(password, 10);
    const userRes = await client.query(
      `INSERT INTO users (email, password_hash, role)
       VALUES ($1, $2, 'client')
       RETURNING id, email, role, created_at`,
      [normalizedEmail, passwordHash]
    );
    const user = userRes.rows[0];

    await client.query(
      `INSERT INTO patients (user_id, full_name, phone) VALUES ($1, $2, $3)`,
      [user.id, full_name.trim(), phone.trim()]
    );
    await client.query("COMMIT");

    return res.status(201).json({ token: createToken(user), user });
  } catch (err) {
    await client.query("ROLLBACK");
    if (err.code === "23505") {
      return res.status(409).json({ error: "هذا البريد مسجل بالفعل." });
    }
    console.error(err);
    return res.status(500).json({ error: "حدث خطأ أثناء إنشاء الحساب." });
  } finally {
    client.release();
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body ?? {};
    if (typeof email !== "string" || !email.trim() || !password) {
      return res.status(400).json({ error: "البريد الإلكتروني وكلمة المرور مطلوبان." });
    }

    const result = await pool.query(
      "SELECT id, email, password_hash, role, created_at FROM users WHERE email = $1",
      [email.trim().toLowerCase()]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: "بيانات الدخول غير صحيحة." });
    }

    const userRow = result.rows[0];
    const match = await bcrypt.compare(password, userRow.password_hash);
    if (!match) {
      return res.status(401).json({ error: "بيانات الدخول غير صحيحة." });
    }

    const user = {
      id: userRow.id,
      email: userRow.email,
      role: userRow.role,
      created_at: userRow.created_at,
    };
    return res.json({ token: createToken(user), user });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "حدث خطأ أثناء تسجيل الدخول." });
  }
});

export default router;
