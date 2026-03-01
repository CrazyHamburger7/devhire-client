import { useState, useEffect, createContext, useContext } from "react";

const API = "http://localhost:5000/api";

// ─── AUTH CONTEXT ─────────────────────────────────────────────────────────────
const AuthCtx = createContext(null);
const useAuth = () => useContext(AuthCtx);

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem("token"));

  useEffect(() => {
    if (token) {
      fetch(`${API}/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
        .then((r) => r.json())
        .then((u) => { if (!u.error) setUser(u); else logout(); })
        .catch(logout);
    }
  }, [token]);

  const login = async (email, password) => {
    const r = await fetch(`${API}/auth/login`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await r.json();
    if (data.error) throw new Error(data.error);
    localStorage.setItem("token", data.token);
    setToken(data.token);
    return data;
  };

  const register = async (form) => {
    const r = await fetch(`${API}/auth/register`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await r.json();
    if (data.error) throw new Error(data.error);
    localStorage.setItem("token", data.token);
    setToken(data.token);
    return data;
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  };

  const authFetch = (url, opts = {}) =>
    fetch(url, { ...opts, headers: { ...opts.headers, Authorization: `Bearer ${token}`, "Content-Type": "application/json" } });

  return <AuthCtx.Provider value={{ user, token, login, register, logout, authFetch }}>{children}</AuthCtx.Provider>;
}

// ─── TINY ROUTER ─────────────────────────────────────────────────────────────
function useRoute() {
  const [page, setPage] = useState(window.location.hash || "#home");
  useEffect(() => {
    const handler = () => setPage(window.location.hash || "#home");
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, []);
  const go = (p) => { window.location.hash = p; };
  return { page, go };
}

// ══════════════════════════════════════════════════════════════════════════════
//  COMPONENTS
// ══════════════════════════════════════════════════════════════════════════════

function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, []);
  return (
    <div style={{ position: "fixed", bottom: 28, right: 28, zIndex: 9999,
      background: type === "error" ? "#FF6B6B" : "#4ECDC4",
      color: type === "error" ? "#fff" : "#0d0d1a",
      padding: "14px 24px", borderRadius: 14, fontWeight: 600, fontSize: 15,
      boxShadow: "0 8px 30px rgba(0,0,0,0.3)", animation: "fadeUp .3s ease" }}>
      {msg}
    </div>
  );
}

function StarRating({ value, onChange }) {
  return (
    <div style={{ display: "flex", gap: 4 }}>
      {[1,2,3,4,5].map(n => (
        <span key={n} onClick={() => onChange && onChange(n)}
          style={{ fontSize: 26, cursor: onChange ? "pointer" : "default",
            color: n <= value ? "#FFE66D" : "#333" }}>★</span>
      ))}
    </div>
  );
}

// ─── NAVBAR ───────────────────────────────────────────────────────────────────
function Navbar({ page, go }) {
  const { user, logout } = useAuth();
  return (
    <header style={S.header}>
      <div style={S.logo} onClick={() => go("#home")}>
        <span style={S.logoIcon}>{"</>"}</span>
        <span style={S.logoText}>DevHire</span>
      </div>
      <nav style={{ display: "flex", gap: 24, alignItems: "center" }}>
        <a style={S.navLink} onClick={() => go("#browse")}>Browse</a>
        {user && <a style={S.navLink} onClick={() => go("#dashboard")}>Dashboard</a>}
        {user?.role === "admin" && <a style={{ ...S.navLink, color: "#FF6B6B" }} onClick={() => go("#admin")}>Admin</a>}
      </nav>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        {user ? (
          <>
            <span style={{ color: "#aaa", fontSize: 14 }}>Hi, <b style={{ color: "#fff" }}>{user.username}</b></span>
            <button style={S.btnOutline} onClick={logout}>Log out</button>
          </>
        ) : (
          <>
            <button style={S.btnOutline} onClick={() => go("#login")}>Log in</button>
            <button style={S.btnPrimary} onClick={() => go("#register")}>Join Free</button>
          </>
        )}
      </div>
    </header>
  );
}

// ─── HOME ─────────────────────────────────────────────────────────────────────
function Home({ go }) {
  return (
    <div>
      <div style={S.blob1} /><div style={S.blob2} /><div style={S.blob3} />
      <section style={S.hero}>
        <div style={S.heroBadge}>🔥 The freelance platform built for devs</div>
        <h1 style={S.heroTitle}>Find top devs.<br /><span style={S.heroGrad}>Ship faster.</span></h1>
        <p style={S.heroSub}>Browse server setups, APIs, cloud configs & more — built by real engineers.</p>
        <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
          <button style={{ ...S.btnPrimary, padding: "14px 36px", fontSize: 16 }} onClick={() => go("#browse")}>Browse Services</button>
          <button style={{ ...S.btnOutline, padding: "14px 36px", fontSize: 16 }} onClick={() => go("#register")}>Become a Seller</button>
        </div>
      </section>
      <div style={S.statsRow}>
        {[["👨‍💻","2,400+","Active Devs"],["✅","18K+","Projects Done"],["🌍","94","Countries"],["⭐","4.87","Avg Rating"]].map(([e,v,l]) => (
          <div key={l} style={S.statCard}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>{e}</div>
            <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 28, fontWeight: 800, color: "#fff" }}>{v}</div>
            <div style={{ fontSize: 13, color: "#777", marginTop: 4 }}>{l}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── BROWSE ───────────────────────────────────────────────────────────────────
function Browse({ go }) {
  const { user, authFetch } = useAuth();
  const [services, setServices] = useState([]);
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("All");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const load = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (cat !== "All") params.set("category", cat);
    if (search) params.set("search", search);
    const r = await fetch(`${API}/services?${params}`);
    setServices(await r.json());
    setLoading(false);
  };

  useEffect(() => { load(); }, [cat]);

  const order = async (svc) => {
    if (!user) { go("#login"); return; }
    try {
      const r = await authFetch(`${API}/orders`, { method: "POST", body: JSON.stringify({ service_id: svc.id, message: "" }) });
      const d = await r.json();
      if (d.error) throw new Error(d.error);
      setToast({ msg: "Order placed! Check Dashboard.", type: "ok" });
    } catch (e) { setToast({ msg: e.message, type: "error" }); }
  };

  const cats = ["All","Backend","Frontend","DevOps","Database","Mobile","Other"];
  const colors = ["#FF6B6B","#4ECDC4","#FFE66D","#C3B1E1","#FFC5A1","#B5EAD7","#FF8B94"];

  return (
    <div style={{ padding: "32px", maxWidth: 1300, margin: "0 auto", position: "relative", zIndex: 1 }}>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      <div style={{ blob1: S.blob1 }} /><div style={S.blob2} />
      <h2 style={{ ...S.sectionTitle, marginBottom: 24 }}>🛠️ Service Catalog</h2>
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        <div style={S.searchBar}>
          <span>🔍</span>
          <input style={S.searchInput} placeholder="Search services or tech tags..."
            value={search} onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === "Enter" && load()} />
          <button style={S.searchBtn} onClick={load}>Search</button>
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 28, flexWrap: "wrap" }}>
        {cats.map(c => (
          <button key={c} style={{ ...S.pill, ...(cat === c ? S.pillActive : {}) }} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>
      {loading ? <div style={{ textAlign: "center", color: "#666", padding: 60 }}>Loading...</div> :
        services.length === 0 ? <div style={{ textAlign: "center", color: "#666", padding: 60, fontSize: 18 }}>😅 No services found</div> :
        <div style={S.grid}>
          {services.map((svc, i) => {
            const color = colors[i % colors.length];
            return (
              <div key={svc.id} style={{ ...S.card }} className="card-hover">
                <div style={{ height: 4, background: color }} />
                <div style={{ padding: 20 }}>
                  <div style={{ display: "flex", alignItems: "center", marginBottom: 12, gap: 8 }}>
                    <span style={{ fontSize: 22 }}>⚡</span>
                    <span style={{ fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 12,
                      background: "rgba(255,255,255,0.08)", color: "#ccc", textTransform: "uppercase", marginLeft: "auto" }}>
                      {svc.category}
                    </span>
                  </div>
                  <h3 style={{ fontFamily: "'Syne',sans-serif", fontSize: 16, fontWeight: 700, color: "#fff", marginBottom: 8, lineHeight: 1.3 }}>{svc.title}</h3>
                  <p style={{ color: "#888", fontSize: 13, marginBottom: 12, lineHeight: 1.5 }}>{svc.description?.slice(0, 80)}...</p>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}
                    onClick={() => go(`#profile/${svc.username}`)} role="button" className="hover-pointer">
                    <div style={{ width: 28, height: 28, borderRadius: "50%", background: color,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 10, fontWeight: 700, color: "#1a1a2e", cursor: "pointer" }}>
                      {svc.username?.slice(0,2).toUpperCase()}
                    </div>
                    <span style={{ fontSize: 13, color: "#888", cursor: "pointer" }}>@{svc.username}</span>
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
                    {(svc.tags || "").split(",").filter(Boolean).map(t => (
                      <span key={t} style={{ fontSize: 11, padding: "3px 10px", borderRadius: 8,
                        background: "rgba(255,255,255,0.07)", color: "#bbb", border: "1px solid rgba(255,255,255,0.08)" }}>{t.trim()}</span>
                    ))}
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 14 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <span style={{ color: "#FFE66D" }}>★</span>
                      <span style={{ fontSize: 14, fontWeight: 600, color: "#fff" }}>{svc.avg_rating || "New"}</span>
                      <span style={{ fontSize: 12, color: "#666" }}>({svc.review_count})</span>
                      <span style={{ fontSize: 12, color: "#666", marginLeft: 8 }}>⏱ {svc.delivery_days}d</span>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: "#666" }}>from</div>
                      <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 22, fontWeight: 800, color: "#fff" }}>${svc.price}</div>
                    </div>
                  </div>
                  <button style={{ ...S.orderBtn, background: color, color: color === "#FFE66D" ? "#1a1a2e" : "#fff" }}
                    onClick={() => order(svc)}>Hire Now →</button>
                </div>
              </div>
            );
          })}
        </div>
      }
    </div>
  );
}

