function makePoster(title, year, genre, c1, c2) {
  const safe = title.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 560">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs>
    <rect width="400" height="560" fill="url(#g)"/>
    <circle cx="200" cy="215" r="105" fill="rgba(255,255,255,0.12)"/>
    <polygon points="178,175 178,255 245,215" fill="rgba(255,255,255,0.82)"/>
    <rect x="28" y="370" width="344" height="156" rx="16" fill="rgba(9,13,22,0.72)"/>
    <text x="48" y="408" fill="#93c5fd" font-family="system-ui,sans-serif" font-size="16" font-weight="700">${genre.toUpperCase()} · ${year}</text>
    <text x="48" y="452" fill="#ffffff" font-family="system-ui,sans-serif" font-size="26" font-weight="800">${safe.slice(0, 22)}</text>
    <text x="48" y="492" fill="#cbd5e1" font-family="system-ui,sans-serif" font-size="15">OMDb Catalog Feature</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const CURATED_MOVIES = [
  {
    imdbID: 'tt0816692',
    Title: 'Interstellar',
    Year: '2014',
    Type: 'movie',
    Genre: 'Sci-Fi, Adventure, Drama',
    Runtime: '169 min',
    Director: 'Christopher Nolan',
    Actors: 'Matthew McConaughey, Anne Hathaway, Jessica Chastain',
    imdbRating: '8.7',
    Plot: 'A team of explorers travel through a wormhole in space in an attempt to ensure humanity\'s survival as Earth faces ecological collapse.',
    Poster: makePoster('Interstellar', '2014', 'Sci-Fi', '#0f172a', '#2563eb'),
  },
  {
    imdbID: 'tt1375666',
    Title: 'Inception',
    Year: '2010',
    Type: 'movie',
    Genre: 'Action, Sci-Fi, Thriller',
    Runtime: '148 min',
    Director: 'Christopher Nolan',
    Actors: 'Leonardo DiCaprio, Joseph Gordon-Levitt, Elliot Page',
    imdbRating: '8.8',
    Plot: 'A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.',
    Poster: makePoster('Inception', '2010', 'Thriller', '#1e1b4b', '#7c3aed'),
  },
  {
    imdbID: 'tt15239678',
    Title: 'Dune: Part Two',
    Year: '2024',
    Type: 'movie',
    Genre: 'Action, Adventure, Sci-Fi',
    Runtime: '166 min',
    Director: 'Denis Villeneuve',
    Actors: 'Timothée Chalamet, Zendaya, Rebecca Ferguson',
    imdbRating: '8.5',
    Plot: 'Paul Atreides unites with the Fremen while on a warpath of revenge against the conspirators who destroyed his family on Arrakis.',
    Poster: makePoster('Dune: Part Two', '2024', 'Sci-Fi', '#7c2d12', '#f59e0b'),
  },
  {
    imdbID: 'tt0468569',
    Title: 'The Dark Knight',
    Year: '2008',
    Type: 'movie',
    Genre: 'Action, Crime, Drama',
    Runtime: '152 min',
    Director: 'Christopher Nolan',
    Actors: 'Christian Bale, Heath Ledger, Aaron Eckhart',
    imdbRating: '9.0',
    Plot: 'When the menace known as the Joker wreaks havoc on Gotham, Batman faces one of the greatest psychological and physical tests of his ability to fight injustice.',
    Poster: makePoster('The Dark Knight', '2008', 'Action', '#090d16', '#475569'),
  },
  {
    imdbID: 'tt6751668',
    Title: 'Parasite',
    Year: '2019',
    Type: 'movie',
    Genre: 'Drama, Thriller',
    Runtime: '132 min',
    Director: 'Bong Joon Ho',
    Actors: 'Song Kang-ho, Lee Sun-kyun, Cho Yeo-jeong',
    imdbRating: '8.5',
    Plot: 'Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.',
    Poster: makePoster('Parasite', '2019', 'Thriller', '#064e3b', '#10b981'),
  },
  {
    imdbID: 'tt15398776',
    Title: 'Oppenheimer',
    Year: '2023',
    Type: 'movie',
    Genre: 'Biography, Drama, History',
    Runtime: '180 min',
    Director: 'Christopher Nolan',
    Actors: 'Cillian Murphy, Emily Blunt, Matt Damon',
    imdbRating: '8.3',
    Plot: 'The story of American theoretical physicist J. Robert Oppenheimer and his role in the development of the atomic bomb.',
    Poster: makePoster('Oppenheimer', '2023', 'Biography', '#7f1d1d', '#ea580c'),
  },
  {
    imdbID: 'tt4633694',
    Title: 'Spider-Man: Into the Spider-Verse',
    Year: '2018',
    Type: 'movie',
    Genre: 'Animation, Action, Adventure',
    Runtime: '117 min',
    Director: 'Bob Persichetti, Peter Ramsey',
    Actors: 'Shameik Moore, Jake Johnson, Hailee Steinfeld',
    imdbRating: '8.4',
    Plot: 'Teen Miles Morales becomes the Spider-Man of his universe and must join with five spider-powered individuals from other dimensions.',
    Poster: makePoster('Spider-Verse', '2018', 'Animation', '#831843', '#2563eb'),
  },
  {
    imdbID: 'tt0133093',
    Title: 'The Matrix',
    Year: '1999',
    Type: 'movie',
    Genre: 'Action, Sci-Fi',
    Runtime: '136 min',
    Director: 'Lana Wachowski, Lilly Wachowski',
    Actors: 'Keanu Reeves, Laurence Fishburne, Carrie-Anne Moss',
    imdbRating: '8.7',
    Plot: 'A computer hacker learns from mysterious rebels about the true nature of his reality and his role in the war against its controllers.',
    Poster: makePoster('The Matrix', '1999', 'Sci-Fi', '#022c22', '#16a34a'),
  },
  {
    imdbID: 'tt2582802',
    Title: 'Whiplash',
    Year: '2014',
    Type: 'movie',
    Genre: 'Drama, Music',
    Runtime: '106 min',
    Director: 'Damien Chazelle',
    Actors: 'Miles Teller, J.K. Simmons, Melissa Benoist',
    imdbRating: '8.5',
    Plot: 'A promising young drummer enrolls at a cut-throat music conservatory where his dreams of greatness are mentored by an abusive instructor.',
    Poster: makePoster('Whiplash', '2014', 'Drama', '#451a03', '#d97706'),
  },
  {
    imdbID: 'tt1160419',
    Title: 'Dune',
    Year: '2021',
    Type: 'movie',
    Genre: 'Action, Adventure, Sci-Fi',
    Runtime: '155 min',
    Director: 'Denis Villeneuve',
    Actors: 'Timothée Chalamet, Rebecca Ferguson, Oscar Isaac',
    imdbRating: '8.0',
    Plot: 'A noble family becomes embroiled in a war for control over the galaxy\'s most valuable asset while its heir becomes troubled by visions of a dark future.',
    Poster: makePoster('Dune', '2021', 'Adventure', '#78350f', '#f97316'),
  },
];

export function makeFallbackPoster(title, year) {
  return makePoster(title, year || 'Movie', 'OMDb', '#1e293b', '#3b82f6');
}
