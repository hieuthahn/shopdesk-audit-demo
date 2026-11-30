import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import { Layout } from "./components/Layout";
import { RequireAuth } from "./components/RequireAuth";
import { Admin } from "./pages/Admin";
import { AuthForm } from "./pages/AuthForm";
import { CaseStudy } from "./pages/CaseStudy";
import { MyOrders } from "./pages/MyOrders";
import { Storefront } from "./pages/Storefront";

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Storefront />} />
            <Route path="login" element={<AuthForm mode="login" />} />
            <Route path="signup" element={<AuthForm mode="signup" />} />
            <Route path="orders" element={<RequireAuth><MyOrders /></RequireAuth>} />
            <Route path="admin" element={<RequireAuth staffOnly><Admin /></RequireAuth>} />
            <Route path="case-study" element={<CaseStudy />} />
            <Route path="*" element={<p className="muted page">Page not found.</p>} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
