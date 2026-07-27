import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { get } from '../services/api';

const CURRENT_YEAR = new Date().getFullYear();

export default function BrowseGames() {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [yearStart, setYearStart] = useState(1990);
  const [yearEnd, setYearEnd] = useState(CURRENT_YEAR);
  const [minRating, setMinRating] = useState(0);
  const [sort, setSort] = useState('rating_desc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (yearStart) params.set('year_start', yearStart);
    if (yearEnd) params.set('year_end', yearEnd);
    if (minRating > 0) params.set('min_rating', minRating);
    params.set('sort', sort);
    params.set('page', page);

    get(`/games?${params}`)
      .then((res) => {
        setGames(res.data.games);
        setTotalPages(res.data.totalPages || 1);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [yearStart, yearEnd, minRating, sort, page]);

  function onFilterChange(setter) {
    return (e) => {
      setter(e.target.value);
      setPage(1);
    };
  }

  const years = Array.from({ length: CURRENT_YEAR - 1989 }, (_, i) => 1990 + i);

  return (
    <div className="browse-page">
      <h1>Browse Games</h1>

      <div className="browse-filters card">
        <div className="filter-group">
          <label htmlFor="yearStart">Year From</label>
          <select id="yearStart" value={yearStart} onChange={onFilterChange(setYearStart)}>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <label htmlFor="yearEnd">Year To</label>
          <select id="yearEnd" value={yearEnd} onChange={onFilterChange(setYearEnd)}>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <label htmlFor="minRating">Min Rating</label>
          <select id="minRating" value={minRating} onChange={onFilterChange(setMinRating)}>
            <option value={0}>Any</option>
            <option value={1}>1+</option>
            <option value={2}>2+</option>
            <option value={3}>3+</option>
            <option value={4}>4+</option>
            <option value={4.5}>4.5+</option>
          </select>
        </div>
        <div className="filter-group">
          <label htmlFor="sort">Sort By</label>
          <select id="sort" value={sort} onChange={onFilterChange(setSort)}>
            <optgroup label="Rating">
              <option value="rating_desc">Rating (High to Low)</option>
              <option value="rating_asc">Rating (Low to High)</option>
            </optgroup>
            <optgroup label="Date">
              <option value="date_desc">Date (Newest)</option>
              <option value="date_asc">Date (Oldest)</option>
            </optgroup>
            <optgroup label="Alphabetical">
              <option value="alpha_asc">A-Z</option>
              <option value="alpha_desc">Z-A</option>
            </optgroup>
          </select>
        </div>
      </div>

      {loading ? (
        <p className="browse-loading">Loading games…</p>
      ) : games.length === 0 ? (
        <p className="browse-loading">No games found. Try adjusting your filters.</p>
      ) : (
        <>
          <div className="browse-grid">
            {games.map((game) => (
              <Link to={`/games/${game.slug}`} key={game.id} className="featured-card card" style={{ textDecoration: 'none' }}>
                {game.image ? (
                  <img src={game.image} alt={game.title} className="card-img" />
                ) : (
                  <div className="card-img-placeholder">
                    {game.title.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 3)}
                  </div>
                )}
                <h3>{game.title}</h3>
                <div className="meta">
                  {game.year ?? 'TBA'}
                  {game.rating ? `  ·  ★ ${game.rating.toFixed(1)}` : ''}
                </div>
                <p>{game.desc}</p>
              </Link>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="browse-pages">
              <button className="btn btn-ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
              <span className="page-info">Page {page} of {totalPages}</span>
              <button className="btn btn-ghost" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
