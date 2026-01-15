import './QuickAccess.css';

interface QuickItem {
  icon: string;
  label: string;
  color: string;
}

const quickItems: QuickItem[] = [
  { icon: '👗', label: 'Dressing', color: '#FFE5E5' },
  { icon: '📅', label: 'Agenda', color: '#E5F0FF' },
  { icon: '✨', label: 'Inspi', color: '#FFF3E5' },
  { icon: '🌤️', label: 'Météo', color: '#E5FFE9' },
];

export const QuickAccess = () => {
  return (
    <div className="quick-access">
      {quickItems.map(item => (
        <button key={item.label} className="quick-item">
          <span className="quick-icon" style={{ backgroundColor: item.color }}>
            {item.icon}
          </span>
          <span className="quick-label">{item.label}</span>
        </button>
      ))}
    </div>
  );
};
