import { useState, type KeyboardEvent } from 'react';
import { SendIcon } from './Icons';
import './InputBar.css';

interface InputBarProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

export const InputBar = ({ onSend, disabled }: InputBarProps) => {
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (input.trim() && !disabled) {
      onSend(input.trim());
      setInput('');
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="input-bar">
      <div className="input-container">
        <input
          type="text"
          className="message-input"
          placeholder="Décris ton style ou demande une suggestion..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
        />
        <button
          className={`send-button ${input.trim() ? 'active' : ''}`}
          onClick={handleSend}
          disabled={!input.trim() || disabled}
        >
          <SendIcon />
        </button>
      </div>
    </div>
  );
};
