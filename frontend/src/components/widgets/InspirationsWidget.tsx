import type { Product } from '../../hooks';
import './InspirationsWidget.css';

interface InspirationsWidgetProps {
  products: Product[];
  query: string;
}

export const InspirationsWidget = ({ products, query }: InspirationsWidgetProps) => {
  if (products.length === 0) {
    return (
      <div className="inspirations-widget">
        <div className="inspirations-placeholder">
          <span className="placeholder-icon">🛍️</span>
          <p>Les suggestions shopping apparaitront ici quand Loulou cherchera des articles</p>
        </div>
      </div>
    );
  }

  return (
    <div className="inspirations-widget">
      <div className="inspirations-header">
        <span className="inspirations-query">"{query}"</span>
        <span className="inspirations-source">Zalando</span>
      </div>

      <div className="inspirations-grid">
        {products.slice(0, 6).map((product, index) => (
          <a
            key={index}
            href={product.url}
            target="_blank"
            rel="noopener noreferrer"
            className="product-card"
          >
            <div className="product-image">
              <img src={product.image_url} alt={product.name} />
            </div>
            <div className="product-info">
              <span className="product-name">{product.name}</span>
              <span className="product-price">{product.price}</span>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};
