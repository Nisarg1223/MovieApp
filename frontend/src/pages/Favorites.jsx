import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { getFavorites, removeFavorite } from "../features/favorites/favoritesSlice";

export default function Favorites({ dark }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const { items, loading } = useSelector((s) => s.favorites);

  const txt    = dark ? "#fff"     : "#0f0f0f";
  const sub    = dark ? "#888"     : "#666";
  const cardBg = dark ? "#141418" : "#ffffff";
  const border = dark ? "rgba(255,255,255,0.08)" : "#eee";
  const bg     = dark ? "#0b0b0f" : "#f0f0f5";

  useEffect(() => {
    if (user) dispatch(getFavorites());
  }, [user, dispatch]);

  const POSTER = "https://image.tmdb.org/t/p/w300";
  const FALLBACK = "https://via.placeholder.com/150x220?text=No+Image";

  if (!user) return (
    <div style={{
      minHeight: "100vh", background: bg,
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", gap: 16,
    }}>
      <span style={{ fontSize: 64 }}>🔒</span>
      <h2 style={{ fontFamily: "'Bebas Neue', cursive", fontSize: 32,
        color: txt, letterSpacing: 2 }}>Login Required</h2>
      <p style={{ color: sub, fontSize: 14 }}>Please login to see your favorites</p>
      <button onClick={() => navigate("/login")} style={{
        padding: "12px 28px", background: "#e50914",
        color: "#fff", border: "none", borderRadius: 10,
        fontSize: 14, fontWeight: 600, cursor: "pointer",
        fontFamily: "'DM Sans', sans-serif",
      }}>Sign In</button>
    </div>
  );

  return (
    <div style={{
      minHeight: "100vh", background: bg,
      padding: "32px", fontFamily: "'DM Sans', sans-serif",
    }}>

      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{
          fontFamily: "'Bebas Neue', cursive",
          fontSize: 32, letterSpacing: 2, color: txt, marginBottom: 6,
        }}>❤️ My Favorites</h1>
        <p style={{ color: sub, fontSize: 14 }}>
          {items.length} {items.length === 1 ? "movie" : "movies"} saved
        </p>
      </div>

      {/* Loading */}
      {loading && (
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
          gap: 20,
        }}>
          {[...Array(8)].map((_, i) => (
            <div key={i} style={{
              height: 220, borderRadius: 12,
              background: "linear-gradient(90deg,#1a1a1a 25%,#222 50%,#1a1a1a 75%)",
              backgroundSize: "800px 100%",
              animation: "shimmer 1.5s infinite",
            }} />
          ))}
        </div>
      )}

      {/* Empty */}
      {!loading && items.length === 0 && (
        <div style={{
          textAlign: "center", padding: "80px 20px",
        }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>🎬</div>
          <h2 style={{
            fontFamily: "'Bebas Neue', cursive",
            fontSize: 28, color: txt, letterSpacing: 2, marginBottom: 8,
          }}>No Favorites Yet</h2>
          <p style={{ color: sub, fontSize: 14, marginBottom: 24 }}>
            Start adding movies you love!
          </p>
          <button onClick={() => navigate("/")} style={{
            padding: "12px 28px", background: "#e50914",
            color: "#fff", border: "none", borderRadius: 10,
            fontSize: 14, fontWeight: 600, cursor: "pointer",
            fontFamily: "'DM Sans', sans-serif",
          }}>Browse Movies</button>
        </div>
      )}

      {/* Grid */}
      {!loading && items.length > 0 && (
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
          gap: 20,
        }}>
          {items.map((movie) => (
            <div key={movie.movieId} style={{
              borderRadius: 12, overflow: "hidden",
              background: cardBg, cursor: "pointer",
              border: `1px solid ${border}`,
              transition: "transform 0.2s, box-shadow 0.2s",
            }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-6px)";
                e.currentTarget.style.boxShadow = "0 16px 40px rgba(0,0,0,0.4)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              {/* Poster */}
              <div style={{ position: "relative" }}
                onClick={() => navigate(`/${movie.type}/${movie.movieId}`)}
              >
                <img
                  src={movie.poster || FALLBACK}
                  alt={movie.title}
                  onError={(e) => { e.target.src = FALLBACK; }}
                  style={{ width: "100%", aspectRatio: "2/3", objectFit: "cover", display: "block" }}
                />
                {/* Type badge */}
                <span style={{
                  position: "absolute", top: 8, left: 8,
                  padding: "3px 8px", borderRadius: 6,
                  fontSize: 10, fontWeight: 700,
                  background: movie.type === "movie" ? "rgba(229,9,20,0.85)" : "rgba(59,130,246,0.85)",
                  color: "#fff", backdropFilter: "blur(4px)",
                }}>
                  {movie.type === "movie" ? "🎬" : "📺"}
                </span>
              </div>

              {/* Info */}
              <div style={{ padding: "10px 12px 12px" }}>
                <div style={{
                  fontSize: 13, fontWeight: 600, color: txt,
                  whiteSpace: "nowrap", overflow: "hidden",
                  textOverflow: "ellipsis", marginBottom: 8,
                }}>
                  {movie.title}
                </div>
                <button
                  onClick={() => dispatch(removeFavorite(movie.movieId))}
                  style={{
                    width: "100%", padding: "7px",
                    background: "rgba(229,9,20,0.1)",
                    border: "1px solid rgba(229,9,20,0.3)",
                    color: "#e50914", borderRadius: 8,
                    fontSize: 12, fontWeight: 600,
                    cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
                    transition: "background 0.2s",
                  }}
                  onMouseEnter={(e) => e.target.style.background = "rgba(229,9,20,0.2)"}
                  onMouseLeave={(e) => e.target.style.background = "rgba(229,9,20,0.1)"}
                >
                  ✕ Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600&display=swap');
        @keyframes shimmer {
          0% { background-position: -800px 0; }
          100% { background-position: 800px 0; }
        }
        @media (max-width: 768px) {
          .fav-grid { grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)) !important; }
        }
        @media (max-width: 480px) {
          .fav-grid { grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)) !important; }
        }
      `}</style>
    </div>
  );
}