// ─── LOGIN ────────────────────────────────────────────────────────────────────
function Login({ go }) {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true); setError("");
    try {
      const d = await login(form.email, form.password);
      go(d.role === "admin" ? "#admin" : "#dashboard");
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div style={S.authWrap}>
      <div style={S.authCard}>
        <h2 style={{ ...S.sectionTitle, marginBottom: 8 }}>Welcome back 👋</h2>
        <p style={{ color: "#777", marginBottom: 28 }}>Log in to your DevHire account</p>
        {error && <div style={S.errBox}>{error}</div>}
        <label style={S.label}>Email</label>
        <input style={S.input} type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
        <label style={S.label}>Password</label>
        <input style={S.input} type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
          onKeyDown={e => e.key === "Enter" && submit()} />
        <button style={{ ...S.btnPrimary, width: "100%", padding: "13px", marginTop: 8 }} onClick={submit} disabled={loading}>
          {loading ? "Logging in..." : "Log in"}
        </button>
        <p style={{ color: "#666", marginTop: 20, textAlign: "center", fontSize: 14 }}>
          No account? <span style={{ color: "#4ECDC4", cursor: "pointer" }} onClick={() => go("#register")}>Register here</span>
        </p>
        <div style={{ marginTop: 16, padding: 14, background: "rgba(255,255,255,0.04)", borderRadius: 10, fontSize: 12, color: "#888" }}>
          <b style={{ color: "#FFE66D" }}>Demo accounts:</b><br />
          Admin: admin@devhire.com / Admin1234!<br />
          Dev: xander@devhire.com / Demo1234!
        </div>
      </div>
    </div>
  );
}

