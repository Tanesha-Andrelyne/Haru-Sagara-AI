import express from "express";
import cors from "cors";
import "dotenv/config";
import chatsRouter from "./routes/chats.js";
import chatRouter from "./routes/chat.js";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/chats", chatsRouter); // create / list / rename / delete chats
app.use("/api/chats", chatRouter); // POST a message into a chat

app.get("/api/health", (_req, res) => res.json({ ok: true }));

const port = process.env.PORT || 3001;
app.listen(port, () => {
  console.log(`Haru companion backend running on http://localhost:${port}`);
});
