import { Router } from "express";
import fetch from "node-fetch";
import { pool } from "../db.js";
import { buildMessages } from "../haruPersona.js";

const router = Router();

function extractThinkingAndReply(rawContent, reasoningContent) {
  let reasoning = (reasoningContent || "").trim();
  let reply = (rawContent || "").trim();

  const thinkMatch = reply.match(/<think>([\s\S]*?)(?:<\/think>|$)/i);
  if (thinkMatch) {
    if (!reasoning) {
      reasoning = thinkMatch[1].trim();
    }
    reply = reply.replace(/<think>[\s\S]*?(?:<\/think>|$)/gi, "").trim();
  }

  return { reasoning, reply };
}

// POST /api/chats/:chatId/messages  { content: "..." }
// Saves the user's message, asks GPT4All (as Haru) for a reply, saves and returns it.
router.post("/:chatId/messages", async (req, res) => {
  const { chatId } = req.params;
  const { content } = req.body;

  if (!content || !content.trim()) {
    return res.status(400).json({ error: "Message content is required." });
  }

  const startTime = Date.now();
  console.log(`\n==================================================`);
  console.log(`[Chat #${chatId}] 📩 User Message: "${content}"`);
  console.log(`[Model]: ${process.env.GPT4ALL_MODEL || "Default"}`);

  try {
    // 1. Load prior history for this chat (for context)
    const [historyRows] = await pool.query(
      "SELECT role, content FROM messages WHERE chat_id = ? ORDER BY id ASC LIMIT 40",
      [chatId]
    );

    // 2. Save the user's new message
    await pool.query(
      "INSERT INTO messages (chat_id, role, content) VALUES (?, 'user', ?)",
      [chatId, content]
    );

    // 3. Call the local GPT4All API
    const messages = buildMessages(historyRows, content);
    const response = await fetch(process.env.GPT4ALL_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.GPT4ALL_MODEL,
        messages,
        temperature: 0.85,
        max_tokens: 400,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`GPT4All API error (${response.status}): ${errText}`);
    }

    const data = await response.json();
    const messageObj = data?.choices?.[0]?.message;
    const { reasoning, reply } = extractThinkingAndReply(
      messageObj?.content,
      messageObj?.reasoning_content
    );

    console.log(`---------------- [AI THINKING LOG] ----------------`);
    if (reasoning) {
      console.log(`💭 Thought Process:\n${reasoning}`);
    } else {
      console.log(`💭 (Direct response generated - no explicit <think> block)`);
    }
    console.log(`---------------- [AI FINAL RESPONSE] ----------------`);
    console.log(`🗣️ Haru: ${reply}`);
    console.log(`⏱️ Completed in ${((Date.now() - startTime) / 1000).toFixed(2)}s`);
    console.log(`==================================================\n`);

    if (!reply) {
      throw new Error("GPT4All API returned no reply content.");
    }

    // 4. Save Haru's reply
    await pool.query(
      "INSERT INTO messages (chat_id, role, content) VALUES (?, 'assistant', ?)",
      [chatId, reply]
    );
    await pool.query("UPDATE chats SET updated_at = NOW() WHERE id = ?", [chatId]);

    res.json({ reply });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error:
        "Couldn't reach Haru right now. Make sure the GPT4All local API server is running.",
      detail: err.message,
    });
  }
});

// POST /api/chats/:chatId/regenerate  { feedback?: "..." }
// Drops the last reply (if there is one) and asks GPT4All to try again for the same
// user message, optionally steered by the user's note about what felt off.
router.post("/:chatId/regenerate", async (req, res) => {
  const { chatId } = req.params;
  const feedback = (req.body?.feedback || "").trim();

  const startTime = Date.now();
  console.log(`\n==================================================`);
  console.log(`[Chat #${chatId}] 🔄 Regenerating Message...`);
  console.log(`[Model]: ${process.env.GPT4ALL_MODEL || "Default"}`);

  try {
    // 1. Load full history for this chat
    const [rows] = await pool.query(
      "SELECT id, role, content FROM messages WHERE chat_id = ? ORDER BY id ASC",
      [chatId]
    );

    if (rows.length === 0) {
      return res.status(400).json({ error: "There's nothing to regenerate yet." });
    }

    // 2. If the last message is Haru's reply, that's the one we're redoing — set it
    // aside so we can delete it once the new reply succeeds.
    let history = rows;
    let staleReply = null;
    if (history[history.length - 1].role === "assistant") {
      staleReply = history[history.length - 1];
      history = history.slice(0, -1);
    }

    // 3. Find the user message we're actually responding to
    const lastUser = [...history].reverse().find((m) => m.role === "user");
    if (!lastUser) {
      return res.status(400).json({ error: "There's no message from you to respond to yet." });
    }
    const priorHistory = history.filter((m) => m.id < lastUser.id);

    // 4. Ask the model again, slightly hotter so a retry doesn't just repeat itself,
    // and nudged by whatever the user told us felt wrong.
    const note = feedback
      ? `the user says that reply felt out of character: "${feedback}" — take that into account`
      : "the user felt that last reply was out of character, try again";
    const messages = buildMessages(priorHistory, lastUser.content, note);

    const response = await fetch(process.env.GPT4ALL_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.GPT4ALL_MODEL,
        messages,
        temperature: 0.95,
        max_tokens: 400,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`GPT4All API error (${response.status}): ${errText}`);
    }

    const data = await response.json();
    const messageObj = data?.choices?.[0]?.message;
    const { reasoning, reply } = extractThinkingAndReply(
      messageObj?.content,
      messageObj?.reasoning_content
    );

    console.log(`---------------- [AI THINKING LOG] ----------------`);
    if (reasoning) {
      console.log(`💭 Thought Process:\n${reasoning}`);
    } else {
      console.log(`💭 (Direct response generated - no explicit <think> block)`);
    }
    console.log(`---------------- [AI FINAL RESPONSE] ----------------`);
    console.log(`🗣️ Haru: ${reply}`);
    console.log(`⏱️ Completed in ${((Date.now() - startTime) / 1000).toFixed(2)}s`);
    console.log(`==================================================\n`);

    if (!reply) {
      throw new Error("GPT4All API returned no reply content.");
    }

    // 5. Swap the stale reply out for the new one
    if (staleReply) {
      await pool.query("DELETE FROM messages WHERE id = ?", [staleReply.id]);
    }
    await pool.query(
      "INSERT INTO messages (chat_id, role, content) VALUES (?, 'assistant', ?)",
      [chatId, reply]
    );
    await pool.query("UPDATE chats SET updated_at = NOW() WHERE id = ?", [chatId]);

    res.json({ reply });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error:
        "Couldn't get Haru to try again. Make sure the GPT4All local API server is running.",
      detail: err.message,
    });
  }
});

export default router;
