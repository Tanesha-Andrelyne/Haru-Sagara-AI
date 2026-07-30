const BASE = "/api";

async function json(res) {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json();
}

export const api = {
  listChats: () => fetch(`${BASE}/chats`).then(json),
  createChat: (title) =>
    fetch(`${BASE}/chats`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    }).then(json),
  renameChat: (id, title) =>
    fetch(`${BASE}/chats/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    }).then(json),
  deleteChat: (id) => fetch(`${BASE}/chats/${id}`, { method: "DELETE" }).then(json),
  getMessages: (id) => fetch(`${BASE}/chats/${id}/messages`).then(json),
  sendMessage: (id, content) =>
    fetch(`${BASE}/chats/${id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    }).then(json),
  regenerate: (id, feedback) =>
    fetch(`${BASE}/chats/${id}/regenerate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ feedback }),
    }).then(json),
};
