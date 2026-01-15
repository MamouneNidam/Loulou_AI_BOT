import './Header.css';

export const Header = () => {
  return (
    <header className="header">
      <div className="header-logo">
        <span className="logo-text">OOTD</span>
      </div>

      <nav className="header-nav">
        <a href="#" className="nav-item active">Accueil</a>
        <a href="#" className="nav-item">Garde-robe</a>
        <a href="#" className="nav-item">Looks</a>
        <a href="#" className="nav-item">Calendrier</a>
      </nav>

      <div className="header-actions">
        <button className="btn-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="11" cy="11" r="8"/>
            <path d="m21 21-4.35-4.35"/>
          </svg>
        </button>
        <button className="btn-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
        </button>
        <div className="header-avatar">
          <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face" alt="Profile" />
        </div>
      </div>
    </header>
  );
};
