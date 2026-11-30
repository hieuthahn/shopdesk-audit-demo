import { useEffect, useRef } from "react";
import { Link, NavLink, Outlet, useLocation, useMatch, useNavigate, useNavigationType } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { config } from "../config";
import { isConfigured } from "../lib/supabase";
import { ChatWidget } from "./ChatWidget";

export function Layout() {
  const { session, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const onAdmin = useMatch({ path: "/admin", end: false }) !== null;
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (navigationType === "POP") return;
    window.scrollTo({ top: 0, behavior: "instant" });
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname, navigationType]);

  async function handleSignOut() {
    await signOut();
    navigate("/");
  }

  return (
    <>
      <header className="site-header">
        <Link to="/" className="brand">{config.brandName}</Link>
        <nav>
          <NavLink to="/" end>Shop</NavLink>
          {session && <NavLink to="/orders">My orders</NavLink>}
          {profile?.role === "staff" && <NavLink to="/admin">Admin</NavLink>}
          <NavLink to="/case-study">How it was built</NavLink>
        </nav>
        <div className="account">
          {session ? (
            <>
              <span className="muted who">{profile?.full_name || session.user.email}</span>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleSignOut}>Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Log in</NavLink>
              <NavLink to="/signup" className="btn btn-outline btn-sm">Sign up</NavLink>
            </>
          )}
        </div>
      </header>
      <main ref={mainRef} tabIndex={-1}>
        {!isConfigured && (
          <p className="error config-error">
            Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Copy env.example to .env and fill it in.
          </p>
        )}
        <Outlet />
      </main>
      <footer className="site-footer">
        <span>{config.storeName} is a fictional shop. Every name, order and address here is demo data.</span>
        <Link to="/case-study">How this demo was built and audited</Link>
      </footer>
      <div hidden={onAdmin}>
        <ChatWidget />
      </div>
    </>
  );
}
