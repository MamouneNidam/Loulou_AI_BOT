import { useEffect } from 'react';
import type { HistoryEntry } from '../../hooks';
import './Modal.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

interface ModalProps {
  entry: HistoryEntry;
  onClose: () => void;
}

const formatDate = (isoDate: string) => {
  const date = new Date(isoDate);
  return date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const Modal = ({ entry, onClose }: ModalProps) => {
  const spritesheetUrl = `${API_URL}${entry.spritesheet.startsWith('/') ? '' : '/'}${entry.spritesheet}`;

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="modal-backdrop" onClick={handleBackdropClick}>
      <div className="modal-content">
        <button className="modal-close" onClick={onClose}>
          &times;
        </button>

        <div className="modal-header">
          <h2 className="modal-title">{entry.occasion}</h2>
          <span className="modal-date">{formatDate(entry.date)}</span>
        </div>

        <div className="modal-body">
          <div className="modal-spritesheet">
            <img src={spritesheetUrl} alt="Look" />
          </div>

          <div className="modal-items">
            <h3>Articles</h3>
            <div className="modal-items-list">
              {entry.items.map((item) => (
                <div key={item.id} className="modal-item">
                  <img src={item.image_url} alt={item.name} />
                  <span>{item.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
