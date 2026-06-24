import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { login, signup } from "../features/auth/authSlice";

// ── Inject CSS ─────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  @keyframes drift {
    0%,100% { transform: translateY(0px) scale(1); }
    50%      { transform: translateY(-16px) scale(1.03); }
  }
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(24px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  @keyframes gradientShift {
    0%,100% { background-position: 0% 50%; }
    50%     { background-position: 100% 50%; }
  }

  .auth-root {
    min-height: 100vh;
    display: flex;
    font-family: 'DM Sans', sans-serif;
    transition: background 0.4s;
    overflow: hidden;
    position: relative;
  }

  .auth-left {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 60px 40px;
    position: relative;
    overflow: hidden;
  }

  .auth-right {
    width: 460px;
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 40px 36px;
    transition: background 0.4s;
    position: relative;
  }

  .auth-form-inner {
    width: 100%;
    max-width: 360px;
    animation: fadeUp 0.5s ease forwards;
  }

  .auth-input {
    width: 100%;
    padding: 14px 18px;
    border-radius: 10px;
    border: 1.5px solid transparent;
    font-family: 'DM Sans', sans-serif;
    font-size: 14px;
    outline: none;
    transition: border-color 0.25s, box-shadow 0.25s, background 0.25s;
  }
  .auth-input:focus {
    border-color: #e50914;
    box-shadow: 0 0 0 3px rgba(229,9,20,0.15);
  }
  .auth-input.dark {
    background: rgba(255,255,255,0.06);
    color: #fff;
    border-color: rgba(255,255,255,0.08);
  }
  .auth-input.dark::placeholder { color: #555; }
  .auth-input.light {
    background: rgba(0,0,0,0.04);
    color: #111;
    border-color: #e0e0e0;
  }
  .auth-input.light::placeholder { color: #aaa; }

  .submit-btn {
    width: 100%;
    padding: 15px;
    border: none;
    border-radius: 10px;
    font-family: 'DM Sans', sans-serif;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    background: linear-gradient(135deg, #e50914 0%, #ff4d57 50%, #e50914 100%);
    background-size: 200% 200%;
    color: #fff;
    letter-spacing: 0.5px;
    transition: transform 0.15s, box-shadow 0.2s;
    animation: gradientShift 3s ease infinite;
  }
  .submit-btn:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 28px rgba(229,9,20,0.45);
  }
  .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }

  .tab-btn {
    flex: 1;
    padding: 11px;
    border: none;
    background: transparent;
    font-family: 'DM Sans', sans-serif;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    border-radius: 8px;
    transition: all 0.2s;
  }

  .poster-card {
    border-radius: 14px;
    overflow: hidden;
    box-shadow: 0 20px 50px rgba(0,0,0,0.5);
    animation: drift ease-in-out infinite;
  }
  .poster-card:nth-child(1) { animation-duration: 6s; }
  .poster-card:nth-child(2) { animation-duration: 8s;   animation-delay: 1s; }
  .poster-card:nth-child(3) { animation-duration: 7s;   animation-delay: 2s; }
  .poster-card:nth-child(4) { animation-duration: 9s;   animation-delay: 0.5s; }
  .poster-card:nth-child(5) { animation-duration: 6.5s; animation-delay: 1.5s; }
  .poster-card:nth-child(6) { animation-duration: 7.5s; animation-delay: 3s; }

  .theme-toggle {
    position: fixed;
    top: 20px;
    right: 24px;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    border: none;
    cursor: pointer;
    font-size: 18px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.3s, box-shadow 0.3s;
    z-index: 999;
  }
  .theme-toggle:hover { transform: rotate(20deg) scale(1.1); }

  .spinner {
    width: 16px;
    height: 16px;
    border: 2.5px solid rgba(255,255,255,0.3);
    border-top-color: #fff;
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
    display: inline-block;
    margin-right: 8px;
    vertical-align: middle;
  }

  .error-box {
    padding: 12px 16px;
    border-radius: 8px;
    font-size: 13px;
    background: rgba(229,9,20,0.12);
    border: 1px solid rgba(229,9,20,0.3);
    color: #ff6b6b;
    animation: fadeUp 0.3s ease;
  }

  .divider { display: flex; align-items: center; gap: 12px; margin: 4px 0; }
  .divider-line { flex: 1; height: 1px; }
  .divider-text { font-size: 12px; }

  /* Mobile logo — hidden on desktop */
  .mobile-logo {
    display: none;
    text-align: center;
    margin-bottom: 28px;
  }

  /* ── TABLET ── */
  @media (max-width: 1024px) {
    .auth-left { padding: 40px 20px; }
    .auth-right { width: 400px; padding: 40px 24px; }
    .poster-grid {
      grid-template-columns: repeat(3, 100px) !important;
      gap: 12px !important;
    }
  }

  /* ── MOBILE — hide left, full width right ── */
  @media (max-width: 768px) {
    .auth-left  { display: none !important; }
    .auth-right {
      width: 100% !important;
      min-height: 100vh;
      padding: 48px 28px !important;
      border-left: none !important;
      box-shadow: none !important;
    }
    .mobile-logo { display: block; }
    .theme-toggle { top: 16px; right: 16px; }
  }

  /* ── SMALL MOBILE ── */
  @media (max-width: 420px) {
    .auth-right { padding: 36px 18px !important; }
    .auth-form-inner { max-width: 100%; }
    .mobile-logo h1 { font-size: 36px !important; }
    .auth-heading { font-size: 28px !important; }
    .submit-btn { padding: 13px; font-size: 14px; }
    .auth-input { padding: 12px 14px; }
  }
`;

if (!document.head.querySelector("[data-auth-css]")) {
  const tag = document.createElement("style");
  tag.setAttribute("data-auth-css", "true");
  tag.textContent = css;
  document.head.appendChild(tag);
}

// ── Posters ────────────────────────────────────────────────────────────────
const IMG = "https://image.tmdb.org/t/p/w300";
const POSTERS = [
  `${IMG}/or06FN3Dka5tukK1e9sl16pB3iy.jpg`,
  `${IMG}/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg`,
  `${IMG}/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg`,
  `${IMG}/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg`,
  `${IMG}/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg`,
  `${IMG}/3bhkrj58Vtu7enYsLMdL73KoPyd.jpg`,
];

// ── Component ──────────────────────────────────────────────────────────────
export default function AuthPage() {
  const [dark, setDark]         = useState(true);
  const [mode, setMode]         = useState("login");
  const [name, setName]         = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((s) => s.auth);

  const bg      = dark ? "#0b0b0f"                : "#f0f0f5";
  const rightBg = dark ? "rgba(15,15,22,0.97)"   : "rgba(255,255,255,0.98)";
  const border  = dark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.08)";
  const txt     = dark ? "#ffffff"                : "#0f0f0f";
  const sub     = dark ? "#777"                   : "#666";
  const tabBg   = dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)";

  const handleSubmit = async (e) => {
    e.preventDefault();
    const action = mode === "login"
      ? login({ email, password })
      : signup({ name, email, password });
    const result = await dispatch(action);
    if (result.meta.requestStatus === "fulfilled") navigate("/");
  };

  return (
    <div className="auth-root" style={{ background: bg }}>

      {/* Theme Toggle */}
      <button
        className="theme-toggle"
        onClick={() => setDark(!dark)}
        style={{
          background: dark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)",
          color: dark ? "#fff" : "#333",
          boxShadow: dark ? "0 4px 20px rgba(0,0,0,0.5)" : "0 4px 16px rgba(0,0,0,0.1)",
        }}
      >
        {dark ? "☀️" : "🌙"}
      </button>

      {/* ══ LEFT PANEL ══ */}
      <div className="auth-left">
        {/* Glow */}
        <div style={{
          position: "absolute", width: "500px", height: "500px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(229,9,20,0.15) 0%, transparent 70%)",
          top: "50%", left: "50%", transform: "translate(-50%,-50%)",
          pointerEvents: "none",
        }} />

        {/* Logo */}
        <div style={{ marginBottom: "44px", textAlign: "center", position: "relative", zIndex: 2 }}>
          <h1 style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: "56px", color: "#e50914",
            letterSpacing: "5px", lineHeight: 1,
          }}>MOVIEZONE</h1>
          <p style={{ color: sub, fontSize: "12px", marginTop: "8px", letterSpacing: "2.5px", textTransform: "uppercase" }}>
            Your Cinema Universe
          </p>
        </div>

        {/* Posters */}
        <div className="poster-grid" style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 130px)",
          gap: "16px", position: "relative", zIndex: 2,
        }}>
          {POSTERS.map((src, i) => (
            <div key={i} className="poster-card" style={{
              width: "130px",
              height: i % 2 === 0 ? "190px" : "160px",
              marginTop: i % 2 !== 0 ? "20px" : "0",
            }}>
              <img src={src} alt="poster"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                onError={(e) => { e.target.style.display = "none"; }}
              />
            </div>
          ))}
        </div>

        {/* Tagline */}
        <p style={{
          marginTop: "40px", color: sub, fontSize: "13px",
          textAlign: "center", lineHeight: 1.8, maxWidth: "300px",
          position: "relative", zIndex: 2,
        }}>
          Discover trending movies, save favorites,<br />and never miss a trailer.
        </p>
      </div>

      {/* ══ RIGHT PANEL ══ */}
      <div className="auth-right" style={{
        background: rightBg,
        borderLeft: `1px solid ${border}`,
        boxShadow: dark ? "-40px 0 80px rgba(0,0,0,0.6)" : "-20px 0 60px rgba(0,0,0,0.06)",
      }}>
        <div className="auth-form-inner">

          {/* Mobile Logo */}
          <div className="mobile-logo">
            <h1 style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "44px", color: "#e50914", letterSpacing: "4px",
            }}>MOVIEZONE</h1>
            <p style={{ color: sub, fontSize: "11px", letterSpacing: "2px", marginTop: "4px" }}>
              YOUR CINEMA UNIVERSE
            </p>
          </div>

          {/* Greeting */}
          <div style={{ marginBottom: "28px" }}>
            <h2 className="auth-heading" style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "36px", color: txt,
              letterSpacing: "2px", lineHeight: 1.1,
            }}>
              {mode === "login" ? "Welcome Back" : "Join The Club"}
            </h2>
            <p style={{ color: sub, fontSize: "14px", marginTop: "8px", lineHeight: 1.5 }}>
              {mode === "login"
                ? "Sign in to continue your movie journey"
                : "Create your account and start exploring"}
            </p>
          </div>

          {/* Tabs */}
          <div style={{
            display: "flex", background: tabBg,
            borderRadius: "10px", padding: "4px", marginBottom: "24px",
          }}>
            {["login", "signup"].map((m) => (
              <button key={m} className="tab-btn" onClick={() => setMode(m)}
                style={mode === m ? { background: "#e50914", color: "#fff" } : { color: sub }}
              >
                {m === "login" ? "Sign In" : "Sign Up"}
              </button>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

            {/* Name */}
            {mode === "signup" && (
              <div>
                <label style={{ fontSize: "11px", color: sub, display: "block", marginBottom: "6px", letterSpacing: "0.8px" }}>
                  FULL NAME
                </label>
                <input className={`auth-input ${dark ? "dark" : "light"}`}
                  type="text" placeholder="John Doe"
                  value={name} onChange={(e) => setName(e.target.value)} required
                />
              </div>
            )}

            {/* Email */}
            <div>
              <label style={{ fontSize: "11px", color: sub, display: "block", marginBottom: "6px", letterSpacing: "0.8px" }}>
                EMAIL ADDRESS
              </label>
              <input className={`auth-input ${dark ? "dark" : "light"}`}
                type="email" placeholder="you@example.com"
                value={email} onChange={(e) => setEmail(e.target.value)} required
              />
            </div>

            {/* Password */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                <label style={{ fontSize: "11px", color: sub, letterSpacing: "0.8px" }}>PASSWORD</label>
                {mode === "login" && (
                  <span style={{ fontSize: "12px", color: "#e50914", cursor: "pointer" }}>Forgot password?</span>
                )}
              </div>
              <div style={{ position: "relative" }}>
                <input className={`auth-input ${dark ? "dark" : "light"}`}
                  type={showPass ? "text" : "password"}
                  placeholder="••••••••"
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  required style={{ paddingRight: "48px" }}
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  style={{
                    position: "absolute", right: "14px", top: "50%",
                    transform: "translateY(-50%)",
                    background: "none", border: "none",
                    cursor: "pointer", fontSize: "17px", color: sub,
                  }}
                >
                  {showPass ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && <div className="error-box">⚠️ {error}</div>}

            {/* Submit */}
            <button className="submit-btn" type="submit" disabled={loading} style={{ marginTop: "4px" }}>
              {loading
                ? <><span className="spinner" />{mode === "login" ? "Signing in..." : "Creating account..."}</>
                : mode === "login" ? "Sign In →" : "Create Account →"
              }
            </button>

            {/* Divider */}
            <div className="divider">
              <div className="divider-line" style={{ background: border }} />
              <span className="divider-text" style={{ color: sub }}>or</span>
              <div className="divider-line" style={{ background: border }} />
            </div>

            {/* Guest */}
            <button type="button" onClick={() => navigate("/")}
              style={{
                width: "100%", padding: "13px", borderRadius: "10px",
                border: `1.5px solid ${dark ? "rgba(255,255,255,0.12)" : "#ddd"}`,
                background: "transparent", color: txt,
                fontSize: "14px", fontFamily: "'DM Sans', sans-serif",
                cursor: "pointer", transition: "border-color 0.2s",
              }}
            >
              👀 Browse as Guest
            </button>
          </form>

          {/* Switch */}
          <p style={{ textAlign: "center", marginTop: "24px", fontSize: "13px", color: sub }}>
            {mode === "login" ? "Don't have an account? " : "Already have an account? "}
            <span
              onClick={() => setMode(mode === "login" ? "signup" : "login")}
              style={{ color: "#e50914", cursor: "pointer", fontWeight: 600 }}
            >
              {mode === "login" ? "Sign Up" : "Sign In"}
            </span>
          </p>

          {/* Terms */}
          <p style={{ textAlign: "center", marginTop: "16px", fontSize: "11px", color: dark ? "#3a3a3a" : "#bbb", lineHeight: 1.6 }}>
            By continuing, you agree to our<br />Terms of Service and Privacy Policy.
          </p>

        </div>
      </div>
    </div>
  );
}