// ─── REGISTER ────────────────────────────────────────────────────────────────
function Register({ go }) {
  const { register } = useAuth();
  const [form, setForm] = useState({ username: "", email: "", password: "", full_name: "", bio: "", skills: "", hourly_rate: "", github: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true); setError("");
    try {
      await register(form);
      go("#dashboard");
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  const F = (key, label, type = "text", placeholder = "") => (
    <div style={{ marginBottom: 16 }}>
      <label style={S.label}>{label}</label>
      <input style={S.input} type={type} placeholder={placeholder}
        value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} />
    </div>
  );

  return (
    <div style={S.authWrap}>
      <div style={{ ...S.authCard, maxWidth: 520 }}>
        <h2 style={{ ...S.sectionTitle, marginBottom: 8 }}>Join DevHire 🚀</h2>
        <p style={{ color: "#777", marginBottom: 28 }}>Create your programmer profile</p>
        {error && <div style={S.errBox}>{error}</div>}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div>{F("username", "Username *")}</div>
          <div>{F("email", "Email *", "email")}</div>
        </div>
        {F("password", "Password *", "password")}
        {F("full_name", "Full Name")}
        <div style={{ marginBottom: 16 }}>
          <label style={S.label}>Bio</label>
          <textarea style={{ ...S.input, height: 80, resize: "vertical" }}
            value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} />
        </div>
        {F("skills", "Skills (comma separated)", "text", "React, Node.js, Docker...")}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div>{F("hourly_rate", "Hourly Rate ($)", "number")}</div>
          <div>{F("github", "GitHub URL")}</div>
        </div>
        <button style={{ ...S.btnPrimary, width: "100%", padding: "13px", marginTop: 8 }} onClick={submit} disabled={loading}>
          {loading ? "Creating account..." : "Create Account"}
        </button>
        <p style={{ color: "#666", marginTop: 20, textAlign: "center", fontSize: 14 }}>
          Already have an account? <span style={{ color: "#4ECDC4", cursor: "pointer" }} onClick={() => go("#login")}>Log in</span>
        </p>
      </div>
    </div>
  );
}

