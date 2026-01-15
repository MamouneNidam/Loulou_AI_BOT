import type { CalendarOutfit } from '../../types';
import './CalendarWidget.css';

interface CalendarWidgetProps {
  outfits: CalendarOutfit[];
}

export const CalendarWidget = ({ outfits }: CalendarWidgetProps) => {
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('fr-FR', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    }).format(new Date(date));
  };

  return (
    <div className="calendar-widget">
      <h3 className="calendar-title">Looks planifiés</h3>

      <div className="calendar-list">
        {outfits.map((item, index) => (
          <div key={index} className="calendar-item">
            <div className="calendar-date">
              <span className="date-text">{formatDate(item.date)}</span>
            </div>
            <div className="calendar-outfit">
              <span className="outfit-name">{item.outfit.name}</span>
              {item.notes && <span className="outfit-notes">{item.notes}</span>}
            </div>
            <div className="calendar-colors">
              {item.outfit.items.slice(0, 3).map(i => (
                <span
                  key={i.id}
                  className="color-dot"
                  style={{ backgroundColor: i.color }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <button className="calendar-add">+ Planifier un look</button>
    </div>
  );
};
