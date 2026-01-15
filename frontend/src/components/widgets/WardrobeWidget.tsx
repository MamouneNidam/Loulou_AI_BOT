import type { WardrobeItem } from '../../hooks';
import './WardrobeWidget.css';

interface WardrobeWidgetProps {
  items: WardrobeItem[] | null;
}

// Backend uses French type names
const categories = [
  { key: 'haut', label: 'Hauts' },
  { key: 'bas', label: 'Bas' },
  { key: 'chaussures', label: 'Chaussures' },
  { key: 'accessoire', label: 'Accessoires' },
  { key: 'couvre-chef', label: 'Couvre-chefs' },
] as const;

export const WardrobeWidget = ({ items }: WardrobeWidgetProps) => {
  if (!items || items.length === 0) {
    return (
      <div className="wardrobe-widget">
        <div className="wardrobe-placeholder">
          <span className="placeholder-icon">👗</span>
          <p>Chargement du dressing...</p>
        </div>
      </div>
    );
  }

  const getItemsByType = (type: string) =>
    items.filter(item => item.type === type);

  return (
    <div className="wardrobe-widget">
      <div className="wardrobe-header">
        <h3 className="wardrobe-title">Ma garde-robe</h3>
        <span className="wardrobe-count">{items.length} pièces</span>
      </div>

      <div className="wardrobe-categories">
        {categories.map(cat => {
          const catItems = getItemsByType(cat.key);
          if (catItems.length === 0) return null;
          return (
            <div key={cat.key} className="category-row">
              <div className="category-info">
                <span className="category-label">{cat.label}</span>
                <span className="category-count">{catItems.length}</span>
              </div>
              <div className="category-colors">
                {catItems.slice(0, 5).map(item => (
                  <img
                    key={item.id}
                    className="item-thumb"
                    src={item.image_url}
                    alt={item.name}
                    title={item.name}
                  />
                ))}
                {catItems.length > 5 && (
                  <span className="color-more">+{catItems.length - 5}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
