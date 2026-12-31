export default function Navbar({ view, setView, watchlistCount, omdbConnected, onToggleKeyPanel }) {
  return (
    <header className="nav-header">
      <div className="wrap nav-row">
        <div className="wordmark">
          <span className="dots" aria-hidden="true">
            <i className="d1" /><i className="d2" /><i className="d3" />
          </span>
          <strong>FilmShelf</strong>
        </div>

        <nav className="nav-tabs" aria-label="Primary">
          <button
            type="button"
            className={`nav-link ${view === 'discover' ? 'is-on' : ''}`}
            onClick={() => setView('discover')}
          >
            Films
          </button>
          <button
            type="button"
            className={`nav-link ${view === 'watchlist' ? 'is-on' : ''}`}
            onClick={() => setView('watchlist')}
          >
            Watchlist <span className="mono">({watchlistCount})</span>
          </button>
          <button
            type="button"
            className="nav-link key-btn"
            onClick={onToggleKeyPanel}
          >
            {omdbConnected ? 'OMDb Connected' : 'OMDb Key'}
          </button>
        </nav>
      </div>
    </header>
  );
}
