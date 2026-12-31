import { useEffect, useMemo, useState } from 'react';
import { CURATED_MOVIES, makeFallbackPoster } from './data/movies.js';
import Navbar from './components/Navbar.jsx';
import SearchBar from './components/SearchBar.jsx';
import GenreFilter from './components/GenreFilter.jsx';
import MovieCard from './components/MovieCard.jsx';
import MovieModal from './components/MovieModal.jsx';

const WATCHLIST_KEY = 'tejaskm-filmshelf-watchlist-v2';
const OMDB_KEY_STORAGE = 'tejaskm-omdb-apikey';
const GENRES = ['All', 'Sci-Fi', 'Action', 'Drama', 'Thriller', 'Animation'];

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
      <Navbar
        view={view}
        setView={setView}
        watchlistCount={watchlist.length}
        omdbConnected={Boolean(omdbKey.trim())}
        onToggleKeyPanel={() => setShowKeyPanel((v) => !v)}
      />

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

        <SearchBar
          query={query}
          setQuery={setQuery}
          onSearch={(term) => {
            setView('discover');
            runSearch(term);
          }}
          onReset={() => {
            setQuery('');
            runSearch('');
          }}
        />

        <GenreFilter
          genres={GENRES}
          activeGenre={genreFilter}
          onSelectGenre={setGenreFilter}
          statusLabel={view === 'watchlist' ? 'WATCHLIST' : sourceLabel.toUpperCase()}
          count={displayedMovies.length}
        />

        {errorMsg && <p className="warn-line">{errorMsg}</p>}

        {loading ? (
          <div className="empty-panel">Searching film index...</div>
        ) : displayedMovies.length === 0 ? (
          <div className="empty-panel">No matching films found.</div>
        ) : (
          <section className="poster-grid" aria-label="Film posters">
            {displayedMovies.map((movie) => (
              <MovieCard
                key={movie.imdbID}
                movie={movie}
                isSaved={watchlist.includes(movie.imdbID)}
                onOpenDetails={openDetails}
                onToggleWatchlist={toggleWatchlist}
              />
            ))}
          </section>
        )}
      </main>

      <MovieModal
        movie={selected}
        isSaved={selected ? watchlist.includes(selected.imdbID) : false}
        onClose={() => setSelected(null)}
        onToggleWatchlist={toggleWatchlist}
      />
    </div>
  );
}