// ─── DASHBOARD ───────────────────────────────────────────────────────────────
function Dashboard({ go }) {
  const { user, authFetch, token } = useAuth();
  const [tab, setTab] = useState("services");
  const [services, setServices] = useState([]);
  const [orders, setOrders] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editSvc, setEditSvc] = useState(null);
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({ title: "", description: "", category: "Backend", price: "", delivery_days: 3, tags: "" });

  const loadServices = async () => {
    const r = await authFetch(`${API}/my/services`);
    setServices(await r.json());
  };
  const loadOrders = async () => {
    const r = await authFetch(`${API}/my/orders`);
    setOrders(await r.json());
  };

  useEffect(() => { if (user) { loadServices(); loadOrders(); } }, [user]);

  const saveService = async () => {
    try {
      if (editSvc) {
        const r = await authFetch(`${API}/services/${editSvc.id}`, { method: "PUT", body: JSON.stringify(form) });
        const d = await r.json();
        if (d.error) throw new Error(d.error);
        setToast({ msg: "Service updated!", type: "ok" });
      } else {
        const r = await authFetch(`${API}/services`, { method: "POST", body: JSON.stringify(form) });
        const d = await r.json();
        if (d.error) throw new Error(d.error);
        setToast({ msg: "Service created!", type: "ok" });
      }
      setShowForm(false); setEditSvc(null);
      setForm({ title: "", description: "", category: "Backend", price: "", delivery_days: 3, tags: "" });
      loadServices();
    } catch (e) { setToast({ msg: e.message, type: "error" }); }
  };

  const deleteService = async (id) => {
    if (!window.confirm("Delete this service?")) return;
    await authFetch(`${API}/services/${id}`, { method: "DELETE" });
    setToast({ msg: "Deleted!", type: "ok" });
    loadServices();
  };

  const updateOrderStatus = async (id, status) => {
    await authFetch(`${API}/orders/${id}/status`, { method: "PUT", body: JSON.stringify({ status }) });
    setToast({ msg: "Status updated!", type: "ok" });
    loadOrders();
  };

  const startEdit = (svc) => {
    setEditSvc(svc);
    setForm({ title: svc.title, description: svc.description, category: svc.category, price: svc.price, delivery_days: svc.delivery_days, tags: svc.tags });
    setShowForm(true);
  };

  if (!user) return <div style={{ padding: 40, color: "#fff", textAlign: "center" }}>Please log in first.</div>;

  const statusColors = { pending: "#FFE66D", accepted: "#4ECDC4", in_progress: "#FF8B94", completed: "#A8E6CF", cancelled: "#666" };

  return (
    <div style={{ padding: "32px", maxWidth: 1100, margin: "0 auto" }}>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28, flexWrap: "wrap", gap: 16 }}>
        <h2 style={S.sectionTitle}>👨‍💻 Dashboard</h2>
        <div style={{ display: "flex", gap: 8 }}>
          {["services","orders"].map(t => (
            <button key={t} style={{ ...S.pill, ...(tab === t ? S.pillActive : {}) }} onClick={() => setTab(t)}>
              {t === "services" ? "My Services" : "My Orders"}
            </button>
          ))}
        </div>
      </div>

      {tab === "services" && (
        <div>
          <button style={{ ...S.btnPrimary, marginBottom: 24 }} onClick={() => { setEditSvc(null); setForm({ title: "", description: "", category: "Backend", price: "", delivery_days: 3, tags: "" }); setShowForm(!showForm); }}>
            {showForm ? "✕ Cancel" : "+ Post New Service"}
          </button>

          {showForm && (
            <div style={{ ...S.authCard, marginBottom: 28, maxWidth: "100%" }}>
              <h3 style={{ color: "#fff", fontFamily: "'Syne',sans-serif", fontSize: 18, fontWeight: 700, marginBottom: 20 }}>
                {editSvc ? "Edit Service" : "Post New Service"}
              </h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div style={{ gridColumn: "1/-1" }}>
                  <label style={S.label}>Title *</label>
                  <input style={S.input} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
                </div>
                <div style={{ gridColumn: "1/-1" }}>
                  <label style={S.label}>Description</label>
                  <textarea style={{ ...S.input, height: 90, resize: "vertical" }} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                </div>
                <div>
                  <label style={S.label}>Category</label>
                  <select style={{ ...S.input, cursor: "pointer" }} value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                    {["Backend","Frontend","DevOps","Database","Mobile","Other"].map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label style={S.label}>Price ($) *</label>
                  <input style={S.input} type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
                </div>
                <div>
                  <label style={S.label}>Delivery (days)</label>
                  <input style={S.input} type="number" value={form.delivery_days} onChange={e => setForm({ ...form, delivery_days: e.target.value })} />
                </div>
                <div>
                  <label style={S.label}>Tags (comma separated)</label>
                  <input style={S.input} placeholder="React, Node.js..." value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} />
                </div>
              </div>
              <button style={{ ...S.btnPrimary, marginTop: 16 }} onClick={saveService}>{editSvc ? "Save Changes" : "Post Service"}</button>
            </div>
          )}

          {services.length === 0
            ? <div style={{ color: "#666", textAlign: "center", padding: 40 }}>No services yet. Post your first one!</div>
            : <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {services.map(svc => (
                <div key={svc.id} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: 20, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                  <div>
                    <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, color: "#fff", fontSize: 16 }}>{svc.title}</div>
                    <div style={{ color: "#888", fontSize: 13, marginTop: 4 }}>{svc.category} · ${svc.price} · {svc.delivery_days} days
                      <span style={{ marginLeft: 12, color: svc.is_active ? "#4ECDC4" : "#FF6B6B" }}>{svc.is_active ? "● Active" : "● Inactive"}</span>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button style={S.btnOutline} onClick={() => startEdit(svc)}>Edit</button>
                    <button style={{ ...S.btnOutline, borderColor: "#FF6B6B", color: "#FF6B6B" }} onClick={() => deleteService(svc.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          }
        </div>
      )}

      {tab === "orders" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {orders.length === 0
            ? <div style={{ color: "#666", textAlign: "center", padding: 40 }}>No orders yet.</div>
            : orders.map(ord => (
              <div key={ord.id} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
                  <div>
                    <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, color: "#fff", fontSize: 15 }}>{ord.service_title}</div>
                    <div style={{ color: "#888", fontSize: 13, marginTop: 4 }}>
                      {ord.buyer_id === user.id ? `Seller: @${ord.seller_name}` : `Buyer: @${ord.buyer_name}`}
                       · ${ord.price}
                    </div>
                    {ord.message && <div style={{ color: "#999", fontSize: 12, marginTop: 4, fontStyle: "italic" }}>"{ord.message}"</div>}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 600,
                      background: statusColors[ord.status] + "22", color: statusColors[ord.status], border: `1px solid ${statusColors[ord.status]}44` }}>
                      {ord.status}
                    </span>
                    {ord.seller_id === user.id && ord.status === "pending" && (
                      <button style={{ ...S.btnPrimary, padding: "6px 14px", fontSize: 13 }} onClick={() => updateOrderStatus(ord.id, "accepted")}>Accept</button>
                    )}
                    {ord.seller_id === user.id && ord.status === "accepted" && (
                      <button style={{ ...S.btnPrimary, padding: "6px 14px", fontSize: 13 }} onClick={() => updateOrderStatus(ord.id, "completed")}>Mark Done</button>
                    )}
                    {["pending","accepted"].includes(ord.status) && (
                      <button style={{ ...S.btnOutline, padding: "6px 14px", fontSize: 13, borderColor: "#FF6B6B", color: "#FF6B6B" }} onClick={() => updateOrderStatus(ord.id, "cancelled")}>Cancel</button>
                    )}
                  </div>
                </div>
              </div>
            ))
          }
        </div>
      )}
    </div>
  );
}

