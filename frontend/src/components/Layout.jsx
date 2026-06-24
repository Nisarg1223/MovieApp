import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../features/auth/authSlice";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600&display=swap');

  .layout-root {
    display: flex;
    min-height: 100vh;
    font-family: 'DM Sans', sans-serif;
    background: #0b0b0f;
    color: #fff;
  }

  /* ── SIDEBAR ── */
  .sidebar {
    width: 220px;
    min-height: 100vh;
    background: #0f0f16;
    border-right: 1px solid rgba(255,255,255,0.06);
    display: flex;
    flex-direction: column;
    padding: 24px 0;
    position: fixed;
    top: 0; left: 0;
    z-index: 100;
    transition: transform 0.3s ease;
  }

  .sidebar-logo {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 28px;
    color: #e50914;
    letter-spacing: 3px;
    padding: 0 24px 28px;
    border-bottom: 1px solid rgba(255,255,255,0.06);
  }

  .sidebar-nav {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 20px 12px;
    flex: 1;
  }

  .nav-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    border-radius: 10px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
    text-decoration: none;
    color: #777;
    border: none;
    background: transparent;
    width: 100%;
    text-align: left;
  }
  .nav-item:hover {
    background: rgba(255,255,255,0.06);
    color: #fff;
  }
  .nav-item.active {
    background: rgba(229,9,20,0.15);
    color: #e50914;
  }
  .nav-icon { font-size: 18px; width: 22px; text-align: center; }

  .sidebar-bottom {
    padding: 16px 12px;
    border-top: 1px solid rgba(255,255,255,0.06);
  }

  .user-box {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px;
    border-radius: 10px;
    background: rgba(255,255,255,0.04);
    margin-bottom: 8px;
  }
  .user-avatar {
    width: 36px; height: 36px;
    border-radius: 50%;
    background: #e50914;
    display: flex; align-items: center; justify-content: center;
    font-size: 14px; font-weight: 700; color: #fff;
    flex-shrink: 0;
  }
  .user-name  { font-size: 13px; font-weight: 600; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .user-role  { font-size: 11px; color: #555; }

  .logout-btn {
    width: 100%;
    padding: 10px;
    border-radius: 8px;
    border: 1px solid rgba(229,9,20,0.3);
    background: transparent;
    color: #e50914;
    font-size: 13px;
    font-family: 'DM Sans', sans-serif;
    cursor: pointer;
    transition: all 0.2s;
  }
  .logout-btn:hover {
    background: rgba(229,9,20,0.1);
  }

  /* ── MAIN CONTENT ── */
  .main-content {
    margin-left: 220px;
    flex: 1;
    min-height: 100vh;
    transition: margin 0.3s;
  }

  /* ── TOP BAR ── */
  .topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 28px;
    background: rgba(11,11,15,0.95);
    border-bottom: 1px solid rgba(255,255,255,0.06);
    position: sticky;
    top: 0;
    z-index: 50;
    backdrop-filter: blur(12px);
    gap: 16px;
  }

  .search-bar {
    display: flex;
    align-items: center;
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 10px;
    padding: 10px 16px;
    gap: 10px;
    flex: 1;
    max-width: 480px;
    transition: border-color 0.2s;
  }
  .search-bar:focus-within {
    border-color: #e50914;
  }
  .search-bar input {
    background: transparent;
    border: none;
    outline: none;
    color: #fff;
    font-size: 14px;
    font-family: 'DM Sans', sans-serif;
    width: 100%;
  }
  .search-bar input::placeholder { color: #555; }

  .topbar-right {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .theme-btn {
    width: 38px; height: 38px;
    border-radius: 50%;
    border: 1px solid rgba(255,255,255,0.1);
    background: rgba(255,255,255,0.06);
    color: #fff;
    font-size: 16px;
    cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    transition: all 0.2s;
  }
  .theme-btn:hover { background: rgba(255,255,255,0.12); }

  /* hamburger — mobile only */
  .hamburger {
    display: none;
    background: none;
    border: none;
    color: #fff;
    font-size: 22px;
    cursor: pointer;
    padding: 4px;
  }

  /* Overlay for mobile sidebar */
  .sidebar-overlay {
    display: none;
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.6);
    z-index: 99;
    backdrop-filter: blur(2px);
  }

  /* ── RESPONSIVE ── */
  @media (max-width: 768px) {
    .sidebar {
      transform: translateX(-100%);
    }
    .sidebar.open {
      transform: translateX(0);
    }
    .sidebar-overlay.open {
      display: block;
    }
    .main-content {
      margin-left: 0 !important;
    }
    .hamburger {
      display: block;
    }
    .search-bar {
      max-width: 100%;
    }
    .topbar {
      padding: 12px 16px;
    }
  }

  @media (max-width: 480px) {
    .topbar-right .theme-btn { display: none; }
    .search-bar { padding: 8px 12px; }
  }
`;

if (!document.head.querySelector("[data-layout-css]")) {
  const tag = document.createElement("style");
  tag.setAttribute("data-layout-css", "true");
  tag.textContent = css;
  document.head.appendChild(tag);
}

const NAV = [
  { label: "Home",      icon: "🏠", path: "/" },
  { label: "Search",    icon: "🔍", path: "/search" },
  { label: "Favorites", icon: "❤️", path: "/favorites", auth: true },
  { label: "History",   icon: "📜", path: "/history",   auth: true },
  { label: "Admin",     icon: "⚙️", path: "/admin",     admin: true },
];

export default function Layout({ children, dark, setDark }) {
  const location = useLocation();
  const navigate  = useNavigate();
  const dispatch  = useDispatch();
  const { user }  = useSelector((s) => s.auth);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const closeSidebar = () => setSidebarOpen(false);

  const filteredNav = NAV.filter((item) => {
    if (item.admin) return user?.role === "admin";
    if (item.auth)  return !!user;
    return true;
  });

  return (
    <div className="layout-root" style={{ background: dark ? "#0b0b0f" : "#f0f0f5" }}>

      {/* Mobile overlay */}
      <div
        className={`sidebar-overlay ${sidebarOpen ? "open" : ""}`}
        onClick={closeSidebar}
      />

      {/* ══ SIDEBAR ══ */}
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}
        style={{ background: dark ? "#0f0f16" : "#ffffff", borderRight: dark ? "1px solid rgba(255,255,255,0.06)" : "1px solid #eee" }}
      >
        {/* Logo */}
        <div className="sidebar-logo">🎬 MOVIEZONE</div>

        {/* Nav Links */}
        <nav className="sidebar-nav">
          {filteredNav.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-item ${location.pathname === item.path ? "active" : ""}`}
              onClick={closeSidebar}
              style={{ color: location.pathname === item.path ? "#e50914" : dark ? "#777" : "#555" }}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Bottom user box */}
        <div className="sidebar-bottom">
          {user ? (
            <>
              <div className="user-box">
                <div className="user-avatar">
                  {user.name?.charAt(0).toUpperCase()}
                </div>
                <div style={{ overflow: "hidden" }}>
                  <div className="user-name">{user.name}</div>
                  <div className="user-role">{user.role === "admin" ? "👑 Admin" : "🎬 Member"}</div>
                </div>
              </div>
              <button className="logout-btn" onClick={handleLogout}>
                Sign Out
              </button>
            </>
          ) : (
            <Link to="/login" className="nav-item"
              style={{ justifyContent: "center", background: "#e50914", color: "#fff", borderRadius: "10px" }}
            >
              Sign In
            </Link>
          )}
        </div>
      </aside>

      {/* ══ MAIN ══ */}
      <div className="main-content">

        {/* Topbar */}
        <div className="topbar" style={{
          background: dark ? "rgba(11,11,15,0.95)" : "rgba(255,255,255,0.95)",
          borderBottom: dark ? "1px solid rgba(255,255,255,0.06)" : "1px solid #eee",
        }}>

          {/* Hamburger */}
          <button className="hamburger" onClick={() => setSidebarOpen(!sidebarOpen)}
            style={{ color: dark ? "#fff" : "#333" }}
          >
            ☰
          </button>

          {/* Search */}
          <div className="search-bar"
            style={{
              background: dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)",
              borderColor: dark ? "rgba(255,255,255,0.08)" : "#e0e0e0",
            }}
            onClick={() => navigate("/search")}
          >
            <span style={{ color: "#555" }}>🔍</span>
            <input
              placeholder="Search movies, shows, people..."
              readOnly
              style={{ color: dark ? "#fff" : "#333", cursor: "pointer" }}
            />
          </div>

          {/* Right side */}
          <div className="topbar-right">
            <button className="theme-btn" onClick={() => setDark(!dark)}
              style={{
                background: dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)",
                borderColor: dark ? "rgba(255,255,255,0.1)" : "#ddd",
                color: dark ? "#fff" : "#333",
              }}
            >
              {dark ? "☀️" : "🌙"}
            </button>

            {!user && (
              <Link to="/login" style={{
                padding: "8px 18px",
                background: "#e50914",
                color: "#fff",
                borderRadius: "8px",
                fontSize: "13px",
                fontWeight: 600,
                textDecoration: "none",
              }}>
                Sign In
              </Link>
            )}
          </div>
        </div>

        {/* Page Content */}
        <div style={{ padding: "0" }}>
          {children}
        </div>
      </div>
    </div>
  );
}