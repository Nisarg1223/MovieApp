import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { addFavorite, removeFavorite } from "../features/favorites/favoritesSlice";
import axios from "axios";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600&display=swap');

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(20px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes shimmer {
    0%   { background-position: -800px 0; }
    100% { background-position: 800px 0; }
  }
  @keyframes heroFade {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
  @keyframes spin {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }
  @keyframes cardFadeIn {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .home-root { min-height: 100vh; animation: fadeUp 0.4s ease; }

  /* ── HERO ── */
  .hero {
    position: relative; height: 520px;
    overflow: hidden; border-radius: 0 0 24px 24px;
  }
  .hero-img {
    width: 100%; height: 100%;
    object-fit: cover; object-position: center top;
    animation: heroFade 0.6s ease;
  }
  .hero-overlay {
    position: absolute; inset: 0;
    background: linear-gradient(to right, rgba(11,11,15,0.95) 0%, rgba(11,11,15,0.7) 40%, rgba(11,11,15,0.1) 100%);
  }
  .hero-overlay-bottom {
    position: absolute; bottom: 0; left: 0; right: 0; height: 120px;
    background: linear-gradient(to top, #0b0b0f, transparent);
  }
  .hero-content {
    position: absolute; bottom: 60px; left: 40px;
    max-width: 480px; animation: fadeUp 0.6s ease;
  }
  .hero-badge {
    display: inline-flex; align-items: center; gap: 8px;
    background: rgba(229,9,20,0.2); border: 1px solid rgba(229,9,20,0.4);
    color: #e50914; padding: 5px 12px; border-radius: 20px;
    font-size: 12px; font-weight: 600; letter-spacing: 0.5px; margin-bottom: 14px;
  }
  .hero-title {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 58px; line-height: 1; color: #fff;
    letter-spacing: 2px; margin-bottom: 12px;
    text-shadow: 0 4px 24px rgba(0,0,0,0.5);
  }
  .hero-overview {
    font-size: 14px; color: rgba(255,255,255,0.7);
    line-height: 1.7; margin-bottom: 24px;
    display: -webkit-box; -webkit-line-clamp: 3;
    -webkit-box-orient: vertical; overflow: hidden;
  }
  .hero-btns { display: flex; gap: 12px; flex-wrap: wrap; }
  .hero-btn-primary {
    display: flex; align-items: center; gap: 8px;
    padding: 13px 24px; background: #e50914; color: #fff;
    border: none; border-radius: 10px; font-size: 14px; font-weight: 600;
    font-family: 'DM Sans', sans-serif; cursor: pointer;
    transition: transform 0.2s, box-shadow 0.2s;
  }
  .hero-btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(229,9,20,0.4); }
  .hero-btn-secondary {
    display: flex; align-items: center; gap: 8px;
    padding: 13px 24px; background: rgba(255,255,255,0.1);
    border: 1px solid rgba(255,255,255,0.2); color: #fff;
    border-radius: 10px; font-size: 14px; font-weight: 600;
    font-family: 'DM Sans', sans-serif; cursor: pointer;
    transition: background 0.2s; backdrop-filter: blur(8px);
  }
  .hero-btn-secondary:hover { background: rgba(255,255,255,0.18); }
  .hero-meta { display: flex; align-items: center; gap: 16px; margin-bottom: 20px; flex-wrap: wrap; }
  .hero-meta-item { display: flex; align-items: center; gap: 5px; font-size: 13px; color: rgba(255,255,255,0.6); }
  .hero-dots { position: absolute; bottom: 20px; right: 40px; display: flex; gap: 8px; }
  .hero-dot { width: 8px; height: 8px; border-radius: 50%; border: none; cursor: pointer; transition: all 0.2s; padding: 0; }

  /* ── GENRE TABS ── */
  .genre-tabs { display: flex; gap: 8px; padding: 24px 32px 0; overflow-x: auto; scrollbar-width: none; }
  .genre-tabs::-webkit-scrollbar { display: none; }
  .genre-tab {
    padding: 8px 18px; border-radius: 20px;
    border: 1px solid rgba(255,255,255,0.1); background: transparent;
    font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 500;
    cursor: pointer; white-space: nowrap; transition: all 0.2s;
  }
  .genre-tab.active { background: #e50914; border-color: #e50914; color: #fff; }

  /* ── SECTION ── */
  .section { padding: 32px 32px 0; }
  .section-header {
    display: flex; align-items: center;
    justify-content: space-between; margin-bottom: 20px;
  }
  .section-title { font-family: 'Bebas Neue', sans-serif; font-size: 26px; letter-spacing: 1.5px; }
  .section-count {
    font-size: 12px; padding: 4px 12px;
    border-radius: 20px; font-weight: 600;
    background: rgba(229,9,20,0.1);
    border: 1px solid rgba(229,9,20,0.2);
    color: #e50914;
  }

  /* ── VERTICAL GRID ── */
  .movies-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 18px;
  }
  .movie-card {
    border-radius: 12px; overflow: hidden; cursor: pointer;
    transition: transform 0.25s, box-shadow 0.25s;
    position: relative;
    animation: cardFadeIn 0.4s ease;
  }
  .movie-card:hover {
    transform: translateY(-6px) scale(1.02);
    box-shadow: 0 16px 40px rgba(0,0,0,0.5);
    z-index: 2;
  }
  .movie-card:hover .card-overlay { opacity: 1; }
  .card-img { width: 100%; aspect-ratio: 2/3; object-fit: cover; display: block; }
  .card-overlay {
    position: absolute; inset: 0;
    background: linear-gradient(to top, rgba(0,0,0,0.9) 0%, transparent 50%);
    opacity: 0; transition: opacity 0.25s;
    display: flex; flex-direction: column; justify-content: flex-end; padding: 12px;
  }
  .card-play {
    width: 36px; height: 36px; border-radius: 50%; background: #e50914;
    border: none; color: #fff; font-size: 14px; cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    margin-bottom: 8px; transition: transform 0.2s;
  }
  .card-play:hover { transform: scale(1.1); }
  .card-fav {
    position: absolute; top: 8px; right: 8px;
    width: 30px; height: 30px; border-radius: 50%;
    background: rgba(0,0,0,0.6); border: none; font-size: 14px; cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    transition: transform 0.2s; backdrop-filter: blur(4px);
  }
  .card-fav:hover { transform: scale(1.15); }
  .card-rating {
    position: absolute; top: 8px; left: 8px;
    background: rgba(0,0,0,0.7); color: #ffd700; font-size: 11px;
    padding: 3px 7px; border-radius: 6px; font-weight: 600; backdrop-filter: blur(4px);
  }
  .card-info { padding: 10px 8px; }
  .card-title { font-size: 12px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .card-year { font-size: 11px; color: #666; margin-top: 3px; }

  /* ── SKELETON ── */
  .skeleton-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 18px;
    margin-bottom: 32px;
  }
  .skeleton-card {
    aspect-ratio: 2/3; border-radius: 12px;
    background: linear-gradient(90deg, #1a1a1a 25%, #222 50%, #1a1a1a 75%);
    background-size: 800px 100%; animation: shimmer 1.5s infinite;
  }

  /* ── SEE MORE BUTTON ── */
  .see-more-wrap {
    display: flex; justify-content: center;
    padding: 28px 0 8px;
  }
  .see-more-btn {
    display: flex; align-items: center; gap: 10px;
    padding: 13px 40px;
    background: transparent;
    border: 2px solid #e50914;
    color: #e50914;
    border-radius: 12px;
    font-size: 14px; font-weight: 700;
    font-family: 'DM Sans', sans-serif;
    cursor: pointer;
    transition: all 0.25s;
    letter-spacing: 0.5px;
  }
  .see-more-btn:hover {
    background: #e50914;
    color: #fff;
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(229,9,20,0.3);
  }
  .see-more-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
  .spinner {
    width: 16px; height: 16px;
    border: 2px solid rgba(229,9,20,0.3);
    border-top-color: #e50914;
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
  }
  .all-done {
    display: flex; align-items: center; gap: 8px;
    font-size: 13px; color: #555;
    padding: 20px 0 8px;
    font-family: 'DM Sans', sans-serif;
  }

  /* ── DIVIDER ── */
  .section-divider {
    height: 1px;
    margin: 40px 32px 0;
    background: linear-gradient(to right, transparent, rgba(229,9,20,0.3), transparent);
  }

  /* ── RESPONSIVE ── */
  @media (max-width: 768px) {
    .hero { height: 420px; }
    .hero-content { left: 20px; bottom: 40px; max-width: 90%; }
    .hero-title { font-size: 38px; }
    .hero-overview { display: none; }
    .section { padding: 24px 16px 0; }
    .genre-tabs { padding: 20px 16px 0; }
    .hero-dots { right: 20px; }
    .movies-grid { grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 12px; }
    .skeleton-grid { grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 12px; }
    .section-divider { margin: 32px 16px 0; }
  }
  @media (max-width: 480px) {
    .hero { height: 360px; }
    .hero-title { font-size: 30px; }
    .hero-btn-primary, .hero-btn-secondary { padding: 10px 16px; font-size: 13px; }
    .movies-grid { grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: 10px; }
    .skeleton-grid { grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: 10px; }
    .section-title { font-size: 22px; }
    .see-more-btn { padding: 12px 32px; font-size: 13px; }
  }
`;

if (!document.head.querySelector("[data-home-css]")) {
  const tag = document.createElement("style");
  tag.setAttribute("data-home-css", "true");
  tag.textContent = css;
  document.head.appendChild(tag);
}

const BACKDROP = "https://image.tmdb.org/t/p/w1280";
const POSTER   = "https://image.tmdb.org/t/p/w300";
const FALLBACK = "https://via.placeholder.com/150x220?text=No+Image";
const TMDB_KEY = "2c5dfd1ea85a513429c0d74929ff9f38";
const GENRES   = ["All","Action","Comedy","Drama","Horror","Sci-Fi","Romance","Thriller"];

export default function Home({ dark }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const { items: favs } = useSelector((s) => s.favorites);

  const [heroIdx,     setHeroIdx]     = useState(0);
  const [activeGenre, setActiveGenre] = useState("All");

  const [trending, setTrending] = useState([]);
  const [popular,  setPopular]  = useState([]);
  const [topTV,    setTopTV]    = useState([]);

  const [trendingPage, setTrendingPage] = useState(1);
  const [popularPage,  setPopularPage]  = useState(1);
  const [topTVPage,    setTopTVPage]    = useState(1);

  const [trendingLoading, setTrendingLoading] = useState(false);
  const [popularLoading,  setPopularLoading]  = useState(false);
  const [topTVLoading,    setTopTVLoading]    = useState(false);

  const [trendingHasMore, setTrendingHasMore] = useState(true);
  const [popularHasMore,  setPopularHasMore]  = useState(true);
  const [topTVHasMore,    setTopTVHasMore]    = useState(true);

  const txt = dark ? "#fff" : "#0f0f0f";
  const sub = dark ? "#777" : "#888";

  const fetchRow = async (endpoint, mediaType, page, setItems, setLoading, setHasMore) => {
    setLoading(true);
    try {
      const res = await axios.get(
        `https://api.themoviedb.org/3/${endpoint}?api_key=${TMDB_KEY}&page=${page}`
      );
      const results = (res.data.results || []).map((m) =>
        mediaType ? { ...m, media_type: mediaType } : m
      );
      setItems((prev) => {
        const ids = new Set(prev.map((x) => x.id));
        return [...prev, ...results.filter((x) => !ids.has(x.id))];
      });
      if (page >= res.data.total_pages || page >= 10) setHasMore(false);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  // Initial fetch
  useEffect(() => {
    fetchRow("trending/all/week", null,    1, setTrending, setTrendingLoading, setTrendingHasMore);
    fetchRow("movie/popular",     "movie", 1, setPopular,  setPopularLoading,  setPopularHasMore);
    fetchRow("tv/top_rated",      "tv",    1, setTopTV,    setTopTVLoading,    setTopTVHasMore);
  }, []);

  const loadMore = (endpoint, mediaType, page, setPage, setItems, setLoading, setHasMore) => {
    const next = page + 1;
    setPage(next);
    fetchRow(endpoint, mediaType, next, setItems, setLoading, setHasMore);
  };

  // Hero auto-rotate
  useEffect(() => {
    if (!trending.length) return;
    const t = setInterval(() => {
      setHeroIdx((i) => (i + 1) % Math.min(5, trending.length));
    }, 5000);
    return () => clearInterval(t);
  }, [trending.length]);

  const hero = trending[heroIdx] || null;
  const isFav = (id) => favs.some((f) => f.movieId === String(id));

  const handleFav = (e, movie) => {
    e.stopPropagation();
    if (!user) return navigate("/login");
    const id   = String(movie.id);
    const type = movie.media_type || "movie";
    if (isFav(movie.id)) {
      dispatch(removeFavorite(id));
    } else {
      dispatch(addFavorite({
        movieId: id, title: movie.title || movie.name,
        poster: movie.poster_path ? `${POSTER}${movie.poster_path}` : FALLBACK, type,
      }));
    }
  };

  const goDetail = (movie) => navigate(`/${movie.media_type || "movie"}/${movie.id}`);

  // ── Sub Components ──
  const MovieCard = ({ movie }) => {
    const type  = movie.media_type || "movie";
    const title = movie.title || movie.name || "Untitled";
    const year  = (movie.release_date || movie.first_air_date || "").slice(0, 4);
    const fav   = isFav(movie.id);
    return (
      <div className="movie-card" onClick={() => goDetail(movie)}>
        <img
          src={movie.poster_path ? `${POSTER}${movie.poster_path}` : FALLBACK}
          alt={title} className="card-img"
          onError={(e) => { e.target.src = FALLBACK; }}
        />
        {movie.vote_average > 0 && (
          <div className="card-rating">⭐ {movie.vote_average.toFixed(1)}</div>
        )}
        <button className="card-fav" onClick={(e) => handleFav(e, movie)}>
          {fav ? "❤️" : "🤍"}
        </button>
        <div className="card-overlay">
          <button className="card-play"
            onClick={(e) => { e.stopPropagation(); goDetail(movie); }}>▶</button>
          <div style={{ fontSize:"11px", color:"#fff", fontWeight:600,
            whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{title}</div>
          <div style={{ fontSize:"10px", color:"#aaa", marginTop:"2px" }}>
            {type === "tv" ? "📺 TV" : "🎬 Movie"}
          </div>
        </div>
        <div className="card-info" style={{ background: dark ? "#141418" : "#f5f5f5" }}>
          <div className="card-title" style={{ color: txt }}>{title}</div>
          <div className="card-year" style={{ color: sub }}>{year || "—"}</div>
        </div>
      </div>
    );
  };

  const SkeletonGrid = () => (
    <div className="skeleton-grid">
      {[...Array(10)].map((_, i) => <div key={i} className="skeleton-card" />)}
    </div>
  );

  const SeeMoreBtn = ({ loading, hasMore, onClick }) => {
    if (!hasMore) return (
      <div className="see-more-wrap">
        <div className="all-done">✅ You've seen everything!</div>
      </div>
    );
    return (
      <div className="see-more-wrap">
        <button className="see-more-btn" onClick={onClick} disabled={loading}>
          {loading
            ? <><div className="spinner" /> Loading...</>
            : <>↓ See More</>
          }
        </button>
      </div>
    );
  };

  return (
    <div className="home-root"
      style={{ background: dark ? "#0b0b0f" : "#f0f0f5", paddingBottom: "60px" }}>

      {/* ══ HERO ══ */}
      {hero && (
        <div className="hero">
          <img
            src={hero.backdrop_path ? `${BACKDROP}${hero.backdrop_path}` : FALLBACK}
            alt={hero.title || hero.name} className="hero-img"
          />
          <div className="hero-overlay" />
          <div className="hero-overlay-bottom"
            style={{ background: `linear-gradient(to top, ${dark ? "#0b0b0f" : "#f0f0f5"}, transparent)` }}
          />
          <div className="hero-content">
            <div className="hero-badge">🔥 Trending #{heroIdx + 1}</div>
            <h1 className="hero-title">{hero.title || hero.name}</h1>
            <div className="hero-meta">
              {hero.vote_average > 0 && (
                <span className="hero-meta-item">⭐ {hero.vote_average.toFixed(1)}</span>
              )}
              <span className="hero-meta-item">
                📅 {(hero.release_date || hero.first_air_date || "").slice(0,4) || "N/A"}
              </span>
              <span className="hero-meta-item">
                {hero.media_type === "tv" ? "📺 TV Show" : "🎬 Movie"}
              </span>
            </div>
            <p className="hero-overview">{hero.overview || "No description available."}</p>
            <div className="hero-btns">
              <button className="hero-btn-primary" onClick={() => goDetail(hero)}>▶ Watch Now</button>
              <button className="hero-btn-secondary" onClick={(e) => handleFav(e, hero)}>
                {isFav(hero.id) ? "❤️ Saved" : "🤍 Add to List"}
              </button>
            </div>
          </div>
          <div className="hero-dots">
            {[...Array(Math.min(5, trending.length))].map((_, i) => (
              <button key={i} className="hero-dot" onClick={() => setHeroIdx(i)}
                style={{
                  background: i === heroIdx ? "#e50914" : "rgba(255,255,255,0.3)",
                  width: i === heroIdx ? "20px" : "8px",
                  borderRadius: i === heroIdx ? "4px" : "50%",
                }} />
            ))}
          </div>
        </div>
      )}

      {/* ══ GENRE TABS ══ */}
      <div className="genre-tabs">
        {GENRES.map((g) => (
          <button key={g}
            className={`genre-tab ${activeGenre === g ? "active" : ""}`}
            onClick={() => setActiveGenre(g)}
            style={{
              color: activeGenre === g ? "#fff" : dark ? "#777" : "#555",
              borderColor: activeGenre === g ? "#e50914" : dark ? "rgba(255,255,255,0.1)" : "#ddd",
            }}>
            {g}
          </button>
        ))}
      </div>

      {/* ══ TRENDING ══ */}
      <div className="section">
        <div className="section-header">
          <h2 className="section-title" style={{ color: txt }}>🔥 Trending Now</h2>
          <span className="section-count">{trending.length} titles</span>
        </div>
        {trending.length === 0
          ? <SkeletonGrid />
          : <div className="movies-grid">
              {trending.map((m) => <MovieCard key={m.id} movie={m} />)}
            </div>
        }
        <SeeMoreBtn
          loading={trendingLoading} hasMore={trendingHasMore}
          onClick={() => loadMore("trending/all/week", null, trendingPage, setTrendingPage, setTrending, setTrendingLoading, setTrendingHasMore)}
        />
      </div>

      <div className="section-divider" />

      {/* ══ POPULAR MOVIES ══ */}
      <div className="section">
        <div className="section-header">
          <h2 className="section-title" style={{ color: txt }}>🎬 Popular Movies</h2>
          <span className="section-count">{popular.length} titles</span>
        </div>
        {popular.length === 0
          ? <SkeletonGrid />
          : <div className="movies-grid">
              {popular.map((m) => <MovieCard key={m.id} movie={m} />)}
            </div>
        }
        <SeeMoreBtn
          loading={popularLoading} hasMore={popularHasMore}
          onClick={() => loadMore("movie/popular", "movie", popularPage, setPopularPage, setPopular, setPopularLoading, setPopularHasMore)}
        />
      </div>

      <div className="section-divider" />

      {/* ══ TOP TV SHOWS ══ */}
      <div className="section">
        <div className="section-header">
          <h2 className="section-title" style={{ color: txt }}>📺 Top TV Shows</h2>
          <span className="section-count">{topTV.length} titles</span>
        </div>
        {topTV.length === 0
          ? <SkeletonGrid />
          : <div className="movies-grid">
              {topTV.map((m) => <MovieCard key={m.id} movie={m} />)}
            </div>
        }
        <SeeMoreBtn
          loading={topTVLoading} hasMore={topTVHasMore}
          onClick={() => loadMore("tv/top_rated", "tv", topTVPage, setTopTVPage, setTopTV, setTopTVLoading, setTopTVHasMore)}
        />
      </div>

    </div>
  );
}