// ─── ADMIN PANEL ─────────────────────────────────────────────────────────────
function Admin() {
  const { user, authFetch } = useAuth();
  const [tab, setTab] = useState("stats");
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [services, setServices] = useState([]);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (user?.role !== "admin") return;
    authFetch(`${API}/admin/stats`).then(r => r.json()).then(setStats);
    authFetch(`${API}/admin/users`).then(r => r.json()).then(setUsers);
    authFetch(`${API}/admin/services`).then(r => r.json()).then(setServices);
  }, [user]);

  const deleteUser = async (id) => {
    if (!window.confirm("Delete this user?")) return;
    await authFetch(`${API}/admin/users/${id}`, { method: "DELETE" });
    setUsers(users.filter(u => u.id !== id));
    setToast({ msg: "User deleted!", type: "ok" });
  };

  const toggleService = async (id) => {
    await authFetch(`${API}/admin/services/${id}/toggle`, { method: "PUT" });
    setServices(services.map(s => s.id === id ? { ...s, is_active: s.is_active ? 0 : 1 } : s));
    setToast({ msg: "Toggled!", type: "ok" });
  };

  if (!user || user.role !== "admin") return <div style={{ padding: 40, color: "#FF6B6B", textAlign: "center" }}>Admin access only.</div>;

  return (
    <div style={{ padding: "32px", maxWidth: 1100, margin: "0 auto" }}>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      <h2 style={{ ...S.sectionTitle, marginBottom: 8 }}>🔐 Admin Panel</h2>
      <p style={{ color: "#666", marginBottom: 24 }}>Full site control</p>

      <div style={{ display: "flex", gap: 8, marginBottom: 28 }}>
        {["stats","users","services"].map(t => (
          <button key={t} style={{ ...S.pill, ...(tab === t ? S.pillActive : {}) }} onClick={() => setTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === "stats" && stats && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 20 }}>
          {[["👨‍💻",stats.users,"Total Users","#4ECDC4"],["🛠️",stats.services,"Services","#FF6B6B"],["📦",stats.orders,"Orders","#FFE66D"],["💰","$"+stats.revenue,"Revenue","#A8E6CF"]].map(([e,v,l,c]) => (
            <div key={l} style={{ background: "rgba(255,255,255,0.04)", border: `1px solid ${c}33`, borderRadius: 16, padding: 24, textAlign: "center" }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>{e}</div>
              <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 32, fontWeight: 800, color: c }}>{v}</div>
              <div style={{ fontSize: 13, color: "#777", marginTop: 4 }}>{l}</div>
            </div>
          ))}
        </div>
      )}

      {tab === "users" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {users.map(u => (
            <div key={u.id} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
              <div>
                <span style={{ color: "#fff", fontWeight: 600 }}>@{u.username}</span>
                <span style={{ color: "#888", fontSize: 13, marginLeft: 12 }}>{u.email}</span>
                <span style={{ marginLeft: 12, padding: "2px 10px", borderRadius: 10, fontSize: 11, fontWeight: 600,
                  background: u.role === "admin" ? "#FF6B6B22" : "#4ECDC422",
                  color: u.role === "admin" ? "#FF6B6B" : "#4ECDC4",
                  border: `1px solid ${u.role === "admin" ? "#FF6B6B44" : "#4ECDC444"}` }}>
                  {u.role}
                </span>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                {u.role !== "admin" && (
                  <button style={{ ...S.btnOutline, padding: "5px 12px", fontSize: 12 }}
                    onClick={async () => {
                      await authFetch(`${API}/admin/users/${u.id}/role`, { method: "PUT", body: JSON.stringify({ role: "admin" }) });
                      setUsers(users.map(x => x.id === u.id ? { ...x, role: "admin" } : x));
                      setToast({ msg: "Made admin!", type: "ok" });
                    }}>Make Admin</button>
                )}
                <button style={{ ...S.btnOutline, padding: "5px 12px", fontSize: 12, borderColor: "#FF6B6B", color: "#FF6B6B" }}
                  onClick={() => deleteUser(u.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "services" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {services.map(svc => (
            <div key={svc.id} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
              <div>
                <span style={{ color: "#fff", fontWeight: 600 }}>{svc.title}</span>
                <span style={{ color: "#888", fontSize: 13, marginLeft: 12 }}>@{svc.username} · ${svc.price}</span>
                <span style={{ marginLeft: 12, fontSize: 12, color: svc.is_active ? "#4ECDC4" : "#FF6B6B" }}>
                  {svc.is_active ? "● Active" : "● Hidden"}
                </span>
              </div>
              <button style={{ ...S.btnOutline, padding: "5px 14px", fontSize: 12 }} onClick={() => toggleService(svc.id)}>
                {svc.is_active ? "Hide" : "Show"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── PROFILE ─────────────────────────────────────────────────────────────────
function Profile({ username }) {
  const [data, setData] = useState(null);
  useEffect(() => {
    fetch(`${API}/profile/${username}`).then(r => r.json()).then(setData);
  }, [username]);
  if (!data) return <div style={{ padding: 40, color: "#fff", textAlign: "center" }}>Loading...</div>;
  if (data.error) return <div style={{ padding: 40, color: "#FF6B6B", textAlign: "center" }}>User not found.</div>;
  return (
    <div style={{ padding: 32, maxWidth: 900, margin: "0 auto" }}>
      <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, padding: 32, marginBottom: 28 }}>
        <div style={{ display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ width: 72, height: 72, borderRadius: "50%", background: "linear-gradient(135deg, #FF6B6B, #4ECDC4)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 24, color: "#fff" }}>
            {data.username?.slice(0,2).toUpperCase()}
          </div>
          <div>
            <h2 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 24, color: "#fff" }}>{data.full_name || data.username}</h2>
            <div style={{ color: "#888", marginTop: 4 }}>@{data.username} · ${data.hourly_rate}/hr</div>
          </div>
        </div>
        {data.bio && <p style={{ color: "#bbb", marginTop: 16, lineHeight: 1.6 }}>{data.bio}</p>}
        {data.skills && (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 14 }}>
            {data.skills.split(",").filter(Boolean).map(s => (
              <span key={s} style={{ fontSize: 12, padding: "4px 12px", borderRadius: 8, background: "rgba(78,205,196,0.15)", color: "#4ECDC4", border: "1px solid rgba(78,205,196,0.3)" }}>{s.trim()}</span>
            ))}
          </div>
        )}
      </div>
      <h3 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, color: "#fff", fontSize: 18, marginBottom: 16 }}>Services</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {data.services?.map(svc => (
          <div key={svc.id} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: 20 }}>
            <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, color: "#fff" }}>{svc.title}</div>
            <div style={{ color: "#888", fontSize: 13, marginTop: 4 }}>{svc.category} · ${svc.price} · {svc.delivery_days} days</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
//  APP SHELL
// ══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const { page, go } = useRoute();

  const renderPage = () => {
    if (page === "#home" || page === "") return <Home go={go} />;
    if (page === "#browse") return <Browse go={go} />;
    if (page === "#login") return <Login go={go} />;
    if (page === "#register") return <Register go={go} />;
    if (page === "#dashboard") return <Dashboard go={go} />;
    if (page === "#admin") return <Admin />;
    if (page.startsWith("#profile/")) return <Profile username={page.split("/")[1]} />;
    return <Home go={go} />;
  };

  return (
    <AuthProvider>
      <div style={S.root}>
        <Navbar page={page} go={go} />
        {renderPage()}
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');
          * { box-sizing: border-box; margin: 0; padding: 0; }
          a { cursor: pointer; }
          select option { background: #1a1a2e; }
          @keyframes float1 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(30px,-40px) scale(1.1); } }
          @keyframes float2 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(-20px,30px) scale(0.95); } }
          @keyframes float3 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(15px,20px) scale(1.05); } }
          @keyframes fadeUp { from { opacity:0; transform:translateY(30px); } to { opacity:1; transform:translateY(0); } }
          .card-hover { transition: transform 0.25s, box-shadow 0.25s; }
          .card-hover:hover { transform: translateY(-6px) scale(1.02); box-shadow: 0 20px 60px rgba(78,205,196,0.2); }
          input::placeholder, textarea::placeholder { color: #555; }
          input:focus, textarea:focus, select:focus { outline: 2px solid #4ECDC4; outline-offset: 2px; }
          ::-webkit-scrollbar { width: 8px; } ::-webkit-scrollbar-track { background: #0d0d1a; } ::-webkit-scrollbar-thumb { background: #333; border-radius: 4px; }
        `}</style>
      </div>
    </AuthProvider>
  );
}

// ─── STYLES ───────────────────────────────────────────────────────────────────
const S = {
  root: { fontFamily: "'DM Sans', sans-serif", background: "#0d0d1a", color: "#f0f0f0", minHeight: "100vh", position: "relative", overflow: "hidden" },
  blob1: { position: "fixed", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, #FF6B6B33 0%, transparent 70%)", top: -100, left: -100, animation: "float1 8s ease-in-out infinite", pointerEvents: "none", zIndex: 0 },
  blob2: { position: "fixed", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, #4ECDC433 0%, transparent 70%)", bottom: 100, right: -80, animation: "float2 10s ease-in-out infinite", pointerEvents: "none", zIndex: 0 },
  blob3: { position: "fixed", width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle, #C3B1E133 0%, transparent 70%)", top: "50%", left: "60%", animation: "float3 7s ease-in-out infinite", pointerEvents: "none", zIndex: 0 },
  header: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 40px", borderBottom: "1px solid rgba(255,255,255,0.06)", backdropFilter: "blur(10px)", background: "rgba(13,13,26,0.85)", position: "sticky", top: 0, zIndex: 100, flexWrap: "wrap", gap: 12 },
  logo: { display: "flex", alignItems: "center", gap: 10, cursor: "pointer" },
  logoIcon: { fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 16, background: "linear-gradient(135deg,#FF6B6B,#4ECDC4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", padding: "4px 10px", border: "2px solid #FF6B6B", borderRadius: 8 },
  logoText: { fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 20, color: "#fff" },
  navLink: { color: "#aaa", textDecoration: "none", fontSize: 15, fontWeight: 500 },
  btnOutline: { padding: "8px 20px", borderRadius: 10, border: "1.5px solid rgba(255,255,255,0.2)", background: "transparent", color: "#fff", cursor: "pointer", fontSize: 14, fontWeight: 500, fontFamily: "'DM Sans',sans-serif" },
  btnPrimary: { padding: "8px 20px", borderRadius: 10, border: "none", background: "linear-gradient(135deg,#FF6B6B,#FF8E53)", color: "#fff", cursor: "pointer", fontSize: 14, fontWeight: 600, fontFamily: "'DM Sans',sans-serif" },
  hero: { textAlign: "center", padding: "80px 24px 60px", position: "relative", zIndex: 1, animation: "fadeUp .7s ease both" },
  heroBadge: { display: "inline-block", padding: "6px 16px", borderRadius: 20, background: "rgba(255,107,107,0.15)", border: "1px solid rgba(255,107,107,0.3)", color: "#FF6B6B", fontSize: 13, fontWeight: 500, marginBottom: 24 },
  heroTitle: { fontFamily: "'Syne',sans-serif", fontSize: "clamp(44px,8vw,88px)", fontWeight: 800, lineHeight: 1.05, color: "#fff", marginBottom: 20 },
  heroGrad: { background: "linear-gradient(135deg,#FF6B6B,#FFE66D,#4ECDC4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" },
  heroSub: { fontSize: 18, color: "#999", marginBottom: 36, maxWidth: 520, margin: "0 auto 36px" },
  statsRow: { display: "flex", justifyContent: "center", gap: 20, padding: "40px 24px", flexWrap: "wrap", position: "relative", zIndex: 1 },
  statCard: { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: "24px 32px", textAlign: "center", backdropFilter: "blur(10px)", minWidth: 140 },
  sectionTitle: { fontFamily: "'Syne',sans-serif", fontSize: 28, fontWeight: 800, color: "#fff" },
  searchBar: { display: "flex", alignItems: "center", background: "rgba(255,255,255,0.05)", border: "1.5px solid rgba(255,255,255,0.12)", borderRadius: 14, padding: "8px 8px 8px 16px", width: "100%", maxWidth: 560 },
  searchInput: { flex: 1, background: "transparent", border: "none", color: "#fff", fontSize: 15, fontFamily: "'DM Sans',sans-serif" },
  searchBtn: { padding: "9px 22px", borderRadius: 10, border: "none", background: "linear-gradient(135deg,#FF6B6B,#FF8E53)", color: "#fff", cursor: "pointer", fontWeight: 600, fontSize: 14, fontFamily: "'DM Sans',sans-serif" },
  pill: { padding: "8px 18px", borderRadius: 24, border: "1.5px solid rgba(255,255,255,0.12)", background: "transparent", color: "#aaa", cursor: "pointer", fontSize: 13, fontWeight: 500, fontFamily: "'DM Sans',sans-serif" },
  pillActive: { background: "linear-gradient(135deg,#FF6B6B,#FF8E53)", border: "1.5px solid transparent", color: "#fff" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(270px, 1fr))", gap: 22 },
  card: { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, overflow: "hidden" },
  orderBtn: { width: "100%", padding: "12px", borderRadius: 12, border: "none", fontWeight: 700, fontSize: 14, cursor: "pointer", fontFamily: "'DM Sans',sans-serif" },
  authWrap: { display: "flex", justifyContent: "center", alignItems: "center", minHeight: "calc(100vh - 70px)", padding: 24, position: "relative", zIndex: 1 },
  authCard: { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, padding: 36, width: "100%", maxWidth: 440, backdropFilter: "blur(10px)" },
  label: { display: "block", color: "#aaa", fontSize: 13, fontWeight: 500, marginBottom: 6 },
  input: { width: "100%", background: "rgba(255,255,255,0.06)", border: "1.5px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "11px 14px", color: "#fff", fontSize: 14, fontFamily: "'DM Sans',sans-serif", marginBottom: 0 },
  errBox: { background: "rgba(255,107,107,0.15)", border: "1px solid rgba(255,107,107,0.3)", color: "#FF6B6B", padding: "12px 16px", borderRadius: 10, marginBottom: 16, fontSize: 14 },
};
