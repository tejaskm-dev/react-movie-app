export default function SearchBar({ query, setQuery, onSearch, onReset }) {
  return (
    <section className="mast">
      <div>
        <p className="kicker">REACT + OMDB CINEMA ARCHIVE</p>
        <h1>Track films worth watching.</h1>
      </div>

      <form
        className="search-form"
        onSubmit={(e) => {
          e.preventDefault();
          onSearch(query);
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
          <button type="button" className="btn-muted" onClick={onReset}>
            Reset
          </button>
        )}
      </form>
    </section>
  );
}
