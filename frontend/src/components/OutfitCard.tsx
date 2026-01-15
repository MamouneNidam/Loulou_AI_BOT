import type { OutfitSuggestion, ClothingItem } from '../types';
import { SparkleIcon } from './Icons';
import './OutfitCard.css';

interface OutfitCardProps {
  outfit: OutfitSuggestion;
}

const getItemTypeLabel = (type: ClothingItem['type']): string => {
  const labels: Record<ClothingItem['type'], string> = {
    top: 'Haut',
    bottom: 'Bas',
    shoes: 'Chaussures',
    accessory: 'Accessoire',
    outerwear: 'Veste',
  };
  return labels[type];
};

const getItemEmoji = (type: ClothingItem['type']): string => {
  const emojis: Record<ClothingItem['type'], string> = {
    top: '👕',
    bottom: '👖',
    shoes: '👟',
    accessory: '⌚',
    outerwear: '🧥',
  };
  return emojis[type];
};

const HeartIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const RefreshIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M1 4v6h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M23 20v-6h-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export const OutfitCard = ({ outfit }: OutfitCardProps) => {
  // Separate items by category for the visual preview
  const topItem = outfit.items.find(i => i.type === 'top' || i.type === 'outerwear');
  const bottomItem = outfit.items.find(i => i.type === 'bottom');
  const shoesItem = outfit.items.find(i => i.type === 'shoes');

  return (
    <div className="outfit-card">
      {/* Header */}
      <div className="outfit-header">
        <div className="outfit-title-row">
          <SparkleIcon />
          <h3 className="outfit-name">{outfit.name}</h3>
        </div>
        <div className="outfit-tags">
          <span className="outfit-tag">{outfit.occasion}</span>
          <span className="outfit-tag">{outfit.weather}</span>
        </div>
      </div>

      {/* Visual Preview */}
      <div className="outfit-preview">
        <div className="outfit-mannequin">
          {topItem && (
            <div className="mannequin-item top" style={{ '--item-color': topItem.color } as React.CSSProperties}>
              <span className="mannequin-emoji">{getItemEmoji(topItem.type)}</span>
            </div>
          )}
          {bottomItem && (
            <div className="mannequin-item bottom" style={{ '--item-color': bottomItem.color } as React.CSSProperties}>
              <span className="mannequin-emoji">{getItemEmoji(bottomItem.type)}</span>
            </div>
          )}
          {shoesItem && (
            <div className="mannequin-item shoes" style={{ '--item-color': shoesItem.color } as React.CSSProperties}>
              <span className="mannequin-emoji">{getItemEmoji(shoesItem.type)}</span>
            </div>
          )}
        </div>

        {/* Color Palette */}
        <div className="outfit-palette">
          <span className="palette-label">Palette</span>
          <div className="palette-colors">
            {outfit.items.map((item) => (
              <div
                key={item.id}
                className="palette-color"
                style={{ backgroundColor: item.color }}
                title={item.name}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Items List */}
      <div className="outfit-items-list">
        {outfit.items.map((item, index) => (
          <div key={item.id} className="outfit-list-item" style={{ animationDelay: `${index * 0.1}s` }}>
            <div className="list-item-color" style={{ backgroundColor: item.color }} />
            <div className="list-item-content">
              <span className="list-item-type">{getItemTypeLabel(item.type)}</span>
              <span className="list-item-name">{item.name}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="outfit-actions">
        <button className="outfit-action secondary">
          <RefreshIcon />
          Autre proposition
        </button>
        <button className="outfit-action primary">
          <HeartIcon />
          J'adore
        </button>
      </div>
    </div>
  );
};
