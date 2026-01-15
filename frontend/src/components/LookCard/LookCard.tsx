import type { OutfitSuggestion } from '../../types';
import './LookCard.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

interface LookCardProps {
  outfit: OutfitSuggestion;
  onRefresh?: () => void;
  onLike?: () => void;
}

export const LookCard = ({ outfit, onRefresh, onLike }: LookCardProps) => {
  const spritesheetUrl = outfit.spritesheet
    ? `${API_URL}${outfit.spritesheet.startsWith('/') ? '' : '/'}${outfit.spritesheet}`
    : null;

  return (
    <div className="look-card">
      {spritesheetUrl && (
        <div className="look-spritesheet">
          <img src={spritesheetUrl} alt="Tenue suggérée" />
        </div>
      )}

      <div className="look-items">
        {outfit.items.map(item => (
          <div key={item.id} className="look-item">
            {item.imageUrl ? (
              <img src={item.imageUrl} alt={item.name} className="item-image" />
            ) : (
              <span
                className="item-color"
                style={{ backgroundColor: item.color }}
              />
            )}
            <div className="item-info">
              <span className="item-name">{item.name}</span>
              {item.brand && <span className="item-brand">{item.brand}</span>}
            </div>
          </div>
        ))}
      </div>

      <div className="look-actions">
        <button className="btn-secondary" onClick={onRefresh}>
          Autre proposition
        </button>
        <button className="btn-primary" onClick={onLike}>
          J'adore !
        </button>
      </div>
    </div>
  );
};
