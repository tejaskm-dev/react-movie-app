import { makeFallbackPoster } from '../data/movies.js';

export default function MovieCard({ movie, isSaved, onOpenDetails, onToggleWatchlist }) {
  return (
    <article className="poster-card">
      <button type="button" className="poster-frame" onClick={() => onOpenDetails(movie)}>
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
        <h2 onClick={() => onOpenDetails(movie)}>{movie.Title}</h2>
        <div className="poster-foot">
          <span className="mono">{movie.Year}</span>
          <button
            type="button"
            className={`wl-btn ${isSaved ? 'is-saved' : ''}`}
            onClick={() => onToggleWatchlist(movie.imdbID)}
          >
            {isSaved ? 'In Watchlist' : '+ Watchlist'}
          </button>
        </div>
      </div>
    </article>
  );
}
