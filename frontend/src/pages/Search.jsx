import { useState, useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { searchContent, clearSearch } from "../features/movies/moviesSlice";
import { addFavorite, removeFavorite } from "../features/favorites/favoritesSlice";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600&display=swap');

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes shimmer {
    0%   { background-position: -800px 0; }
    100% { background-position: 800px 0; }
  }
  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .search-page { 
    padding: 32px; 
    min-height: 100vh;
    animation: fadeUp 0.4s ease;
  }

  .search-header { margin-bottom: 28px; }

  .search-title {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 32px; letter-spacing: 2px;
    margin-bottom: 16px;
  }

  .search-input-box {
    display: flex; align-items: center; gap: 12px;
    padding: 14px 20px;
    border-radius: 14px;
    border: 1.5px solid rgba(255,255,255,0.1);
    max-width: 600px;
    transition: border-color 0.2s, box-shadow 0.2s;
  }
  .search-input-box:focus-within {
    border-color: #e50914;
    box-shadow: 0 0 0 3px rgba(229,9,20,0.12);
  }
  .search-input-box input {
    flex: 1; background: transparent;
    border: none; outline: none;
    font-family: 'DM Sans', sans-serif;
    font-size: 15px;
  }
  .clear-btn {
    background: none; border: none;
    cursor: pointer; font-size: 18px;
    color: #555; transition: color 0.2s;
    padding: 2px;
  }
  .clear-btn:hover { color: #e50914; }

  .filter-tabs {
    display: flex; gap: 8px;
    margin-top: 16px; flex-wrap: wrap;
  }
  .filter-tab {
    padding: 7px 16px;
    border-radius: 20px;
    border: 1px solid rgba(255,255,255,0.1);
    background: transparent;
    font-family: 'DM Sans', sans-serif;
    font-size: 13px; font-weight: 500;
    cursor: pointer; transition: all 0.2s;
  }
  .filter-tab.active {
    background: #e50914;
    border-color: #e50914;
    color: #fff;
  }

  .results-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 20px;
    animation: fadeUp 0.4s ease;
  }

  .result-card {
    border-radius: 12px; overflow: hidden;
    cursor: pointer; position: relative;
    transition: transform 0.25s, box-shadow 0.25s;
  }
  .result-card:hover {
    transform: translateY(-6px) scale(1.02);
    box-shadow: 0 16px 40px rgba(0,0,0,0.5);
  }
  .result-card:hover .result-overlay { opacity: 1; }
  .result-img {
    width: 100%; aspect-ratio: 2/3;
    object-fit: cover; display: block;
  }
  .result-overlay {
    position: absolute; inset: 0;
    background: linear-gradient(to top, rgba(0,0,0,0.92) 0%, transparent 50%);
    opacity: 0; transition: opacity 0.25s;
    display: flex; flex-direction: column;
    justify-content: flex-end; padding: 12px;
  }
  .result-fav {
    position: absolute; top: 8px; right: 8px;
    width: 30px; height: 30px; border-radius: 50%;
    background: rgba(0,0,0,0.6); border: none;
    font-size: 14px; cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    backdrop-filter: blur(4px);
    transition: transform 0.2s;
  }
  .result-fav:hover { transform: scale(1.15); }
  .result-rating {
    position: absolute; top: 8px; left: 8px;
    background: rgba(0,0,0,0.7);
    color: #ffd700; font-size: 11px;
    padding: 3px 7px; border-radius: 6px;
    font-weight: 600;
  }
  .result-info { padding: 10px 8px; }
  .result-title {
    font-size: 13px; font-weight: 600;
    white-space: nowrap; overflow: hidden;
    text-overflow: ellipsis;
  }
  .result-meta {
    display: flex; align-items: center;
    gap: 6px; margin-top: 4px;
  }
  .result-type {
    font-size: 10px; padding: 2px 6px;
    border-radius: 4px; font-weight: 600;
  }
  .result-year { font-size: 11px; color: #666; }

  /* SKELETON */
  .skeleton-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 20px;
  }
  .skeleton-item {
    border-radius: 12px;
    aspect-ratio: 2/3;
    background: linear-gradient(90deg, #1a1a1a 25%, #222 50%, #1a1a1a 75%);
    background-size: 800px 100%;
    animation: shimmer 1.5s infinite;
  }

  /* EMPTY STATE */
  .empty-state {
    text-align: center;
    padding: 80px 20px;
    animation: fadeUp 0.4s ease;
  }
  .empty-icon { font-size: 64px; margin-bottom: 16px; }
  .empty-title {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 28px; letter-spacing: 2px;
    margin-bottom: 8px;
  }
  .empty-sub { font-size: 14px; color: #555; }

  /* Spinner */
  .search-spinner {
    width: 20px; height: 20px;
    border: 2px solid rgba(229,9,20,0.3);
    border-top-color: #e50914;
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
    flex-shrink: 0;
  }

  /* RESPONSIVE */
  @media (max-width: 768px) {
    .search-page { padding: 20px 16px; }
    .results-grid { grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 14px; }
    .skeleton-grid { grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 14px; }
  }
  @media (max-width: 480px) {
    .search-page { padding: 16px 12px; }
    .results-grid { grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: 12px; }
    .skeleton-grid { grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: 12px; }
    .search-title { font-size: 26px; }
  }
`;

if (!document.head.querySelector("[data-search-css]")) {
  const tag = document.createElement("style");
  tag.setAttribute("data-search-css", "true");
  tag.textContent = css;
  document.head.appendChild(tag);
}

const POSTER   = "https://image.tmdb.org/t/p/w300";
const FALLBACK = "https://via.placeholder.com/150x220?text=No+Image";
const FILTERS  = ["All", "Movie", "TV Show", "Person"];

export default function Search({ dark }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const { searchResults, loading } = useSelector((s) => s.movies);
  const { items: favs } = useSelector((s) => s.favorites);

  const [query,  setQuery]  = useState("");
  const [filter, setFilter] = useState("All");
  const [timer,  setTimer]  = useState(null);

  const txt = dark ? "#fff"  : "#0f0f0f";
  const sub = dark ? "#777"  : "#888";
  const bg  = dark ? "#1a1a1a" : "#f5f5f5";
  const inputBg = dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)";

  // Debounced search
  const handleSearch = (val) => {
    setQuery(val);
    if (timer) clearTimeout(timer);
    if (!val.trim()) { dispatch(clearSearch()); return; }
    const t = setTimeout(() => {
      dispatch(searchContent(val.trim()));
    }, 500);
    setTimer(t);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      dispatch(clearSearch());
      if (timer) clearTimeout(timer);
    };
  }, []);

  const isFav = (id) => favs.some((f) => f.movieId === String(id));

  const handleFav = (e, item) => {
    e.stopPropagation();
    if (!user) return navigate("/login");
    const id   = String(item.id);
    const type = item.media_type || "movie";
    if (isFav(item.id)) {
      dispatch(removeFavorite(id));
    } else {
      dispatch(addFavorite({
        movieId: id,
        title:   item.title || item.name,
        poster:  item.poster_path ? `${POSTER}${item.poster_path}` : FALLBACK,
        type,
      }));
    }
  };

  const goDetail = (item) => {
    if (item.media_type === "person") return;
    navigate(`/${item.media_type || "movie"}/${item.id}`);
  };

  // Filter results
  const filtered = searchResults.filter((item) => {
    if (filter === "All")     return true;
    if (filter === "Movie")   return item.media_type === "movie";
    if (filter === "TV Show") return item.media_type === "tv";
    if (filter === "Person")  return item.media_type === "person";
    return true;
  });

  const ResultCard = ({ item }) => {
    const title  = item.title || item.name || "Unknown";
    const year   = (item.release_date || item.first_air_date || "").slice(0, 4);
    const poster = item.poster_path || item.profile_path
      ? `${POSTER}${item.poster_path || item.profile_path}`
      : FALLBACK;
    const fav    = isFav(item.id);
    const type   = item.media_type;

    return (
      <div className="result-card" onClick={() => goDetail(item)}>
        <img src={poster} alt={title} className="result-img"
          onError={(e) => { e.target.src = FALLBACK; }}
        />

        {/* Rating */}
        {item.vote_average > 0 && (
          <div className="result-rating">⭐ {item.vote_average.toFixed(1)}</div>
        )}

        {/* Fav — not for persons */}
        {type !== "person" && (
          <button className="result-fav" onClick={(e) => handleFav(e, item)}>
            {fav ? "❤️" : "🤍"}
          </button>
        )}

        {/* Hover overlay */}
        <div className="result-overlay">
          <div style={{ fontSize: "11px", color: "#fff", fontWeight: 600,
            whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {title}
          </div>
          {type !== "person" && (
            <div style={{ fontSize: "10px", color: "#aaa", marginTop: "2px" }}>
              {type === "tv" ? "📺 TV Show" : "🎬 Movie"}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="result-info" style={{ background: dark ? "#141418" : "#f5f5f5" }}>
          <div className="result-title" style={{ color: txt }}>{title}</div>
          <div className="result-meta">
            <span className="result-type" style={{
              background: type === "movie"  ? "rgba(229,9,20,0.15)"  :
                          type === "tv"     ? "rgba(59,130,246,0.15)" :
                                             "rgba(16,185,129,0.15)",
              color:      type === "movie"  ? "#e50914"  :
                          type === "tv"     ? "#3b82f6"  :
                                             "#10b981",
            }}>
              {type === "movie" ? "🎬" : type === "tv" ? "📺" : "👤"}
              {" "}{type === "movie" ? "Movie" : type === "tv" ? "TV" : "Person"}
            </span>
            {year && <span className="result-year">{year}</span>}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="search-page" style={{ background: dark ? "#0b0b0f" : "#f0f0f5" }}>

      {/* Header */}
      <div className="search-header">
        <h1 className="search-title" style={{ color: txt }}>🔍 Search</h1>

        {/* Input */}
        <div className="search-input-box" style={{ background: inputBg,
          borderColor: dark ? "rgba(255,255,255,0.1)" : "#e0e0e0" }}>
          {loading
            ? <div className="search-spinner" />
            : <span style={{ color: "#555", fontSize: "18px" }}>🔍</span>
          }
          <input
            type="text"
            placeholder="Search movies, TV shows, people..."
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            autoFocus
            style={{ color: txt }}
          />
          {query && (
            <button className="clear-btn"
              onClick={() => { setQuery(""); dispatch(clearSearch()); }}
            >✕</button>
          )}
        </div>

        {/* Filter tabs */}
        <div className="filter-tabs">
          {FILTERS.map((f) => (
            <button key={f} className={`filter-tab ${filter === f ? "active" : ""}`}
              onClick={() => setFilter(f)}
              style={{
                color: filter === f ? "#fff" : dark ? "#777" : "#555",
                borderColor: filter === f ? "#e50914" : dark ? "rgba(255,255,255,0.1)" : "#ddd",
              }}
            >
              {f === "All" ? "🌐 All" : f === "Movie" ? "🎬 Movies" : f === "TV Show" ? "📺 TV Shows" : "👤 People"}
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      {query && !loading && filtered.length > 0 && (
        <p style={{ color: sub, fontSize: "13px", marginBottom: "20px" }}>
          Found <span style={{ color: "#e50914", fontWeight: 600 }}>{filtered.length}</span> results for "
          <span style={{ color: txt }}>{query}</span>"
        </p>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="skeleton-grid">
          {[...Array(12)].map((_, i) => <div key={i} className="skeleton-item" />)}
        </div>
      )}

      {/* Results */}
      {!loading && filtered.length > 0 && (
        <div className="results-grid">
          {filtered.map((item) => <ResultCard key={item.id} item={item} />)}
        </div>
      )}

      {/* Empty — no query */}
      {!loading && !query && (
        <div className="empty-state">
          <div className="empty-icon">🎬</div>
          <h2 className="empty-title" style={{ color: txt }}>Find Your Next Watch</h2>
          <p className="empty-sub">Search for movies, TV shows, or your favorite actors</p>
        </div>
      )}

      {/* Empty — no results */}
      {!loading && query && filtered.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">😕</div>
          <h2 className="empty-title" style={{ color: txt }}>No Results Found</h2>
          <p className="empty-sub">Try searching with different keywords</p>
        </div>
      )}

    </div>
  );
}