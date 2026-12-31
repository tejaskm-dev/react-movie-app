export default function GenreFilter({ genres, activeGenre, onSelectGenre, statusLabel, count }) {
  return (
    <div className="subbar">
      <div className="genre-tabs" role="tablist" aria-label="Genres">
        {genres.map((genre) => (
          <button
            key={genre}
            type="button"
            className={`g-tab ${activeGenre === genre ? 'is-on' : ''}`}
            onClick={() => onSelectGenre(genre)}
          >
            {genre}
          </button>
        ))}
      </div>
      <span className="count-label">
        {statusLabel} · {count}
      </span>
    </div>
  );
}
