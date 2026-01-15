import { useState } from 'react';
import type { OutfitSuggestion } from '../../types';
import './OutfitOfDayWidget.css';

interface OutfitOfDayWidgetProps {
  outfit: OutfitSuggestion;
  onRefresh?: () => void;
  onSave?: () => void;
}

export const OutfitOfDayWidget = ({ outfit, onRefresh, onSave }: OutfitOfDayWidgetProps) => {
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(!saved);
    onSave?.();
  };

  return (
    <div className="outfit-hero">
      <div className="outfit-hero-content">
        <span className="outfit-hero-label">Look du jour</span>
        <h1 className="outfit-hero-title">{outfit.name}</h1>
        <p className="outfit-hero-meta">
          {outfit.occasion} · {outfit.weather}
        </p>

        <div className="outfit-hero-items">
          {outfit.items.map(item => (
            <div key={item.id} className="outfit-hero-item">
              <span
                className="item-color"
                style={{ backgroundColor: item.color }}
              />
              <div className="item-details">
                <span className="item-name">{item.name}</span>
                {item.brand && <span className="item-brand">{item.brand}</span>}
              </div>
            </div>
          ))}
        </div>

        <div className="outfit-hero-actions">
          <button className={`btn-primary ${saved ? 'saved' : ''}`} onClick={handleSave}>
            {saved ? 'Sauvegardé' : 'Sauvegarder ce look'}
          </button>
          <button className="btn-secondary" onClick={onRefresh}>
            Autre suggestion
          </button>
        </div>
      </div>

      <div className="outfit-hero-visual">
        <div className="visual-palette">
          {outfit.items.map(item => (
            <div
              key={item.id}
              className="palette-block"
              style={{ backgroundColor: item.color }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
