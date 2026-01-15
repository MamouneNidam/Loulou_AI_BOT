import { useState, useRef, useEffect } from 'react';
import type { Message, OutfitSuggestion } from '../../types';
import { initialMessages, botResponses } from '../../data/mockData';
import './ChatWidget.css';

interface ChatWidgetProps {
  onOutfitSuggestion?: (outfit: OutfitSuggestion) => void;
}

export const ChatWidget = ({ onOutfitSuggestion }: ChatWidgetProps) => {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const generateBotResponse = (userMessage: string): { text: string; outfit?: OutfitSuggestion } => {
    const lowerMessage = userMessage.toLowerCase();

    for (const [key, response] of Object.entries(botResponses)) {
      if (key !== 'default' && lowerMessage.includes(key)) {
        return response;
      }
    }

    return botResponses.default;
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: input,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const response = generateBotResponse(input);
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: response.text,
        sender: 'bot',
        timestamp: new Date(),
        outfitSuggestion: response.outfit,
      };

      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);

      if (response.outfit && onOutfitSuggestion) {
        onOutfitSuggestion(response.outfit);
      }
    }, 1000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="chat-widget">
      <div className="chat-header">
        <div className="chat-header-info">
          <h3 className="chat-title">Assistant Style</h3>
          <span className="chat-status">En ligne</span>
        </div>
      </div>

      <div className="chat-messages">
        {messages.map(message => (
          <div key={message.id} className={`chat-message ${message.sender}`}>
            <p className="message-text">{message.content}</p>
            {message.outfitSuggestion && (
              <span className="message-hint">→ Suggestion mise à jour</span>
            )}
          </div>
        ))}
        {isTyping && (
          <div className="chat-message bot">
            <div className="typing-indicator">
              <span /><span /><span />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-area">
        <div className="chat-suggestions">
          {['Que porter ?', 'Look bureau', 'Tenue casual'].map(s => (
            <button key={s} className="suggestion-btn" onClick={() => setInput(s)}>
              {s}
            </button>
          ))}
        </div>
        <div className="chat-input-row">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Demandez-moi conseil..."
          />
          <button className="send-btn" onClick={handleSend} disabled={!input.trim()}>
            Envoyer
          </button>
        </div>
      </div>
    </div>
  );
};
