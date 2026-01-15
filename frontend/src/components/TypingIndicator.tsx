import { HangerIcon } from './Icons';
import './TypingIndicator.css';

export const TypingIndicator = () => {
  return (
    <div className="typing-wrapper">
      <div className="avatar bot-avatar">
        <HangerIcon />
      </div>
      <div className="typing-bubble">
        <div className="typing-dots">
          <span className="dot"></span>
          <span className="dot"></span>
          <span className="dot"></span>
        </div>
      </div>
    </div>
  );
};
