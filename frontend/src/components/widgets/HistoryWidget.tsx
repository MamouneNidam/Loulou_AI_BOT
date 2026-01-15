import type { HistoryEntry } from '../../hooks';
import './HistoryWidget.css';

interface HistoryWidgetProps {
  history: HistoryEntry[];
  onItemClick: (entry: HistoryEntry) => void;
}

const formatDate = (isoDate: string) => {
  const date = new Date(isoDate);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) {
    return `Aujourd'hui, ${date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
  } else if (date.toDateString() === yesterday.toDateString()) {
    return `Hier, ${date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
  } else {
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  }
};

export const HistoryWidget = ({ history, onItemClick }: HistoryWidgetProps) => {
  if (history.length === 0) {
    return (
      <div className="history-widget">
        <div className="history-placeholder">
          <span className="placeholder-icon">📋</span>
          <p>Tes looks apparaitront ici</p>
        </div>
      </div>
    );
  }

  return (
    <div className="history-widget">
      <div className="history-list">
        {history.map((entry) => (
          <button
            key={entry.id}
            className="history-item"
            onClick={() => onItemClick(entry)}
          >
            <div className="history-item-info">
              <span className="history-occasion">{entry.occasion}</span>
              <span className="history-date">{formatDate(entry.date)}</span>
            </div>
            <div className="history-item-preview">
              <span className="history-items-count">{entry.items.length} pcs</span>
              <span className="history-arrow">→</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
