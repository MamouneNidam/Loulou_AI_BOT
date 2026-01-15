import { useState, useRef, useEffect } from 'react';
import type { Message } from '../types';
import { MessageBubble } from './MessageBubble';
import { InputBar } from './InputBar';
import { SuggestionChips } from './SuggestionChips';
import { TypingIndicator } from './TypingIndicator';
import { HangerIcon } from './Icons';
import { initialMessages, suggestionChips, botResponses } from '../data/mockData';
import './ChatContainer.css';

export const ChatContainer = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const generateBotResponse = (userMessage: string): { text: string; outfit?: typeof botResponses['default']['outfit'] } => {
    const normalizedMessage = userMessage.toLowerCase();

    for (const [key, response] of Object.entries(botResponses)) {
      if (key !== 'default' && normalizedMessage.includes(key)) {
        return response;
      }
    }

    return botResponses.default;
  };

  const handleSendMessage = (content: string) => {
    if (showWelcome) {
      setShowWelcome(false);
      // Add the initial bot message first
      setMessages([...initialMessages]);
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      content,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsTyping(true);

    // Simulate bot response delay
    setTimeout(() => {
      const response = generateBotResponse(content);

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: response.text,
        sender: 'bot',
        timestamp: new Date(),
        outfitSuggestion: response.outfit,
      };

      setIsTyping(false);
      setMessages((prev) => [...prev, botMessage]);
    }, 1500);
  };

  const handleSuggestionSelect = (suggestion: string) => {
    handleSendMessage(suggestion);
  };

  return (
    <div className="chat-container">
      <div className="messages-area">
        {showWelcome ? (
          <div className="welcome-section">
            <div className="welcome-icon">
              <HangerIcon />
            </div>
            <h1 className="welcome-title">Bonjour, prêt à bien t'habiller ?</h1>
            <p className="welcome-subtitle">
              Je suis OOTD, ton assistant mode personnel. Dis-moi ce que tu as prévu et je te propose la tenue parfaite.
            </p>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
            {isTyping && <TypingIndicator />}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="input-section">
        <SuggestionChips
          suggestions={suggestionChips}
          onSelect={handleSuggestionSelect}
        />
        <InputBar onSend={handleSendMessage} disabled={isTyping} />
      </div>
    </div>
  );
};
