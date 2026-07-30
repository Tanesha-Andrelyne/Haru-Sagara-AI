import { useEffect, useState } from "react";
import { api } from "./api";
import CardGallery from "./components/CardGallery.jsx";
import ChatSidebar from "./components/ChatSidebar.jsx";
import ChatWindow from "./components/ChatWindow.jsx";
import MusicPlayer from "./components/MusicPlayer.jsx";
import LedgerWidget from "./components/LedgerWidget.jsx";

export default function App() {
  const [chats, setChats] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [lastTurn, setLastTurn] = useState(null);

  const refreshChats = async () => {
    const list = await api.listChats().catch(() => []);
    setChats(list);
    return list;
  };

  useEffect(() => {
    refreshChats().then((list) => {
      if (list.length > 0) setActiveId(list[0].id);
    });
  }, []);

  const handleNewChat = async () => {
    const chat = await api.createChat();
    await refreshChats();
    setActiveId(chat.id);
  };

  const handleDeleteChat = async (id) => {
    await api.deleteChat(id);
    const list = await refreshChats();
    if (activeId === id) setActiveId(list[0]?.id ?? null);
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <img className="brand-crest" src="/decor/jabberwock-logo.webp" alt="Jabberwock House crest" />
          <div>
            <span className="eyebrow">Darkwick Academy · Jabberwock House</span>
            <h1>Haru</h1>
          </div>
        </div>
        <MusicPlayer />
      </header>

      <main className="layout">
        <div className="gallery-panel">
          <CardGallery />
          <LedgerWidget lastTurn={lastTurn} />
        </div>

        <div className="chat-panel">
          <div className="sidebar-wrap">
            <ChatSidebar
              chats={chats}
              activeId={activeId}
              onSelect={setActiveId}
              onNew={handleNewChat}
              onDelete={handleDeleteChat}
            />
          </div>

          <div className="chat-wrap">
            <ChatWindow
              chatId={activeId}
              onMessageSent={(turn) => {
                setLastTurn(turn);
                refreshChats();
              }}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
