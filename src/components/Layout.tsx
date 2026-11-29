import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { config } from "../config";
import { isConfigured } from "../lib/supabase";
import { ChatWidget } from "./ChatWidget";

export function Layout() {
  const { session, profile, signOut } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut();
    navigate("/");
  }

  return (
    <>
      <header className="site-header">
        <Link to="/" className="brand">{config.storeName}</Link>
        <nav>
          <NavLink to="/" end>Shop</NavLink>
          {session && <NavLink to="/orders">My orders</NavLink>}
          {profile?.role === "staff" && <NavLink to="/admin">Admin</NavLink>}
        </nav>
        <div className="account">
          {session ? (
            <>
              <span className="muted">{profile?.full_name || session.user.email}</span>
              <button type="button" onClick={handleSignOut}>Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Log in</NavLink>
              <NavLink to="/signup">Sign up</NavLink>
            </>
          )}
        </div>
      </header>
      <main>
        {!isConfigured && (
          <p className="error">
            Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Copy env.example to .env and fill it in.
          </p>
        )}
        <Outlet />
      </main>
      <ChatWidget />
    </>
  );
}
