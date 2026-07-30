export default function ChatSidebar({ chats, activeId, onSelect, onNew, onDelete }) {
  return (
    <aside className="sidebar">
      <button className="new-chat-btn" onClick={onNew}>
        + New chat
      </button>
      <ul className="chat-list">
        {chats.map((chat) => (
          <li
            key={chat.id}
            className={chat.id === activeId ? "chat-item active" : "chat-item"}
          >
            <button className="chat-item-label" onClick={() => onSelect(chat.id)}>
              {chat.title}
            </button>
            <button
              className="chat-item-delete"
              title="Delete chat"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(chat.id);
              }}
            >
              ×
            </button>
          </li>
        ))}
        {chats.length === 0 && <li className="chat-empty">No saved chats yet.</li>}
      </ul>
    </aside>
  );
}
