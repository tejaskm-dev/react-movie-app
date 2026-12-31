# FilmShelf

Movie search and watchlist app built with React 19 and Vite.

Live: https://tejaskm-dev.github.io/react-movie-app/

## Stack & Structure
- React 19 (`react`, `react-dom`) + Vite (`@vitejs/plugin-react`)
- Components in `src/components/`: `Navbar.jsx`, `SearchBar.jsx`, `GenreFilter.jsx`, `MovieCard.jsx`, `MovieModal.jsx`
- Supports live OMDb API search (with an optional API key) plus a local catalog & TVMaze fallback, genre filters, and a `localStorage` watchlist.

## Run locally
```bash
npm install
npm run dev
```
