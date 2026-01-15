import type { Message } from '../types';
import { OutfitCard } from './OutfitCard';
import { HangerIcon } from './Icons';
import './MessageBubble.css';

interface MessageBubbleProps {
  message: Message;
}

export const MessageBubble = ({ message }: MessageBubbleProps) => {
  const isBot = message.sender === 'bot';

  return (
    <div className={`message-wrapper ${isBot ? 'bot' : 'user'}`}>
      {isBot && (
        <div className="avatar bot-avatar">
          <HangerIcon />
        </div>
      )}
      <div className={`message-bubble ${isBot ? 'bot' : 'user'}`}>
        <p className="message-content">{message.content}</p>
        {message.outfitSuggestion && (
          <OutfitCard outfit={message.outfitSuggestion} />
        )}
        <span className="message-time">
          {message.timestamp.toLocaleTimeString('fr-FR', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
      </div>
    </div>
  );
};
