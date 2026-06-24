import { useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useState } from "react";

export default function History({ dark }) {
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const txt    = dark ? "#fff"     : "#0f0f0f";
  const sub    = dark ? "#888"     : "#666";
  const cardBg = dark ? "#141418" : "#ffffff";
  const border = dark ? "rgba(255,255,255,0.08)" : "#eee";
  const bg     = dark ? "#0b0b0f" : "#f0f0f5";

  const FALLBACK = "https://via.placeholder.com/150x220?text=No+Image";

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    axios.get("https://movieapp-y2sq.onrender.com/api/user/history", {
      headers: { Authorization: `Bearer ${user.token}` },
    })
      .then((res) => setHistory(res.data))
      .catch(() => setHistory([]))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) return (
    <div style={{
      minHeight: "100vh", background: bg,
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", gap: 16,
    }}>
      <span style={{ fontSize: 64 }}>🔒</span>
      <h2 style={{
        fontFamily: "'Bebas Neue', cursive",
        fontSize: 32, color: txt, letterSpacing: 2,
      }}>Login Required</h2>
      <p style={{ color: sub, fontSize: 14 }}>Please login to see your history</p>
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
        }}>📜 Watch History</h1>
        <p style={{ color: sub, fontSize: 14 }}>
          {history.length} recently watched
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
      {!loading && history.length === 0 && (
        <div style={{ textAlign: "center", padding: "80px 20px" }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>🎬</div>
          <h2 style={{
            fontFamily: "'Bebas Neue', cursive",
            fontSize: 28, color: txt, letterSpacing: 2, marginBottom: 8,
          }}>No Watch History</h2>
          <p style={{ color: sub, fontSize: 14, marginBottom: 24 }}>
            Movies you watch will appear here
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
      {!loading && history.length > 0 && (
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
          gap: 20,
        }}>
          {history.map((movie, i) => (
            <div
              key={`${movie.movieId}-${i}`}
              onClick={() => navigate(`/${movie.type}/${movie.movieId}`)}
              style={{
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
              <div style={{ position: "relative" }}>
                <img
                  src={movie.poster || FALLBACK}
                  alt={movie.title}
                  onError={(e) => { e.target.src = FALLBACK; }}
                  style={{ width: "100%", aspectRatio: "2/3", objectFit: "cover", display: "block" }}
                />
                {/* Number badge */}
                <span style={{
                  position: "absolute", top: 8, left: 8,
                  width: 24, height: 24, borderRadius: "50%",
                  background: "#e50914", color: "#fff",
                  fontSize: 11, fontWeight: 700,
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>{i + 1}</span>
                {/* Type badge */}
                <span style={{
                  position: "absolute", top: 8, right: 8,
                  padding: "3px 8px", borderRadius: 6,
                  fontSize: 10, fontWeight: 700,
                  background: movie.type === "movie"
                    ? "rgba(229,9,20,0.85)"
                    : "rgba(59,130,246,0.85)",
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
                  textOverflow: "ellipsis", marginBottom: 4,
                }}>
                  {movie.title}
                </div>
                <div style={{ fontSize: 11, color: sub }}>
                  🕐 {new Date(movie.watchedAt).toLocaleDateString("en-US", {
                    month: "short", day: "numeric", year: "numeric",
                  })}
                </div>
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
      `}</style>
    </div>
  );
}