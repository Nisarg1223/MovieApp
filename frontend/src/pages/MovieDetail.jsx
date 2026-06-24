import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchMovieDetail, fetchTrailer, clearTrailer } from "../features/movies/moviesSlice";
import { addFavorite, removeFavorite } from "../features/favorites/favoritesSlice";
import axios from "axios";

const TMDB_KEY = "2c5dfd1ea85a513429c0d74929ff9f38";
const BACKDROP = "https://image.tmdb.org/t/p/w1280";
const POSTER   = "https://image.tmdb.org/t/p/w500";
const POSTER_S = "https://image.tmdb.org/t/p/w300";
const FALLBACK = "https://via.placeholder.com/240x360?text=No+Image";

export default function MovieDetail({ dark }) {
  const { type, id } = useParams();
  const dispatch     = useDispatch();
  const navigate     = useNavigate();
  const { user }     = useSelector((s) => s.auth);
  const { detail, trailerKey, loading } = useSelector((s) => s.movies);
  const { items: favs } = useSelector((s) => s.favorites);

  const [showTrailer, setShowTrailer] = useState(false);
  const [similar, setSimilar]         = useState([]);
  const [isMobile, setIsMobile]       = useState(window.innerWidth <= 768);

  // Track screen size
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Fetch everything
  useEffect(() => {
    window.scrollTo(0, 0);
    dispatch(fetchMovieDetail({ id, type }));
    dispatch(fetchTrailer({ id, type }));
    axios.get(`https://api.themoviedb.org/3/${type}/${id}/similar?api_key=${TMDB_KEY}`)
      .then((res) => setSimilar(res.data.results || []))
      .catch(() => setSimilar([]));
    return () => dispatch(clearTrailer());
  }, [id, type, dispatch]);

  // Save to watch history
  useEffect(() => {
    if (!detail || !user) return;
    axios.post("https://movieapp-y2sq.onrender.com/api/user/history",
      {
        movieId: String(detail.id),
        title: detail.title || detail.name,
        poster: detail.poster_path ? `${POSTER_S}${detail.poster_path}` : "",
        type,
      },
      { headers: { Authorization: `Bearer ${user.token}` } }
    ).catch(() => {});
  }, [detail, user]);

  const isFav = favs.some((f) => f.movieId === String(id));

  const handleFav = () => {
    if (!user) return navigate("/login");
    if (isFav) {
      dispatch(removeFavorite(String(id)));
    } else {
      dispatch(addFavorite({
        movieId: String(detail.id),
        title:   detail.title || detail.name,
        poster:  detail.poster_path ? `${POSTER_S}${detail.poster_path}` : FALLBACK,
        type,
      }));
    }
  };

  // colors
  const bg     = dark ? "#0b0b0f"              : "#f0f0f5";
  const cardBg = dark ? "#141418"              : "#ffffff";
  const txt    = dark ? "#ffffff"              : "#0f0f0f";
  const sub    = dark ? "#888888"              : "#666666";
  const border = dark ? "rgba(255,255,255,0.08)" : "#e5e5e5";

  // Skeleton
  if (loading || !detail) return (
    <div style={{ padding: "24px", background: bg, minHeight: "100vh" }}>
      {[360, 48, 24, 80, 44].map((h, i) => (
        <div key={i} style={{
          height: h, borderRadius: 12, marginBottom: 16,
          background: "linear-gradient(90deg,#1a1a1a 25%,#222 50%,#1a1a1a 75%)",
          backgroundSize: "800px 100%",
          animation: "shimmer 1.5s infinite",
        }} />
      ))}
      <style>{`@keyframes shimmer{0%{background-position:-800px 0}100%{background-position:800px 0}}`}</style>
    </div>
  );

  const title    = detail.title || detail.name || "Untitled";
  const year     = (detail.release_date || detail.first_air_date || "").slice(0, 4);
  const rating   = detail.vote_average?.toFixed(1) || "N/A";
  const runtime  = detail.runtime
    ? `${Math.floor(detail.runtime / 60)}h ${detail.runtime % 60}m`
    : detail.episode_run_time?.[0]
    ? `${detail.episode_run_time[0]}m/ep`
    : "N/A";
  const overview = detail.overview || "No description available.";
  const genres   = detail.genres || [];
  const votes    = detail.vote_count?.toLocaleString() || "0";
  const seasons  = detail.number_of_seasons;
  const episodes = detail.number_of_episodes;

  // ─── SHARED COMPONENTS ──────────────────────────────────────────────────

  const Badges = () => (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
      <span style={{
        padding: "4px 12px", borderRadius: 20,
        fontSize: 12, fontWeight: 600,
        background: type === "movie" ? "rgba(229,9,20,0.15)" : "rgba(59,130,246,0.15)",
        color: type === "movie" ? "#e50914" : "#3b82f6",
      }}>
        {type === "movie" ? "🎬 Movie" : "📺 TV Show"}
      </span>
      {year && (
        <span style={{
          padding: "4px 12px", borderRadius: 20,
          fontSize: 12, fontWeight: 600,
          background: "rgba(255,255,255,0.08)", color: "#aaa",
        }}>
          📅 {year}
        </span>
      )}
    </div>
  );

  const Genres = () => (
    genres.length > 0 ? (
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        {genres.map((g) => (
          <span key={g.id} style={{
            padding: "5px 14px", borderRadius: 20,
            fontSize: 12, fontWeight: 500,
            border: `1px solid ${border}`,
            color: dark ? "rgba(255,255,255,0.8)" : "#555",
            background: dark ? "rgba(255,255,255,0.05)" : "#f0f0f0",
          }}>
            {g.name}
          </span>
        ))}
      </div>
    ) : null
  );

  const Stats = ({ cols = 4 }) => (
    <div style={{
      display: "grid",
      gridTemplateColumns: `repeat(${cols}, 1fr)`,
      gap: 12, padding: "16px 20px",
      borderRadius: 14,
      background: dark ? "rgba(255,255,255,0.04)" : "#f5f5f5",
      border: `1px solid ${border}`,
    }}>
      {[
        { label: "Rating",  value: rating },
        { label: "Year",    value: year || "—" },
        { label: "Runtime", value: runtime },
        { label: "Votes",   value: votes },
        ...(seasons ? [{ label: "Seasons", value: seasons }] : []),
      ].slice(0, cols * Math.ceil(5 / cols)).map((s) => (
        <div key={s.label} style={{ textAlign: "center" }}>
          <div style={{
            fontFamily: "'Bebas Neue', cursive",
            fontSize: isMobile ? 18 : 22,
            color: "#e50914", letterSpacing: 1,
          }}>{s.value}</div>
          <div style={{
            fontSize: 10, color: sub,
            textTransform: "uppercase", letterSpacing: 0.8, marginTop: 2,
          }}>{s.label}</div>
        </div>
      ))}
    </div>
  );

  // ─── MOBILE VIEW ────────────────────────────────────────────────────────
  if (isMobile) return (
    <div style={{ background: bg, minHeight: "100vh", paddingBottom: 48,
      fontFamily: "'DM Sans', sans-serif" }}>

      {/* Backdrop */}
      <div style={{ position: "relative", height: 220, overflow: "hidden" }}>
        {detail.backdrop_path
          ? <img src={`${BACKDROP}${detail.backdrop_path}`} alt={title}
              style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.35)" }} />
          : <div style={{ width: "100%", height: "100%", background: "#1a1a1a" }} />
        }
        <div style={{
          position: "absolute", inset: 0,
          background: `linear-gradient(to top, ${bg} 0%, transparent 60%)`,
        }} />
        {/* Back button on backdrop */}
        <button onClick={() => navigate(-1)} style={{
          position: "absolute", top: 16, left: 16,
          background: "rgba(0,0,0,0.6)", border: "none",
          color: "#fff", borderRadius: 8, padding: "8px 14px",
          fontSize: 13, cursor: "pointer", backdropFilter: "blur(4px)",
          fontFamily: "'DM Sans', sans-serif", fontWeight: 600,
        }}>
          ← Back
        </button>
      </div>

      {/* Content */}
     {/* Content */}
      <div style={{
        padding: "0 16px",
        display: "flex",
        flexDirection: "column",
        width: "100%",
      }}>

        {/* Poster + Title row */}
        <div style={{ display: "flex", gap: 16, marginTop: -60, marginBottom: 20, position: "relative", zIndex: 2 }}>
          {/* Poster */}
          <img
            src={detail.poster_path ? `${POSTER}${detail.poster_path}` : FALLBACK}
            alt={title}
            onError={(e) => { e.target.src = FALLBACK; }}
            style={{
              width: 110, borderRadius: 12, flexShrink: 0,
              boxShadow: "0 12px 32px rgba(0,0,0,0.7)",
              alignSelf: "flex-end",
            }}
          />
          {/* Title + quick info */}
          <div style={{ flex: 1, paddingTop: 60, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
            <Badges />
            <h1 style={{
              fontFamily: "'Bebas Neue', cursive",
              fontSize: 28, letterSpacing: 1.5,
              color: txt, lineHeight: 1.1, marginBottom: 8,
            }}>{title}</h1>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
              <span style={{ fontSize: 13, color: "#ffd700" }}>⭐ {rating}</span>
              <span style={{ fontSize: 13, color: sub }}>🕐 {runtime}</span>
              {seasons && <span style={{ fontSize: 13, color: sub }}>📺 {seasons}S</span>}
            </div>
          </div>
        </div>

        {/* Genres */}
        <Genres />

       {/* Overview */}
        <p style={{
          fontSize: 14, lineHeight: 1.75,
          color: dark ? "rgba(255,255,255,0.7)" : "#444",
          marginBottom: 20,
        }}>{overview}</p>

        {/* Buttons */}
        <div style={{ marginBottom: 24 }}>
          <button onClick={() => setShowTrailer(true)} style={{
            display: "block",
            width: "100%",
            padding: "15px",
            marginBottom: 10,
            background: "#e50914",
            color: "#ffffff",
            border: "none",
            borderRadius: 12,
            fontSize: 16,
            fontWeight: 700,
            cursor: "pointer",
            textAlign: "center",
          }}>
            ▶ Watch Trailer
          </button>

          <button onClick={handleFav} style={{
            display: "block",
            width: "100%",
            padding: "15px",
            marginBottom: 10,
            background: "transparent",
            color: "#ffffff",
            border: "2px solid #555555",
            borderRadius: 12,
            fontSize: 15,
            fontWeight: 600,
            cursor: "pointer",
            textAlign: "center",
          }}>
            {isFav ? "❤️ Saved" : "🤍 Add to Favorites"}
          </button>

          <button onClick={() => navigate(-1)} style={{
            display: "block",
            width: "100%",
            padding: "15px",
            background: "transparent",
            color: "#ffffff",
            border: "2px solid #555555",
            borderRadius: 12,
            fontSize: 15,
            fontWeight: 600,
            cursor: "pointer",
            textAlign: "center",
          }}>
            ← Go Back
          </button>
        </div>


        {/* Stats */}
        <Stats cols={2} />

      </div>

      {/* Similar */}
      {similar.length > 0 && (
        <div style={{ padding: "28px 16px 0" }}>
          <h2 style={{
            fontFamily: "'Bebas Neue', cursive",
            fontSize: 22, letterSpacing: 1.5,
            color: txt, marginBottom: 14,
          }}>🎬 More Like This</h2>
          <div style={{
            display: "flex", gap: 12, overflowX: "auto",
            paddingBottom: 12,
            scrollbarWidth: "thin", scrollbarColor: "#e50914 transparent",
          }}>
            {similar.slice(0, 15).map((m) => (
              <div key={m.id} onClick={() => navigate(`/${type}/${m.id}`)}
                style={{
                  minWidth: 110, borderRadius: 10,
                  overflow: "hidden", cursor: "pointer", flexShrink: 0,
                  background: cardBg,
                }}>
                <img
                  src={m.poster_path ? `${POSTER_S}${m.poster_path}` : FALLBACK}
                  alt={m.title || m.name}
                  onError={(e) => { e.target.src = FALLBACK; }}
                  style={{ width: 110, height: 160, objectFit: "cover", display: "block" }}
                />
                <div style={{ padding: "8px 6px" }}>
                  <div style={{
                    fontSize: 11, fontWeight: 600, color: txt,
                    whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                  }}>{m.title || m.name}</div>
                  <div style={{ fontSize: 10, color: sub, marginTop: 2 }}>
                    ⭐ {m.vote_average?.toFixed(1) || "N/A"}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Trailer Modal */}
      {showTrailer && (
        <div onClick={() => setShowTrailer(false)} style={{
          position: "fixed", inset: 0,
          background: "rgba(0,0,0,0.92)",
          display: "flex", alignItems: "center", justifyContent: "center",
          zIndex: 999, padding: "0 12px",
        }}>
          <div onClick={(e) => e.stopPropagation()} style={{
            position: "relative", width: "100%",
            maxWidth: 600, aspectRatio: "16/9",
            borderRadius: 12, overflow: "hidden",
          }}>
            <button onClick={() => setShowTrailer(false)} style={{
              position: "absolute", top: 8, right: 8,
              width: 32, height: 32, borderRadius: "50%",
              background: "#e50914", border: "none",
              color: "#fff", fontSize: 14, cursor: "pointer",
              zIndex: 10, display: "flex", alignItems: "center", justifyContent: "center",
            }}>✕</button>
            {trailerKey
              ? <iframe src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1`}
                  title="Trailer" allowFullScreen allow="autoplay"
                  style={{ width: "100%", height: "100%", border: "none" }} />
              : <div style={{
                  display: "flex", flexDirection: "column",
                  alignItems: "center", justifyContent: "center",
                  height: "100%", background: "#0f0f0f", color: "#aaa", gap: 12,
                }}>
                  <span style={{ fontSize: 40 }}>🎬</span>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14 }}>
                    Trailer unavailable
                  </p>
                </div>
            }
          </div>
        </div>
      )}
    </div>
  );

  // ─── DESKTOP VIEW ────────────────────────────────────────────────────────
  return (
    <div style={{ background: bg, minHeight: "100vh", paddingBottom: 60,
      fontFamily: "'DM Sans', sans-serif" }}>

      {/* Backdrop */}
      <div style={{ position: "relative", height: 480, overflow: "hidden" }}>
        {detail.backdrop_path
          ? <img src={`${BACKDROP}${detail.backdrop_path}`} alt={title}
              style={{ width: "100%", height: "100%", objectFit: "cover",
                objectPosition: "center top", filter: "brightness(0.4)" }} />
          : <div style={{ width: "100%", height: "100%", background: "#1a1a1a" }} />
        }
        <div style={{
          position: "absolute", inset: 0,
          background: `linear-gradient(to top, ${bg} 0%, transparent 60%)`,
        }} />
      </div>

      {/* Main Content */}
      <div style={{
        maxWidth: 1100, margin: "-160px auto 0",
        padding: "0 32px", position: "relative", zIndex: 2,
        display: "grid", gridTemplateColumns: "240px 1fr", gap: 36,
      }}>
        {/* Poster */}
        <div>
          <div style={{ borderRadius: 16, overflow: "hidden",
            boxShadow: "0 24px 60px rgba(0,0,0,0.7)", height: "fit-content" }}>
            <img
              src={detail.poster_path ? `${POSTER}${detail.poster_path}` : FALLBACK}
              alt={title}
              onError={(e) => { e.target.src = FALLBACK; }}
              style={{ width: 240, display: "block" }}
            />
          </div>
        </div>

        {/* Info */}
        <div style={{ paddingTop: 160 }}>
          <Badges />

          <h1 style={{
            fontFamily: "'Bebas Neue', cursive",
            fontSize: 52, lineHeight: 1,
            letterSpacing: 2, color: txt, marginBottom: 12,
          }}>{title}</h1>

          <div style={{ display: "flex", gap: 20, flexWrap: "wrap", marginBottom: 20 }}>
            <span style={{ fontSize: 14, color: "#ffd700", display: "flex", alignItems: "center", gap: 6 }}>
              ⭐ <strong>{rating}</strong>
              <span style={{ color: sub, fontSize: 12 }}>({votes} votes)</span>
            </span>
            <span style={{ fontSize: 14, color: sub }}>🕐 {runtime}</span>
            {seasons && (
              <span style={{ fontSize: 14, color: sub }}>
                📺 {seasons} Seasons · {episodes} Episodes
              </span>
            )}
          </div>

          <Genres />

          <p style={{
            fontSize: 15, lineHeight: 1.8, marginBottom: 28,
            maxWidth: 680, color: dark ? "rgba(255,255,255,0.75)" : "#444",
          }}>{overview}</p>

          {/* Buttons */}
        {/* Buttons */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
          <button
            onClick={() => setShowTrailer(true)}
            style={{
              width: "100%",
              padding: "15px 20px",
              background: "#e50914",
              color: "#ffffff",
              border: "none",
              borderRadius: 10,
              fontSize: 15,
              fontWeight: 700,
              fontFamily: "DM Sans, sans-serif",
              cursor: "pointer",
              letterSpacing: 0.5,
              textAlign: "center",
              display: "block",
              lineHeight: "normal",
            }}
          >
            ▶ Watch Trailer
          </button>
          <button
            onClick={handleFav}
            style={{
              width: "100%",
              padding: "14px 20px",
              background: "transparent",
              border: `2px solid ${isFav ? "#e50914" : "#555"}`,
              color: isFav ? "#e50914" : "#ffffff",
              borderRadius: 10,
              fontSize: 14,
              fontWeight: 600,
              fontFamily: "DM Sans, sans-serif",
              cursor: "pointer",
              textAlign: "center",
              display: "block",
              lineHeight: "normal",
            }}
          >
            {isFav ? "❤️ Saved to Favorites" : "🤍 Add to Favorites"}
          </button>
          <button
            onClick={() => navigate(-1)}
            style={{
              width: "100%",
              padding: "14px 20px",
              background: "transparent",
              border: "2px solid #555",
              color: "#ffffff",
              borderRadius: 10,
              fontSize: 14,
              fontWeight: 600,
              fontFamily: "DM Sans, sans-serif",
              cursor: "pointer",
              textAlign: "center",
              display: "block",
              lineHeight: "normal",
            }}
          >
            ← Go Back
          </button>
        </div>

        {/* Stats */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, 1fr)",
          gap: 10,
          padding: "16px",
          borderRadius: 12,
          background: dark ? "rgba(255,255,255,0.05)" : "#f5f5f5",
          border: `1px solid ${border}`,
          marginBottom: 8,
        }}>
          {[
            { label: "Rating",  value: rating },
            { label: "Year",    value: year || "—" },
            { label: "Runtime", value: runtime },
            { label: "Votes",   value: votes },
          ].map((s) => (
            <div key={s.label} style={{ textAlign: "center", padding: "8px 0" }}>
              <div style={{
                fontSize: 20,
                fontWeight: 700,
                color: "#e50914",
                marginBottom: 4,
              }}>{s.value}</div>
              <div style={{
                fontSize: 10,
                color: sub,
                textTransform: "uppercase",
                letterSpacing: 1,
              }}>{s.label}</div>
            </div>
          ))}
        </div>
        </div>
      </div>

      {/* Similar */}
      {similar.length > 0 && (
        <div style={{ padding: "40px 32px 0", maxWidth: 1100, margin: "0 auto" }}>
          <h2 style={{
            fontFamily: "'Bebas Neue', cursive",
            fontSize: 26, letterSpacing: 1.5,
            color: txt, marginBottom: 18,
          }}>🎬 More Like This</h2>
          <div style={{
            display: "flex", gap: 14, overflowX: "auto", paddingBottom: 12,
            scrollbarWidth: "thin", scrollbarColor: "#e50914 transparent",
          }}>
            {similar.slice(0, 15).map((m) => (
              <div key={m.id} onClick={() => navigate(`/${type}/${m.id}`)}
                style={{
                  minWidth: 140, borderRadius: 12,
                  overflow: "hidden", cursor: "pointer", flexShrink: 0,
                  transition: "transform 0.25s", background: cardBg,
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-5px)"}
                onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}
              >
                <img
                  src={m.poster_path ? `${POSTER_S}${m.poster_path}` : FALLBACK}
                  alt={m.title || m.name}
                  onError={(e) => { e.target.src = FALLBACK; }}
                  style={{ width: 140, height: 200, objectFit: "cover", display: "block" }}
                />
                <div style={{ padding: 8 }}>
                  <div style={{
                    fontSize: 12, fontWeight: 600, color: txt,
                    whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                  }}>{m.title || m.name}</div>
                  <div style={{ fontSize: 11, color: sub, marginTop: 3 }}>
                    ⭐ {m.vote_average?.toFixed(1) || "N/A"}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Trailer Modal */}
      {showTrailer && (
        <div onClick={() => setShowTrailer(false)} style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.9)",
          display: "flex", alignItems: "center", justifyContent: "center",
          zIndex: 999, backdropFilter: "blur(8px)",
        }}>
          <div onClick={(e) => e.stopPropagation()} style={{
            position: "relative", width: "90%", maxWidth: 900,
            aspectRatio: "16/9", borderRadius: 16, overflow: "hidden",
            boxShadow: "0 40px 80px rgba(0,0,0,0.8)",
          }}>
            <button onClick={() => setShowTrailer(false)} style={{
              position: "absolute", top: 12, right: 12,
              width: 36, height: 36, borderRadius: "50%",
              background: "#e50914", border: "none",
              color: "#fff", fontSize: 16, cursor: "pointer",
              zIndex: 10, display: "flex", alignItems: "center", justifyContent: "center",
            }}>✕</button>
            {trailerKey
              ? <iframe src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1`}
                  title="Trailer" allowFullScreen allow="autoplay"
                  style={{ width: "100%", height: "100%", border: "none" }} />
              : <div style={{
                  display: "flex", flexDirection: "column",
                  alignItems: "center", justifyContent: "center",
                  height: "100%", background: "#0f0f0f", color: "#aaa", gap: 12,
                }}>
                  <span style={{ fontSize: 48 }}>🎬</span>
                  <p style={{ fontFamily: "'DM Sans', sans-serif" }}>Trailer currently unavailable</p>
                </div>
            }
          </div>
        </div>
      )}
    </div>
  );
}