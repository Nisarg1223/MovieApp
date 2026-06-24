import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API = "https://movieapp-y2sq.onrender.com/api";

export default function AdminDashboard({ dark }) {
  const { user }  = useSelector((s) => s.auth);
  const navigate  = useNavigate();

  const [tab,        setTab]        = useState("movies");
  const [movies,     setMovies]     = useState([]);
  const [users,      setUsers]      = useState([]);
  const [loading,    setLoading]    = useState(false);
  const [showForm,   setShowForm]   = useState(false);
  const [editMovie,  setEditMovie]  = useState(null);
  const [msg,        setMsg]        = useState("");

  const [form, setForm] = useState({
    title: "", description: "", poster: "",
    movieId: "", releaseDate: "", trailerLink: "",
    genre: "", category: "movie",
  });

  const bg     = dark ? "#0b0b0f"                  : "#f0f0f5";
  const cardBg = dark ? "#111116"                  : "#ffffff";
  const txt    = dark ? "#ffffff"                  : "#0f0f0f";
  const sub    = dark ? "#777"                     : "#888";
  const border = dark ? "rgba(255,255,255,0.08)"   : "#e5e5e5";
  const inputBg= dark ? "rgba(255,255,255,0.06)"   : "#f9f9f9";

  const headers = { Authorization: `Bearer ${user?.token}` };

  // Redirect if not admin
  useEffect(() => {
    if (!user || user.role !== "admin") navigate("/");
  }, [user]);

  // Fetch movies
  const fetchMovies = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/movies`, { headers });
      setMovies(res.data);
    } catch { }
    setLoading(false);
  };

  // Fetch users
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/admin/users`, { headers });
      setUsers(res.data);
    } catch { }
    setLoading(false);
  };

  useEffect(() => {
    if (tab === "movies") fetchMovies();
    if (tab === "users")  fetchUsers();
  }, [tab]);

  // Show message helper
  const showMsg = (m) => { setMsg(m); setTimeout(() => setMsg(""), 3000); };

  // Reset form
  const resetForm = () => {
    setForm({
      title: "", description: "", poster: "",
      movieId: "", releaseDate: "", trailerLink: "",
      genre: "", category: "movie",
    });
    setEditMovie(null);
    setShowForm(false);
  };

  // Submit movie (add or edit)
  const handleMovieSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, genre: form.genre.split(",").map((g) => g.trim()) };
    try {
      if (editMovie) {
        await axios.put(`${API}/movies/${editMovie._id}`, payload, { headers });
        showMsg("✅ Movie updated!");
      } else {
        await axios.post(`${API}/movies`, payload, { headers });
        showMsg("✅ Movie added!");
      }
      resetForm();
      fetchMovies();
    } catch (err) {
      showMsg("❌ " + (err.response?.data?.message || "Error"));
    }
  };

  // Delete movie
  const handleDeleteMovie = async (id) => {
    if (!window.confirm("Delete this movie?")) return;
    try {
      await axios.delete(`${API}/movies/${id}`, { headers });
      showMsg("✅ Movie deleted!");
      fetchMovies();
    } catch { showMsg("❌ Error deleting movie"); }
  };

  // Edit movie
  const handleEditMovie = (movie) => {
    setForm({
      title:       movie.title,
      description: movie.description,
      poster:      movie.poster,
      movieId:     movie.movieId,
      releaseDate: movie.releaseDate,
      trailerLink: movie.trailerLink,
      genre:       movie.genre?.join(", ") || "",
      category:    movie.category,
    });
    setEditMovie(movie);
    setShowForm(true);
    window.scrollTo(0, 0);
  };

  // Ban/unban user
  const handleBan = async (id) => {
    try {
      const res = await axios.put(`${API}/admin/users/${id}/ban`, {}, { headers });
      showMsg("✅ " + res.data.message);
      fetchUsers();
    } catch { showMsg("❌ Error"); }
  };

  // Delete user
  const handleDeleteUser = async (id) => {
    if (!window.confirm("Delete this user?")) return;
    try {
      await axios.delete(`${API}/admin/users/${id}`, { headers });
      showMsg("✅ User deleted!");
      fetchUsers();
    } catch { showMsg("❌ Error deleting user"); }
  };

  const inputStyle = {
    width: "100%", padding: "11px 14px",
    background: inputBg, border: `1px solid ${border}`,
    borderRadius: 8, color: txt, fontSize: 14,
    fontFamily: "'DM Sans', sans-serif", outline: "none",
  };

  const labelStyle = {
    fontSize: 12, color: sub,
    display: "block", marginBottom: 6,
    letterSpacing: 0.5, textTransform: "uppercase",
  };

  return (
    <div style={{
      minHeight: "100vh", background: bg,
      padding: "28px 32px",
      fontFamily: "'DM Sans', sans-serif",
    }}>

      {/* Header */}
      <div style={{
        display: "flex", alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 28, flexWrap: "wrap", gap: 12,
      }}>
        <div>
          <h1 style={{
            fontFamily: "'Bebas Neue', cursive",
            fontSize: 32, letterSpacing: 2, color: txt, marginBottom: 4,
          }}>⚙️ Admin Dashboard</h1>
          <p style={{ color: sub, fontSize: 13 }}>
            Welcome back, <span style={{ color: "#e50914" }}>{user?.name}</span>
          </p>
        </div>

        {/* Stats */}
        <div style={{ display: "flex", gap: 12 }}>
          {[
            { label: "Movies", value: movies.length, icon: "🎬" },
            { label: "Users",  value: users.length,  icon: "👥" },
          ].map((s) => (
            <div key={s.label} style={{
              padding: "12px 20px", borderRadius: 10,
              background: cardBg, border: `1px solid ${border}`,
              textAlign: "center",
            }}>
              <div style={{ fontSize: 20, marginBottom: 2 }}>{s.icon}</div>
              <div style={{
                fontFamily: "'Bebas Neue', cursive",
                fontSize: 22, color: "#e50914",
              }}>{s.value}</div>
              <div style={{ fontSize: 11, color: sub }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Message */}
      {msg && (
        <div style={{
          padding: "12px 16px", borderRadius: 8,
          background: msg.startsWith("✅")
            ? "rgba(16,185,129,0.15)" : "rgba(229,9,20,0.15)",
          border: `1px solid ${msg.startsWith("✅") ? "rgba(16,185,129,0.3)" : "rgba(229,9,20,0.3)"}`,
          color: msg.startsWith("✅") ? "#10b981" : "#e50914",
          fontSize: 14, marginBottom: 20,
        }}>{msg}</div>
      )}

      {/* Tabs */}
      <div style={{
        display: "flex", gap: 4,
        background: dark ? "rgba(255,255,255,0.04)" : "#e8e8e8",
        borderRadius: 10, padding: 4,
        marginBottom: 24, width: "fit-content",
      }}>
        {["movies", "users", "add"].map((t) => (
          <button key={t} onClick={() => {
            if (t === "add") { setShowForm(true); setEditMovie(null);
              setForm({ title:"",description:"",poster:"",movieId:"",
                releaseDate:"",trailerLink:"",genre:"",category:"movie" });
            } else { setShowForm(false); setTab(t); }
          }} style={{
            padding: "9px 20px", borderRadius: 8, border: "none",
            fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 600,
            cursor: "pointer",
            background: tab === t && t !== "add"
              ? "#e50914"
              : showForm && t === "add"
              ? "#e50914"
              : "transparent",
            color: (tab === t && t !== "add") || (showForm && t === "add")
              ? "#fff" : sub,
          }}>
            {t === "movies" ? "🎬 Movies" : t === "users" ? "👥 Users" : "➕ Add Movie"}
          </button>
        ))}
      </div>

      {/* ══ ADD / EDIT FORM ══ */}
      {showForm && (
        <div style={{
          background: cardBg, borderRadius: 16,
          border: `1px solid ${border}`,
          padding: "28px", marginBottom: 28,
        }}>
          <div style={{
            display: "flex", justifyContent: "space-between",
            alignItems: "center", marginBottom: 24,
          }}>
            <h2 style={{
              fontFamily: "'Bebas Neue', cursive",
              fontSize: 24, color: txt, letterSpacing: 1.5,
            }}>
              {editMovie ? "✏️ Edit Movie" : "➕ Add New Movie"}
            </h2>
            <button onClick={resetForm} style={{
              background: "none", border: "none",
              color: sub, fontSize: 20, cursor: "pointer",
            }}>✕</button>
          </div>

          <form onSubmit={handleMovieSubmit}>
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              gap: 16,
            }}>
              {[
                { key: "title",       label: "Movie Title",        placeholder: "e.g. Inception" },
                { key: "movieId",     label: "TMDB Movie ID",      placeholder: "e.g. 27205" },
                { key: "poster",      label: "Poster Image URL",   placeholder: "https://..." },
                { key: "trailerLink", label: "YouTube Trailer URL",placeholder: "https://youtube.com/..." },
                { key: "releaseDate", label: "Release Date",       placeholder: "e.g. 2010-07-16" },
                { key: "genre",       label: "Genres (comma sep)", placeholder: "Action, Sci-Fi, Thriller" },
              ].map(({ key, label, placeholder }) => (
                <div key={key}>
                  <label style={labelStyle}>{label}</label>
                  <input
                    style={inputStyle}
                    placeholder={placeholder}
                    value={form[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    required={["title", "movieId"].includes(key)}
                  />
                </div>
              ))}

              {/* Category */}
              <div>
                <label style={labelStyle}>Category</label>
                <select
                  style={{ ...inputStyle, cursor: "pointer" }}
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {["movie", "tv", "trending", "popular"].map((c) => (
                    <option key={c} value={c}
                      style={{ background: dark ? "#1a1a1a" : "#fff" }}>
                      {c.charAt(0).toUpperCase() + c.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Description — full width */}
              <div style={{ gridColumn: "1 / -1" }}>
                <label style={labelStyle}>Description</label>
                <textarea
                  style={{ ...inputStyle, minHeight: 100, resize: "vertical" }}
                  placeholder="Movie description..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
            </div>

            {/* Submit */}
            <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
              <button type="submit" style={{
                padding: "12px 28px", background: "#e50914",
                color: "#fff", border: "none", borderRadius: 10,
                fontSize: 14, fontWeight: 700, cursor: "pointer",
                fontFamily: "'DM Sans', sans-serif",
              }}>
                {editMovie ? "💾 Save Changes" : "➕ Add Movie"}
              </button>
              <button type="button" onClick={resetForm} style={{
                padding: "12px 24px",
                background: "transparent",
                border: `1px solid ${border}`,
                color: txt, borderRadius: 10,
                fontSize: 14, fontWeight: 600, cursor: "pointer",
                fontFamily: "'DM Sans', sans-serif",
              }}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ══ MOVIES TABLE ══ */}
      {tab === "movies" && !showForm && (
        <div style={{
          background: cardBg, borderRadius: 16,
          border: `1px solid ${border}`, overflow: "hidden",
        }}>
          <div style={{
            padding: "16px 20px",
            borderBottom: `1px solid ${border}`,
            display: "flex", justifyContent: "space-between", alignItems: "center",
          }}>
            <h2 style={{
              fontFamily: "'Bebas Neue', cursive",
              fontSize: 20, color: txt, letterSpacing: 1,
            }}>🎬 All Movies ({movies.length})</h2>
          </div>

          {loading ? (
            <div style={{ padding: 40, textAlign: "center", color: sub }}>Loading...</div>
          ) : movies.length === 0 ? (
            <div style={{ padding: 60, textAlign: "center" }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🎬</div>
              <p style={{ color: sub }}>No movies added yet</p>
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: `1px solid ${border}` }}>
                    {["Poster", "Title", "Category", "Genre", "Actions"].map((h) => (
                      <th key={h} style={{
                        padding: "12px 16px", textAlign: "left",
                        fontSize: 12, color: sub,
                        textTransform: "uppercase", letterSpacing: 0.8,
                        fontWeight: 600,
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {movies.map((movie) => (
                    <tr key={movie._id} style={{
                      borderBottom: `1px solid ${border}`,
                      transition: "background 0.2s",
                    }}
                      onMouseEnter={(e) => e.currentTarget.style.background = dark ? "rgba(255,255,255,0.02)" : "#fafafa"}
                      onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                    >
                      <td style={{ padding: "10px 16px" }}>
                        <img
                          src={movie.poster || "https://via.placeholder.com/40x60"}
                          alt={movie.title}
                          onError={(e) => { e.target.src = "https://via.placeholder.com/40x60"; }}
                          style={{ width: 40, height: 56, objectFit: "cover", borderRadius: 6 }}
                        />
                      </td>
                      <td style={{ padding: "10px 16px" }}>
                        <div style={{ fontSize: 14, fontWeight: 600, color: txt }}>{movie.title}</div>
                        <div style={{ fontSize: 11, color: sub }}>{movie.releaseDate}</div>
                      </td>
                      <td style={{ padding: "10px 16px" }}>
                        <span style={{
                          padding: "3px 10px", borderRadius: 20,
                          fontSize: 11, fontWeight: 600,
                          background: "rgba(229,9,20,0.15)", color: "#e50914",
                        }}>{movie.category}</span>
                      </td>
                      <td style={{ padding: "10px 16px" }}>
                        <div style={{ fontSize: 12, color: sub }}>
                          {movie.genre?.slice(0, 2).join(", ")}
                        </div>
                      </td>
                      <td style={{ padding: "10px 16px" }}>
                        <div style={{ display: "flex", gap: 8 }}>
                          <button onClick={() => handleEditMovie(movie)} style={{
                            padding: "6px 14px", borderRadius: 7,
                            background: "rgba(59,130,246,0.15)",
                            border: "1px solid rgba(59,130,246,0.3)",
                            color: "#3b82f6", fontSize: 12, fontWeight: 600,
                            cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
                          }}>✏️ Edit</button>
                          <button onClick={() => handleDeleteMovie(movie._id)} style={{
                            padding: "6px 14px", borderRadius: 7,
                            background: "rgba(229,9,20,0.15)",
                            border: "1px solid rgba(229,9,20,0.3)",
                            color: "#e50914", fontSize: 12, fontWeight: 600,
                            cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
                          }}>🗑️ Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ══ USERS TABLE ══ */}
      {tab === "users" && !showForm && (
        <div style={{
          background: cardBg, borderRadius: 16,
          border: `1px solid ${border}`, overflow: "hidden",
        }}>
          <div style={{
            padding: "16px 20px",
            borderBottom: `1px solid ${border}`,
          }}>
            <h2 style={{
              fontFamily: "'Bebas Neue', cursive",
              fontSize: 20, color: txt, letterSpacing: 1,
            }}>👥 All Users ({users.length})</h2>
          </div>

          {loading ? (
            <div style={{ padding: 40, textAlign: "center", color: sub }}>Loading...</div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: `1px solid ${border}` }}>
                    {["User", "Email", "Role", "Status", "Actions"].map((h) => (
                      <th key={h} style={{
                        padding: "12px 16px", textAlign: "left",
                        fontSize: 12, color: sub,
                        textTransform: "uppercase", letterSpacing: 0.8, fontWeight: 600,
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id} style={{ borderBottom: `1px solid ${border}` }}
                      onMouseEnter={(e) => e.currentTarget.style.background = dark ? "rgba(255,255,255,0.02)" : "#fafafa"}
                      onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                    >
                      <td style={{ padding: "12px 16px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div style={{
                            width: 36, height: 36, borderRadius: "50%",
                            background: u.role === "admin" ? "#e50914" : "#3b82f6",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: 14, fontWeight: 700, color: "#fff", flexShrink: 0,
                          }}>
                            {u.name?.charAt(0).toUpperCase()}
                          </div>
                          <div style={{ fontSize: 14, fontWeight: 600, color: txt }}>{u.name}</div>
                        </div>
                      </td>
                      <td style={{ padding: "12px 16px" }}>
                        <div style={{ fontSize: 13, color: sub }}>{u.email}</div>
                      </td>
                      <td style={{ padding: "12px 16px" }}>
                        <span style={{
                          padding: "3px 10px", borderRadius: 20,
                          fontSize: 11, fontWeight: 600,
                          background: u.role === "admin"
                            ? "rgba(229,9,20,0.15)" : "rgba(59,130,246,0.15)",
                          color: u.role === "admin" ? "#e50914" : "#3b82f6",
                        }}>
                          {u.role === "admin" ? "👑 Admin" : "👤 User"}
                        </span>
                      </td>
                      <td style={{ padding: "12px 16px" }}>
                        <span style={{
                          padding: "3px 10px", borderRadius: 20,
                          fontSize: 11, fontWeight: 600,
                          background: u.isBanned
                            ? "rgba(229,9,20,0.15)" : "rgba(16,185,129,0.15)",
                          color: u.isBanned ? "#e50914" : "#10b981",
                        }}>
                          {u.isBanned ? "🚫 Banned" : "✅ Active"}
                        </span>
                      </td>
                      <td style={{ padding: "12px 16px" }}>
                        <div style={{ display: "flex", gap: 8 }}>
                          {u._id !== user?._id && (
                            <>
                              <button onClick={() => handleBan(u._id)} style={{
                                padding: "6px 12px", borderRadius: 7,
                                background: u.isBanned
                                  ? "rgba(16,185,129,0.15)"
                                  : "rgba(229,9,20,0.15)",
                                border: `1px solid ${u.isBanned ? "rgba(16,185,129,0.3)" : "rgba(229,9,20,0.3)"}`,
                                color: u.isBanned ? "#10b981" : "#e50914",
                                fontSize: 12, fontWeight: 600,
                                cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
                              }}>
                                {u.isBanned ? "✅ Unban" : "🚫 Ban"}
                              </button>
                              <button onClick={() => handleDeleteUser(u._id)} style={{
                                padding: "6px 12px", borderRadius: 7,
                                background: "rgba(229,9,20,0.15)",
                                border: "1px solid rgba(229,9,20,0.3)",
                                color: "#e50914", fontSize: 12, fontWeight: 600,
                                cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
                              }}>🗑️</button>
                            </>
                          )}
                          {u._id === user?._id && (
                            <span style={{ fontSize: 12, color: sub }}>You</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600;700&display=swap');
        input::placeholder { color: #555; }
        textarea::placeholder { color: #555; }
        select option { background: #1a1a1a; color: #fff; }
        @media (max-width: 768px) {
          .admin-root { padding: 16px !important; }
        }
      `}</style>
    </div>
  );
}