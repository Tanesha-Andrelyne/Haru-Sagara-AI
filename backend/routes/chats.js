import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

// GET /api/chats  -> list all saved chats (most recently updated first)
router.get("/", async (_req, res) => {
  const [rows] = await pool.query(
    "SELECT id, title, created_at, updated_at FROM chats ORDER BY updated_at DESC"
  );
  res.json(rows);
});

// POST /api/chats  { title? } -> create a new chat
router.post("/", async (req, res) => {
  const title = req.body?.title?.trim() || "New chat with Haru";
  const [result] = await pool.query("INSERT INTO chats (title) VALUES (?)", [title]);
  res.status(201).json({ id: result.insertId, title });
});

// GET /api/chats/:id/messages -> full message history for a chat
router.get("/:id/messages", async (req, res) => {
  const [rows] = await pool.query(
    "SELECT id, role, content, created_at FROM messages WHERE chat_id = ? ORDER BY id ASC",
    [req.params.id]
  );
  res.json(rows);
});

// PATCH /api/chats/:id  { title } -> rename a chat
router.patch("/:id", async (req, res) => {
  const title = req.body?.title?.trim();
  if (!title) return res.status(400).json({ error: "title is required" });
  await pool.query("UPDATE chats SET title = ? WHERE id = ?", [title, req.params.id]);
  res.json({ ok: true });
});

// DELETE /api/chats/:id -> delete a chat and its messages
router.delete("/:id", async (req, res) => {
  await pool.query("DELETE FROM chats WHERE id = ?", [req.params.id]);
  res.json({ ok: true });
});

export default router;
