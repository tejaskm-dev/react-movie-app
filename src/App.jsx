import { useEffect, useMemo, useState } from 'react';
import { CURATED_MOVIES, makeFallbackPoster } from './data/movies.js';

const WATCHLIST_KEY = 'tejaskm-movie-watchlist-v1';
const OMDB_KEY_STORAGE = 'tejaskm-omdb-apikey';

export default function App() {
  const [query, setQuery] = useState('');
  const [genreFilter, setGenreFilter] = useState('All');
  const [view, setView] = useState('discover'); // discover | watchlist
  const [omdbKey, setOmdbKey] = useState(() => localStorage.getItem(OMDB_KEY_STORAGE) || '');
  const [showKeyPanel, setShowKeyPanel] = useState(false);
  const [results, setResults] = useState(CURATED_MOVIES);
  const [sourceLabel, setSourceLabel] = useState('Curated Catalog');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [selected, setSelected] = useState(null);
  const [watchlist, setWatchlist] = useState(() => {
    try {
      const saved = localStorage.getItem(WATCHLIST_KEY);
      return saved ? JSON.parse(saved) : ['tt0816692', 'tt15239678'];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(WATCHLIST_KEY, JSON.stringify(watchlist));
    } catch {}
  }, [watchlist]);

  async function runSearch(searchTerm) {
    const q = searchTerm.trim();
    setErrorMsg('');
    if (!q) {
      setResults(CURATED_MOVIES);
      setSourceLabel('Curated Catalog');
      return;
    }

    setLoading(true);
    try {
      // 1) If user configured an OMDb API key, query live OMDb API
      if (omdbKey.trim()) {
        const res = await fetch(
          `https://www.omdbapi.com/?apikey=${encodeURIComponent(omdbKey.trim())}&s=${encodeURIComponent(q)}`,
        );
        const data = await res.json();
        if (data.Response === 'True' && Array.isArray(data.Search)) {
          setResults(
            data.Search.map((m) => ({
              ...m,
              Genre: m.Type ? m.Type.toUpperCase() : 'Movie',
              Poster: m.Poster && m.Poster !== 'N/A' ? m.Poster : makeFallbackPoster(m.Title, m.Year),
            })),
          );
          setSourceLabel(`Live OMDb API (${data.totalResults || data.Search.length} matches)`);
          setLoading(false);
          return;
        }
        setErrorMsg(data.Error || 'No OMDb matches found — showing local matches.');
      }

      // 2) Live fallback: combine local curated movies + public TVMaze search (no key required)
      const localMatches = CURATED_MOVIES.filter((m) =>
        `${m.Title} ${m.Genre} ${m.Director} ${m.Actors} ${m.Year}`.toLowerCase().includes(q.toLowerCase()),
      );

      let remoteMatches = [];
      try {
        const tvRes = await fetch(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(q)}`);
        if (tvRes.ok) {
          const tvData = await tvRes.json();
          remoteMatches = tvData.slice(0, 8).map(({ show }) => ({
            imdbID: `tvmaze-${show.id}`,
            Title: show.name,
            Year: show.premiered ? show.premiered.slice(0, 4) : 'N/A',
            Type: show.type || 'series',
            Genre: (show.genres || []).join(', ') || 'Entertainment',
            Runtime: show.runtime ? `${show.runtime} min` : 'N/A',
            Director: show.network?.name || 'Streaming',
            Actors: 'Live TVMaze Result',
            imdbRating: show.rating?.average ? String(show.rating.average) : '7.5',
            Plot: (show.summary || 'No synopsis available.').replace(/<[^>]+>/g, ''),
            Poster: show.image?.medium || makeFallbackPoster(show.name, show.premiered?.slice(0, 4)),
          }));
        }
      } catch {}

      const merged = [...localMatches, ...remoteMatches];
      setResults(merged);
      setSourceLabel(
        remoteMatches.length > 0 ? 'Live Search + Curated Library' : 'Curated Library Filter',
      );
    } catch {
      setErrorMsg('Search failed — check your connection.');
    } finally {
      setLoading(false);
    }
  }

  async function openDetails(movie) {
    setSelected(movie);
    if (omdbKey.trim() && movie.imdbID?.startsWith('tt') && !movie.Plot) {
      try {
        const res = await fetch(
          `https://www.omdbapi.com/?apikey=${encodeURIComponent(omdbKey.trim())}&i=${encodeURIComponent(movie.imdbID)}&plot=full`,
        );
        const detail = await res.json();
        if (detail.Response === 'True') {
          setSelected({
            ...detail,
            Poster: detail.Poster && detail.Poster !== 'N/A' ? detail.Poster : movie.Poster,
          });
        }
      } catch {}
    }
  }

  function toggleWatchlist(id) {
    setWatchlist((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]));
  }

  function saveOmdbKey(e) {
    e.preventDefault();
    localStorage.setItem(OMDB_KEY_STORAGE, omdbKey.trim());
    setShowKeyPanel(false);
    if (query.trim()) runSearch(query);
  }

  const genres = ['All', 'Sci-Fi', 'Action', 'Drama', 'Thriller', 'Animation', 'Adventure'];

  const displayedMovies = useMemo(() => {
    const base =
      view === 'watchlist'
        ? [...CURATED_MOVIES, ...results.filter((r) => !CURATED_MOVIES.some((c) => c.imdbID === r.imdbID))].filter(
            (m) => watchlist.includes(m.imdbID),
          )
        : results;
    if (genreFilter === 'All') return base;
    return base.filter((m) => (m.Genre || '').toLowerCase().includes(genreFilter.toLowerCase()));
  }, [results, view, watchlist, genreFilter]);

  return (
    <div className="app">
      <header className="topbar">
        <div className="container topbar-inner">
          <div className="brand">
            <span className="logo-dot" aria-hidden="true">▶</span>
            <strong>CineVault</strong>
            <span className="pill-sub">OMDb React Library</span>
          </div>

          <div className="nav-actions">
            <button
              type="button"
              className={`nav-btn ${view === 'discover' ? 'is-active' : ''}`}
              onClick={() => setView('discover')}
            >
              Discover
            </button>
            <button
              type="button"
              className={`nav-btn ${view === 'watchlist' ? 'is-active' : ''}`}
              onClick={() => setView('watchlist')}
            >
              Watchlist ({watchlist.length})
            </button>
            <button
              type="button"
              className="nav-btn outline"
              onClick={() => setShowKeyPanel((v) => !v)}
            >
              {omdbKey.trim() ? 'OMDb Key ✓' : 'OMDb API Key'}
            </button>
          </div>
        </div>
      </header>

      <main className="container main-wrap">
        {showKeyPanel && (
          <form className="key-panel" onSubmit={saveOmdbKey}>
            <label htmlFor="omdb-key">Optional OMDb API Key (free at omdbapi.com — live fallback works without a key):</label>
            <div className="key-row">
              <input
                id="omdb-key"
                type="text"
                placeholder="Enter OMDb API key..."
                value={omdbKey}
                onChange={(e) => setOmdbKey(e.target.value)}
              />
              <button type="submit" className="btn primary">Save Key</button>
            </div>
          </form>
        )}

        <section className="hero-search">
          <h1>Search Movies &amp; Series</h1>
          <p className="muted">
            Instant OMDb-ready movie library with live search, genre filters, details modal, and saved watchlist.
          </p>
          <form
            className="search-bar"
            onSubmit={(e) => {
              e.preventDefault();
              setView('discover');
              runSearch(query);
            }}
          >
            <input
              type="search"
              placeholder="Search titles like Inception, Dune, Matrix, Batman..."
              aria-label="Search movies"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" className="btn primary">Search</button>
            {query && (
              <button
                type="button"
                className="btn secondary"
                onClick={() => {
                  setQuery('');
                  runSearch('');
                }}
              >
                Clear
              </button>
            )}
          </form>

          <div className="genre-row" role="tablist" aria-label="Filter by genre">
            {genres.map((g) => (
              <button
                key={g}
                type="button"
                className={`chip ${genreFilter === g ? 'is-active' : ''}`}
                onClick={() => setGenreFilter(g)}
              >
                {g}
              </button>
            ))}
          </div>
        </section>

        <div className="results-meta">
          <span>
            {view === 'watchlist' ? 'Saved Watchlist' : sourceLabel} · {displayedMovies.length} titles
          </span>
          {errorMsg && <span className="warn-text">{errorMsg}</span>}
        </div>

        {loading ? (
          <div className="state-box">Searching movies...</div>
        ) : displayedMovies.length === 0 ? (
          <div className="state-box">
            No titles found. Try clearing filters or searching another movie title.
          </div>
        ) : (
          <section className="movie-grid" aria-label="Movie listings">
            {displayedMovies.map((movie) => {
              const saved = watchlist.includes(movie.imdbID);
              return (
                <article key={movie.imdbID} className="movie-card">
                  <button type="button" className="poster-btn" onClick={() => openDetails(movie)}>
                    <img
                      src={movie.Poster}
                      alt={movie.Title}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = makeFallbackPoster(movie.Title, movie.Year);
                      }}
                    />
                    {movie.imdbRating && <span className="rating-pill">★ {movie.imdbRating}</span>}
                  </button>
                  <div className="card-body">
                    <h2 onClick={() => openDetails(movie)}>{movie.Title}</h2>
                    <p className="card-sub">
                      {movie.Year} · {movie.Genre || movie.Type}
                    </p>
                    <div className="card-actions">
                      <button type="button" className="btn small primary" onClick={() => openDetails(movie)}>
                        Details
                      </button>
                      <button
                        type="button"
                        className={`btn small ${saved ? 'saved' : 'secondary'}`}
                        onClick={() => toggleWatchlist(movie.imdbID)}
                      >
                        {saved ? '✓ Saved' : '+ Watchlist'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>

      {selected && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setSelected(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="close-btn" onClick={() => setSelected(null)} aria-label="Close">
              ×
            </button>
            <div className="modal-grid">
              <img src={selected.Poster} alt={selected.Title} className="modal-poster" />
              <div className="modal-info">
                <span className="pill-sub">{selected.Year} · {selected.Runtime || 'Feature'}</span>
                <h2>{selected.Title}</h2>
                {selected.imdbRating && <p className="rating-line">★ {selected.imdbRating} / 10</p>}
                <p className="modal-plot">{selected.Plot || 'Synopsis loaded via OMDb movie library.'}</p>
                {selected.Genre && <p><strong>Genre:</strong> {selected.Genre}</p>}
                {selected.Director && <p><strong>Director:</strong> {selected.Director}</p>}
                {selected.Actors && <p><strong>Cast:</strong> {selected.Actors}</p>}
                <button
                  type="button"
                  className="btn primary"
                  onClick={() => toggleWatchlist(selected.imdbID)}
                >
                  {watchlist.includes(selected.imdbID) ? 'Remove from Watchlist' : '+ Add to Watchlist'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
