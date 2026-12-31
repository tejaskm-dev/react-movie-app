export default function MovieModal({ movie, isSaved, onClose, onToggleWatchlist }) {
  if (!movie) return null;

  return (
    <div className="modal-bg" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="dossier" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="close-btn" onClick={onClose} aria-label="Close">×</button>
        <div className="dossier-grid">
          <img src={movie.Poster} alt={movie.Title} className="dossier-poster" />
          <div className="dossier-body">
            <p className="kicker">{movie.Year} · {movie.Runtime || 'FEATURE'}</p>
            <h2>{movie.Title}</h2>
            {movie.imdbRating && <p className="gold-score">★ {movie.imdbRating} / 10</p>}
            <p className="plot">{movie.Plot || 'Details loaded from OMDb.'}</p>
            <dl className="credits">
              {movie.Director && <><dt>Director</dt><dd>{movie.Director}</dd></>}
              {movie.Genre && <><dt>Genre</dt><dd>{movie.Genre}</dd></>}
              {movie.Actors && <><dt>Cast</dt><dd>{movie.Actors}</dd></>}
            </dl>
            <button
              type="button"
              className="btn-green"
              onClick={() => onToggleWatchlist(movie.imdbID)}
            >
              {isSaved ? 'Remove from Watchlist' : '+ Add to Watchlist'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
