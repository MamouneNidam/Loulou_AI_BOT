import { useState, useCallback, useRef, useEffect } from 'react';
import loulouImg from '../assets/loulou.png';
import { WeatherWidget } from '../components/widgets/WeatherWidget';
import { WardrobeWidget } from '../components/widgets/WardrobeWidget';
import { HistoryWidget } from '../components/widgets/HistoryWidget';
import { InspirationsWidget } from '../components/widgets/InspirationsWidget';
import { LookCard } from '../components/LookCard/LookCard';
import { Modal } from '../components/Modal/Modal';
import { useWebSocket, type WebSocketMessage, type WardrobeItem, type WeatherData, type HistoryEntry, type Product } from '../hooks';
import type { OutfitSuggestion, ClothingItem } from '../types';
import './HomePage.css';

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws';

export const HomePage = () => {
  const [currentOutfit, setCurrentOutfit] = useState<OutfitSuggestion | null>(null);
  const [chatMessages, setChatMessages] = useState<Array<{text: string, isBot: boolean}>>([]);
  const [loulouMood, setLoulouMood] = useState<'happy' | 'thinking' | 'waving'>('happy');
  const [chatInput, setChatInput] = useState('');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [wardrobe, setWardrobe] = useState<WardrobeItem[] | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [selectedHistoryEntry, setSelectedHistoryEntry] = useState<HistoryEntry | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [productsQuery, setProductsQuery] = useState('');
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatMessages]);

  const handleWebSocketMessage = useCallback((message: WebSocketMessage) => {
    setLoulouMood('happy');

    if (message.type === 'outfit' && message.items) {
      const items: ClothingItem[] = message.items.map((item, index) => ({
        id: item.id,
        name: item.name,
        type: index === 0 ? 'top' : index === 1 ? 'bottom' : 'shoes',
        color: '',
        imageUrl: item.image_url,
      }));

      const outfit: OutfitSuggestion = {
        id: `outfit-${Date.now()}`,
        name: 'Look suggéré par Loulou',
        items,
        occasion: 'Suggestion IA',
        weather: '',
        spritesheet: message.spritesheet,
      };

      setCurrentOutfit(outfit);
      const outfitMessage = message.message || 'Voilà ce que je te propose !';
      setChatMessages(prev => [...prev, {
        text: `${outfitMessage}\n\n👉 Regarde ton look dans "Look du jour" !`,
        isBot: true
      }]);
    } else {
      // Text message
      const content = message.content || message.message || '';
      setChatMessages(prev => [...prev, { text: content, isBot: true }]);
    }
  }, []);

  const handleConnect = useCallback(() => {
    setChatMessages([{ text: "Salut ! Je suis Loulou, ton assistant mode. Dis-moi ce que tu cherches comme tenue !", isBot: true }]);
  }, []);

  const handleDisconnect = useCallback(() => {
    setChatMessages(prev => [...prev, { text: "Oups, j'ai perdu la connexion... Je réessaie de me reconnecter.", isBot: true }]);
  }, []);

  const handleWardrobe = useCallback((items: WardrobeItem[]) => {
    setWardrobe(items);
  }, []);

  const handleWeather = useCallback((data: WeatherData) => {
    setWeather(data);
  }, []);

  const handleHistory = useCallback((entry: HistoryEntry) => {
    setHistory(prev => [entry, ...prev]);
  }, []);

  const handleProducts = useCallback((items: Product[], query: string) => {
    setProducts(items);
    setProductsQuery(query);
  }, []);

  const { status, isTyping, sendMessage } = useWebSocket({
    url: WS_URL,
    onMessage: handleWebSocketMessage,
    onWardrobe: handleWardrobe,
    onWeather: handleWeather,
    onHistory: handleHistory,
    onProducts: handleProducts,
    onConnect: handleConnect,
    onDisconnect: handleDisconnect,
  });

  const handleSendMessage = () => {
    if (!chatInput.trim() || status !== 'connected') return;

    setChatMessages(prev => [...prev, { text: chatInput, isBot: false }]);
    setLoulouMood('thinking');
    sendMessage(chatInput);
    setChatInput('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  const handleRefreshOutfit = () => {
    if (status !== 'connected') return;
    setLoulouMood('thinking');
    sendMessage("Propose-moi une autre tenue");
  };

  const handleLikeOutfit = () => {
    setLoulouMood('waving');
    setChatMessages(prev => [...prev, { text: "Super choix ! Tu vas être canon aujourd'hui !", isBot: true }]);
    setTimeout(() => setLoulouMood('happy'), 1000);
  };

  const userName = "Mamoune";
  const greeting = new Date().getHours() < 12 ? "Bonjour" : new Date().getHours() < 18 ? "Hello" : "Bonsoir";

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-left">
          <div className="logo">
            <span className="logo-icon">OOTD</span>
          </div>
        </div>
        <div className="header-center">
          <h1 className="greeting">{greeting} {userName} !</h1>
          <p className="subtitle">Prêt pour une nouvelle journée stylée ?</p>
        </div>
        <div className="header-right">
          <button className="header-btn">
            <span>Mon profil</span>
          </button>
        </div>
      </header>
      <main className="dashboard-grid">
        <aside className="dashboard-column">
          <div className="widget-card">
            <div className="widget-header">
              <span className="widget-icon">🌤️</span>
              <h3>Météo</h3>
            </div>
            <WeatherWidget weather={weather} />
          </div>

          <div className="widget-card widget-large">
            <div className="widget-header">
              <span className="widget-icon">👗</span>
              <h3>Mon Dressing</h3>
            </div>
            <WardrobeWidget items={wardrobe} />
          </div>
        </aside>

        <section className="dashboard-center">
          <div className="loulou-chat">
            <div className="chat-messages" ref={chatContainerRef}>
              {chatMessages.map((msg, index) => (
                <div key={index} className={`chat-message ${msg.isBot ? 'bot' : 'user'}`}>
                  {msg.isBot && (
                    <img src={loulouImg} alt="Loulou" className={`chat-avatar ${loulouMood}`} />
                  )}
                  <div className="chat-bubble">
                    <p>{msg.text}</p>
                  </div>
                </div>
              ))}
              {(loulouMood === 'thinking' || isTyping) && (
                <div className="chat-message bot">
                  <img src={loulouImg} alt="Loulou" className="chat-avatar thinking" />
                  <div className="chat-bubble typing">
                    <span></span><span></span><span></span>
                  </div>
                </div>
              )}
            </div>
            <div className="chat-input-bar">
              <div className={`connection-status ${status}`}>
                <span className="status-dot"></span>
                <span className="status-text">
                  {status === 'connected' ? 'Connecté' : status === 'connecting' ? 'Connexion...' : 'Déconnecté'}
                </span>
              </div>
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder={status === 'connected' ? "Demande-moi conseil..." : "Connexion en cours..."}
                disabled={status !== 'connected'}
              />
              <button onClick={handleSendMessage} disabled={!chatInput.trim() || status !== 'connected'}>
                Envoyer
              </button>
            </div>
          </div>

          <div className="outfit-section">
            <div className="section-header">
              <h2>Look du jour</h2>
              {currentOutfit && <span className="occasion-badge">{currentOutfit.occasion}</span>}
            </div>
            {currentOutfit ? (
              <LookCard
                outfit={currentOutfit}
                onRefresh={handleRefreshOutfit}
                onLike={handleLikeOutfit}
              />
            ) : (
              <div className="outfit-placeholder">
                <p>Demande une tenue à Loulou pour voir ta suggestion !</p>
              </div>
            )}
          </div>
        </section>

        <aside className="dashboard-column">
          <div className="widget-card">
            <div className="widget-header">
              <span className="widget-icon">📋</span>
              <h3>Historique</h3>
            </div>
            <HistoryWidget
              history={history}
              onItemClick={setSelectedHistoryEntry}
            />
          </div>

          <div className="widget-card widget-large">
            <div className="widget-header">
              <span className="widget-icon">✨</span>
              <h3>Inspirations</h3>
            </div>
            <InspirationsWidget products={products} query={productsQuery} />
          </div>
        </aside>
      </main>

      {selectedHistoryEntry && (
        <Modal
          entry={selectedHistoryEntry}
          onClose={() => setSelectedHistoryEntry(null)}
        />
      )}
    </div>
  );
};
