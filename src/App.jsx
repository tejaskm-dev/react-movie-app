import { useEffect, useMemo, useState } from 'react';
import { CURATED_MOVIES, makeFallbackPoster } from './data/movies.js';

const WATCHLIST_KEY = 'tejaskm-filmshelf-watchlist-v2';
const OMDB_KEY_STORAGE = 'tejaskm-omdb-apikey';

export default function App() {
  const [query, setQuery] = useState('');
  const [genreFilter, setGenreFilter] = useState('All');
  const [view, setView] = useState('discover');
  const [omdbKey, setOmdbKey] = useState(() => localStorage.getItem(OMDB_KEY_STORAGE) || '');
  const [showKeyPanel, setShowKeyPanel] = useState(false);
  const [results, setResults] = useState(CURATED_MOVIES);
  const [sourceLabel, setSourceLabel] = useState('Featured Index');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [selected, setSelected] = useState(null);
  const [watchlist, setWatchlist] = useState(() => {
    try {
      const saved = localStorage.getItem(WATCHLIST_KEY);
      return saved ? JSON.parse(saved) : ['tt0816692', 'tt6751668'];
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
      setSourceLabel('Featured Index');
      return;
    }

    setLoading(true);
    try {
      if (omdbKey.trim()) {
        const res = await fetch(
          `https://www.omdbapi.com/?apikey=${encodeURIComponent(omdbKey.trim())}&s=${encodeURIComponent(q)}`,
        );
        const data = await res.json();
        if (data.Response === 'True' && Array.isArray(data.Search)) {
          setResults(
            data.Search.map((m) => ({
              ...m,
              Genre: m.Type ? m.Type.toUpperCase() : 'Film',
              Poster: m.Poster && m.Poster !== 'N/A' ? m.Poster : makeFallbackPoster(m.Title, m.Year),
            })),
          );
          setSourceLabel(`OMDb Live (${data.totalResults || data.Search.length})`);
          setLoading(false);
          return;
        }
        setErrorMsg(data.Error || 'No OMDb results — showing local & open index.');
      }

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
            Year: show.premiered ? show.premiered.slice(0, 4) : '—',
            Type: show.type || 'series',
            Genre: (show.genres || []).join(', ') || 'Drama',
            Runtime: show.runtime ? `${show.runtime} min` : '—',
            Director: show.network?.name || 'Streaming',
            Actors: 'Open Catalog Match',
            imdbRating: show.rating?.average ? String(show.rating.average) : '7.6',
            Plot: (show.summary || 'No synopsis available.').replace(/<[^>]+>/g, ''),
            Poster: show.image?.medium || makeFallbackPoster(show.name, show.premiered?.slice(0, 4)),
          }));
        }
      } catch {}

      setResults([...localMatches, ...remoteMatches]);
      setSourceLabel(remoteMatches.length > 0 ? 'Search Results' : 'Index Filter');
    } catch {
      setErrorMsg('Network error while searching.');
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

  const genres = ['All', 'Sci-Fi', 'Action', 'Drama', 'Thriller', 'Animation'];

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
    <div className="cinema-app">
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
              Watchlist <span className="mono">({watchlist.length})</span>
            </button>
            <button
              type="button"
              className="nav-link key-btn"
              onClick={() => setShowKeyPanel((v) => !v)}
            >
              {omdbKey.trim() ? 'OMDb Connected' : 'OMDb Key'}
            </button>
          </nav>
        </div>
      </header>

      <main className="wrap main-col">
        {showKeyPanel && (
          <form className="key-drawer" onSubmit={saveOmdbKey}>
            <label htmlFor="omdb-key">OMDb API Key (optional — open search works without a key):</label>
            <div className="key-inputs">
              <input
                id="omdb-key"
                type="text"
                placeholder="Paste OMDb API key..."
                value={omdbKey}
                onChange={(e) => setOmdbKey(e.target.value)}
              />
              <button type="submit" className="btn-green">Save</button>
            </div>
          </form>
        )}

        <section className="mast">
          <div>
            <p className="kicker">OMDB CINEMA ARCHIVE</p>
            <h1>Track films worth watching.</h1>
          </div>

          <form
            className="search-form"
            onSubmit={(e) => {
              e.preventDefault();
              setView('discover');
              runSearch(query);
            }}
          >
            <input
              type="search"
              placeholder="Search Dune, Parasite, Nolan..."
              aria-label="Search films"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" className="btn-green">Search</button>
            {query && (
              <button
                type="button"
                className="btn-muted"
                onClick={() => {
                  setQuery('');
                  runSearch('');
                }}
              >
                Reset
              </button>
            )}
          </form>
        </section>

        <div className="subbar">
          <div className="genre-tabs" role="tablist" aria-label="Genres">
            {genres.map((g) => (
              <button
                key={g}
                type="button"
                className={`g-tab ${genreFilter === g ? 'is-on' : ''}`}
                onClick={() => setGenreFilter(g)}
              >
                {g}
              </button>
            ))}
          </div>
          <span className="count-label">
            {view === 'watchlist' ? 'WATCHLIST' : sourceLabel.toUpperCase()} · {displayedMovies.length}
          </span>
        </div>

        {errorMsg && <p className="warn-line">{errorMsg}</p>}

        {loading ? (
          <div className="empty-panel">Searching film index...</div>
        ) : displayedMovies.length === 0 ? (
          <div className="empty-panel">No matching films found.</div>
        ) : (
          <section className="poster-grid" aria-label="Film posters">
            {displayedMovies.map((movie) => {
              const saved = watchlist.includes(movie.imdbID);
              return (
                <article key={movie.imdbID} className="poster-card">
                  <button type="button" className="poster-frame" onClick={() => openDetails(movie)}>
                    <img
                      src={movie.Poster}
                      alt={movie.Title}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = makeFallbackPoster(movie.Title, movie.Year);
                      }}
                    />
                    {movie.imdbRating && <span className="score-tag">★ {movie.imdbRating}</span>}
                  </button>
                  <div className="poster-meta">
                    <h2 onClick={() => openDetails(movie)}>{movie.Title}</h2>
                    <div className="poster-foot">
                      <span className="mono">{movie.Year}</span>
                      <button
                        type="button"
                        className={`wl-btn ${saved ? 'is-saved' : ''}`}
                        onClick={() => toggleWatchlist(movie.imdbID)}
                      >
                        {saved ? 'In Watchlist' : '+ Watchlist'}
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
        <div className="modal-bg" role="dialog" aria-modal="true" onClick={() => setSelected(null)}>
          <div className="dossier" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="close-btn" onClick={() => setSelected(null)} aria-label="Close">×</button>
            <div className="dossier-grid">
              <img src={selected.Poster} alt={selected.Title} className="dossier-poster" />
              <div className="dossier-body">
                <p className="kicker">{selected.Year} · {selected.Runtime || 'FEATURE'}</p>
                <h2>{selected.Title}</h2>
                {selected.imdbRating && <p className="gold-score">★ {selected.imdbRating} / 10</p>}
                <p className="plot">{selected.Plot || 'Details loaded from OMDb.'}</p>
                <dl className="credits">
                  {selected.Director && <><dt>Director</dt><dd>{selected.Director}</dd></>}
                  {selected.Genre && <><dt>Genre</dt><dd>{selected.Genre}</dd></>}
                  {selected.Actors && <><dt>Cast</dt><dd>{selected.Actors}</dd></>}
                </dl>
                <button type="button" className="btn-green" onClick={() => toggleWatchlist(selected.imdbID)}>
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
