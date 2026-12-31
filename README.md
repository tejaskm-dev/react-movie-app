# FilmShelf — React.js Movie Listing Application (`#cl-react-movieapp`)

A modular **React 19 + Vite** movie discovery and watchlist web app built for the GTech µLearn Web Development **Building a Movie Listing Application** task.

- **Live Demo:** https://tejaskm-dev.github.io/react-movie-app/
- **Repository:** https://github.com/tejaskm-dev/react-movie-app
- **Tech Stack:** React 19 (`react`, `react-dom`), Vite 6 (`@vitejs/plugin-react`), OMDb API + TVMaze open fallback, `localStorage` persistence.

## React Component Architecture

```text
src/
├── main.jsx                   # React 19 createRoot entry
├── App.jsx                    # State management (search, OMDb API, genre filter, watchlist)
├── index.css                  # Editorial dark cinema theme
├── data/
│   └── movies.js              # Curated theatrical index & fallback poster helper
└── components/
    ├── Navbar.jsx             # Top navigation bar, Watchlist counter & OMDb key toggle
    ├── SearchBar.jsx          # Controlled search form & reset controls
    ├── GenreFilter.jsx        # Genre tab filters & result count status bar
    ├── MovieCard.jsx          # Poster card with rating badge & Watchlist button
    └── MovieModal.jsx         # Film detail modal with cast, credits & OMDb plot fetch
```

## Run Locally

```bash
npm install
npm run dev
```

Built by **Tejas KM** (ASIET, Ernakulam, Kerala).
