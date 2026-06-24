import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import AuthPage    from "./pages/AuthPage";
import Layout      from "./components/Layout";
import Home        from "./pages/Home";
import Search      from "./pages/Search";
import MovieDetail from "./pages/MovieDetail";
import Favorites   from "./pages/Favorites";
import History     from "./pages/History";
import AdminDashboard from "./pages/Admin/AdminDashboard";
export default function App() {
  const [dark, setDark] = useState(true);

  return (
    <Routes>
      <Route path="/login"  element={<AuthPage />} />
      <Route path="/signup" element={<AuthPage />} />
      <Route path="/" element={
        <Layout dark={dark} setDark={setDark}>
          <Home dark={dark} />
        </Layout>
      } />
      <Route path="/search" element={
        <Layout dark={dark} setDark={setDark}>
          <Search dark={dark} />
        </Layout>
      } />
      <Route path="/:type/:id" element={
        <Layout dark={dark} setDark={setDark}>
          <MovieDetail dark={dark} />
        </Layout>
      } />
      <Route path="/favorites" element={
        <Layout dark={dark} setDark={setDark}>
          <Favorites dark={dark} />
        </Layout>
      } />
      <Route path="/history" element={
        <Layout dark={dark} setDark={setDark}>
          <History dark={dark} />
        </Layout>
      } />
      <Route path="/admin" element={
  <Layout dark={dark} setDark={setDark}>
    <AdminDashboard dark={dark} />
  </Layout>
} />
    </Routes>
  );
}
