import { useState, useReducer, useRef, useEffect, useCallback } from "react";

// ─── SEED DATA ───────────────────────────────────────────────────────────────
const now = Date.now();
const mins = (n) => n * 60000;

const INITIAL_CLIENTS = [
  {
    id: "c1",
    name: "Sarah Mitchell",
    business: "Sunshine Care Home",
    email: "sarah@sunshinecare.co.uk",
    username: "sarah_sunshine",
    password: "Care1234",
    status: "Active",
    messages: [
      { id: "m1", sender: "client", text: "Hi! We need new social media content for February. We're running a Valentine's themed open day and need some eye-catching graphics for Facebook and Instagram.", time: now - mins(320), read: true },
      { id: "m2", sender: "admin", text: "Lovely idea, Sarah! I'll get some concepts together. Could you send over your logo and any photos from previous events so I can match the style?", time: now - mins(280), read: true },
      { id: "m3", sender: "client", text: "Of course! Here's our latest logo. I'll send event photos shortly. We'd love warm pinks and golds if possible.", time: now - mins(120), read: false },
      { id: "m4", sender: "client", text: "Also, could we get a short video reel for TikTok? Our residents love being on camera!", time: now - mins(60), read: false },
    ],
  },
  {
    id: "c2",
    name: "James Okafor",
    business: "Oakfield Residential",
    email: "james@oakfield.co.uk",
    username: "james_oak",
    password: "Oak5678",
    status: "Active",
    messages: [
      { id: "m5", sender: "admin", text: "Hi James, your March content calendar is ready. I've scheduled 12 posts across Facebook and LinkedIn. Let me know if you'd like any changes.", time: now - mins(1440), read: true },
      { id: "m6", sender: "client", text: "That looks brilliant, thank you! The only change — can we swap the Thursday post to highlight our new sensory garden instead?", time: now - mins(1200), read: true },
      { id: "m7", sender: "admin", text: "Absolutely, I'll update that today and send a preview by end of day. Great addition!", time: now - mins(1100), read: true },
    ],
  },
  {
    id: "c3",
    name: "Linda Patel",
    business: "Meadowbrook Lodge",
    email: "linda@meadowbrook.co.uk",
    username: "linda_meadow",
    password: "Mead9012",
    status: "Pending",
    messages: [
      { id: "m8", sender: "admin", text: "Welcome to UKBA, Linda! I've set up your account. Once you're ready, just send through your branding guidelines and we'll get started on your first content pack.", time: now - mins(4320), read: true },
      { id: "m9", sender: "client", text: "Thanks so much! I've attached our brand colours and logo. We'd love to start with a welcome post for our new manager — her name is Priya and she starts on Monday.", time: now - mins(200), read: false },
    ],
  },
];

// ─── REDUCER ─────────────────────────────────────────────────────────────────
function appReducer(state, action) {
  switch (action.type) {
    case "LOGIN":
      return { ...state, user: action.payload };
    case "LOGOUT":
      return { ...state, user: null, activeClient: null };
    case "SET_ACTIVE_CLIENT":
      return { ...state, activeClient: action.payload };
    case "BACK_TO_DASHBOARD":
      return { ...state, activeClient: null };
    case "ADD_CLIENT": {
      return { ...state, clients: [...state.clients, action.payload], showAddModal: false };
    }
    case "TOGGLE_ADD_MODAL":
      return { ...state, showAddModal: !state.showAddModal };
    case "SEND_MESSAGE": {
      const { clientId, message } = action.payload;
      return {
        ...state,
        clients: state.clients.map((c) =>
          c.id === clientId ? { ...c, messages: [...c.messages, message] } : c
        ),
      };
    }
    case "MARK_READ": {
      const { clientId, role } = action.payload;
      return {
        ...state,
        clients: state.clients.map((c) =>
          c.id === clientId
            ? {
                ...c,
                messages: c.messages.map((m) =>
                  role === "admin" && m.sender === "client" ? { ...m, read: true } : m
                ),
              }
            : c
        ),
      };
    }
    default:
      return state;
  }
}

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const COLORS = {
  bg: "#0a0a0a",
  card: "#1a1a1a",
  teal: "#006D75",
  tealLight: "#008B94",
  gold: "#FFD700",
  white: "#ffffff",
  grey: "#cccccc",
  darkGrey: "#2a2a2a",
  red: "#ff3b30",
  green: "#34c759",
  orange: "#ff9500",
  border: "#006D7533",
};

function formatTime(ts) {
  const d = new Date(ts);
  const now = new Date();
  const diff = now - d;
  if (diff < 60000) return "Just now";
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function generatePassword() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  let pw = "";
  for (let i = 0; i < 8; i++) pw += chars[Math.floor(Math.random() * chars.length)];
  return pw;
}

function slugify(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}

function getUnreadCount(client) {
  return client.messages.filter((m) => m.sender === "client" && !m.read).length;
}

// ─── STYLES ──────────────────────────────────────────────────────────────────
const S = {
  app: {
    background: COLORS.bg,
    minHeight: "100vh",
    fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
    color: COLORS.white,
  },
  nav: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "16px 32px",
    background: "#111111",
    borderBottom: `1px solid ${COLORS.border}`,
    position: "sticky",
    top: 0,
    zIndex: 100,
    backdropFilter: "blur(12px)",
  },
  logo: {
    fontSize: "28px",
    fontWeight: 800,
    color: COLORS.gold,
    letterSpacing: "3px",
    fontFamily: "'Space Mono', monospace",
  },
  navTitle: {
    fontSize: "15px",
    color: COLORS.grey,
    letterSpacing: "1px",
    textTransform: "uppercase",
  },
  navRight: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  navUser: {
    fontSize: "14px",
    color: COLORS.grey,
  },
  btn: {
    padding: "10px 22px",
    borderRadius: "8px",
    border: "none",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: "14px",
    transition: "all 0.2s ease",
    fontFamily: "inherit",
  },
  btnPrimary: {
    background: COLORS.teal,
    color: COLORS.white,
  },
  btnGold: {
    background: COLORS.gold,
    color: "#000",
  },
  btnOutline: {
    background: "transparent",
    border: `1px solid ${COLORS.grey}55`,
    color: COLORS.grey,
  },
  container: {
    maxWidth: "1280px",
    margin: "0 auto",
    padding: "32px 24px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))",
    gap: "24px",
  },
  card: {
    background: COLORS.card,
    borderRadius: "16px",
    border: `1px solid ${COLORS.border}`,
    padding: "24px",
    cursor: "pointer",
    transition: "all 0.3s cubic-bezier(0.4,0,0.2,1)",
    position: "relative",
    overflow: "hidden",
  },
  statusBadge: (status) => ({
    display: "inline-block",
    padding: "4px 12px",
    borderRadius: "20px",
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "0.5px",
    textTransform: "uppercase",
    background:
      status === "Active" ? COLORS.green + "22" : status === "Paused" ? COLORS.orange + "22" : COLORS.grey + "22",
    color: status === "Active" ? COLORS.green : status === "Paused" ? COLORS.orange : COLORS.grey,
    border: `1px solid ${status === "Active" ? COLORS.green + "44" : status === "Paused" ? COLORS.orange + "44" : COLORS.grey + "44"}`,
  }),
  notifDot: {
    position: "absolute",
    top: "-4px",
    right: "-4px",
    width: "22px",
    height: "22px",
    borderRadius: "50%",
    background: COLORS.red,
    border: `3px solid ${COLORS.card}`,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "11px",
    fontWeight: 700,
    color: COLORS.white,
    boxShadow: `0 0 12px ${COLORS.red}88`,
    animation: "pulse 2s infinite",
  },
  input: {
    width: "100%",
    padding: "12px 16px",
    background: COLORS.darkGrey,
    border: `1px solid ${COLORS.grey}33`,
    borderRadius: "10px",
    color: COLORS.white,
    fontSize: "14px",
    fontFamily: "inherit",
    outline: "none",
    transition: "border-color 0.2s",
    boxSizing: "border-box",
  },
  modal: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "rgba(0,0,0,0.75)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 200,
    backdropFilter: "blur(8px)",
  },
  modalContent: {
    background: COLORS.card,
    borderRadius: "20px",
    border: `1px solid ${COLORS.border}`,
    padding: "36px",
    width: "100%",
    maxWidth: "520px",
    maxHeight: "90vh",
    overflowY: "auto",
  },
  chatBubble: (isAdmin) => ({
    maxWidth: "75%",
    padding: "14px 18px",
    borderRadius: isAdmin ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
    background: isAdmin ? COLORS.teal : COLORS.darkGrey,
    color: COLORS.white,
    fontSize: "14px",
    lineHeight: "1.55",
    wordBreak: "break-word",
  }),
  chatRow: (isAdmin) => ({
    display: "flex",
    justifyContent: isAdmin ? "flex-end" : "flex-start",
    marginBottom: "16px",
    animation: "fadeIn 0.3s ease",
  }),
};

// ─── KEYFRAMES ───────────────────────────────────────────────────────────────
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Space+Mono:wght@700&display=swap');
    
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { background: ${COLORS.bg}; }
    
    @keyframes pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.15); }
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes slideUp {
      from { opacity: 0; transform: translateY(24px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes cardIn {
      from { opacity: 0; transform: translateY(20px) scale(0.97); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    
    ::-webkit-scrollbar { width: 6px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: ${COLORS.grey}33; border-radius: 3px; }
    
    input:focus, textarea:focus, select:focus {
      border-color: ${COLORS.teal} !important;
      box-shadow: 0 0 0 3px ${COLORS.teal}22;
    }
    
    ::placeholder { color: ${COLORS.grey}88; }
  `}</style>
);

// ─── COMPONENTS ──────────────────────────────────────────────────────────────

// ── Login Screen ──
function LoginScreen({ onLogin, clients }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [hovering, setHovering] = useState(false);

  const handleLogin = () => {
    setError("");
    if (username === "admin" && password === "UKBA2026admin") {
      onLogin({ role: "admin", name: "Admin" });
      return;
    }
    const client = clients.find((c) => c.username === username && c.password === password);
    if (client) {
      onLogin({ role: "client", name: client.name, clientId: client.id });
      return;
    }
    setError("Incorrect username or password. Please try again.");
  };

  return (
    <div style={{ ...S.app, display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
      <div style={{ width: "100%", maxWidth: "420px", padding: "24px", animation: "slideUp 0.6s ease" }}>
        {/* Decorative top line */}
        <div style={{ width: "60px", height: "3px", background: COLORS.teal, borderRadius: "2px", margin: "0 auto 40px" }} />
        
        <div style={{ textAlign: "center", marginBottom: "48px" }}>
          <div style={{ ...S.logo, fontSize: "42px", marginBottom: "12px" }}>UKBA</div>
          <div style={{ color: COLORS.grey, fontSize: "14px", letterSpacing: "2px", textTransform: "uppercase" }}>
            Client Portal
          </div>
        </div>

        <div style={{ ...S.modalContent, background: COLORS.card, border: `1px solid ${COLORS.border}` }}>
          <div style={{ marginBottom: "24px" }}>
            <label style={{ display: "block", marginBottom: "8px", fontSize: "13px", color: COLORS.grey, fontWeight: 500 }}>
              Username
            </label>
            <input
              style={S.input}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            />
          </div>
          <div style={{ marginBottom: "28px" }}>
            <label style={{ display: "block", marginBottom: "8px", fontSize: "13px", color: COLORS.grey, fontWeight: 500 }}>
              Password
            </label>
            <input
              style={S.input}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            />
          </div>

          {error && (
            <div style={{ color: COLORS.red, fontSize: "13px", marginBottom: "16px", textAlign: "center" }}>
              {error}
            </div>
          )}

          <button
            onClick={handleLogin}
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => setHovering(false)}
            style={{
              ...S.btn,
              ...S.btnPrimary,
              width: "100%",
              padding: "14px",
              fontSize: "15px",
              background: hovering ? COLORS.tealLight : COLORS.teal,
              transform: hovering ? "translateY(-1px)" : "none",
              boxShadow: hovering ? `0 8px 24px ${COLORS.teal}44` : "none",
            }}
          >
            Sign In
          </button>
        </div>

        <div style={{ textAlign: "center", marginTop: "32px", color: COLORS.grey + "66", fontSize: "12px" }}>
          UK Business Automations © 2026
        </div>
      </div>
    </div>
  );
}

// ── Navbar ──
function Navbar({ user, pageTitle, dispatch }) {
  const [hoverLogout, setHoverLogout] = useState(false);

  return (
    <nav style={S.nav}>
      <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
        <span style={S.logo}>UKBA</span>
        {user.role === "admin" && (
          <button
            onClick={() => dispatch({ type: "BACK_TO_DASHBOARD" })}
            style={{ ...S.btn, ...S.btnOutline, padding: "6px 14px", fontSize: "12px" }}
          >
            Dashboard
          </button>
        )}
      </div>
      <span style={S.navTitle}>{pageTitle}</span>
      <div style={S.navRight}>
        <span style={S.navUser}>
          <span style={{ color: COLORS.gold, fontWeight: 600 }}>{user.name}</span>
          {user.role === "admin" && (
            <span style={{ marginLeft: "8px", fontSize: "11px", padding: "3px 8px", background: COLORS.teal + "33", borderRadius: "4px", color: COLORS.teal }}>
              ADMIN
            </span>
          )}
        </span>
        <button
          onClick={() => dispatch({ type: "LOGOUT" })}
          onMouseEnter={() => setHoverLogout(true)}
          onMouseLeave={() => setHoverLogout(false)}
          style={{
            ...S.btn,
            ...S.btnOutline,
            padding: "8px 16px",
            fontSize: "13px",
            borderColor: hoverLogout ? COLORS.red + "88" : COLORS.grey + "33",
            color: hoverLogout ? COLORS.red : COLORS.grey,
          }}
        >
          Logout
        </button>
      </div>
    </nav>
  );
}

// ── Status Badge ──
function StatusBadge({ status }) {
  return <span style={S.statusBadge(status)}>{status}</span>;
}

// ── Client Card ──
function ClientCard({ client, onClick, index }) {
  const [hover, setHover] = useState(false);
  const unread = getUnreadCount(client);
  const lastMsg = client.messages[client.messages.length - 1];
  const lastText = lastMsg ? (lastMsg.text.length > 60 ? lastMsg.text.slice(0, 60) + "…" : lastMsg.text) : "No messages yet";

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        ...S.card,
        transform: hover ? "translateY(-4px) scale(1.01)" : "none",
        borderColor: hover ? COLORS.teal + "88" : COLORS.border,
        boxShadow: hover ? `0 12px 40px ${COLORS.teal}18` : "none",
        animation: `cardIn 0.5s ease ${index * 0.08}s both`,
      }}
    >
      {/* Notification dot */}
      {unread > 0 && (
        <div style={{ position: "absolute", top: "12px", right: "12px" }}>
          <div style={S.notifDot}>{unread}</div>
        </div>
      )}

      {/* Top accent line */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "3px",
          background: `linear-gradient(90deg, ${COLORS.teal}, ${COLORS.gold})`,
          borderRadius: "16px 16px 0 0",
          opacity: hover ? 1 : 0,
          transition: "opacity 0.3s",
        }}
      />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
        <div>
          <div style={{ fontSize: "18px", fontWeight: 700, marginBottom: "4px" }}>{client.name}</div>
          <div style={{ fontSize: "13px", color: COLORS.grey }}>{client.business}</div>
        </div>
        <StatusBadge status={client.status} />
      </div>

      <div style={{ fontSize: "13px", color: COLORS.grey + "bb", lineHeight: "1.5", marginBottom: "12px", minHeight: "40px" }}>
        {lastText}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: "11px", color: COLORS.grey + "88" }}>
          {lastMsg ? formatTime(lastMsg.time) : "—"}
        </span>
        <span style={{ fontSize: "12px", color: COLORS.teal, fontWeight: 600, opacity: hover ? 1 : 0, transition: "opacity 0.2s" }}>
          Open →
        </span>
      </div>
    </div>
  );
}

// ── Add Client Modal ──
function AddClientModal({ dispatch }) {
  const [form, setForm] = useState({
    name: "",
    business: "",
    email: "",
    username: "",
    password: generatePassword(),
    status: "Active",
  });
  const [autoUser, setAutoUser] = useState(true);

  const updateField = (field, value) => {
    const next = { ...form, [field]: value };
    if (field === "business" && autoUser) {
      next.username = slugify(value);
    }
    if (field === "username") setAutoUser(false);
    setForm(next);
  };

  const handleCreate = () => {
    if (!form.name || !form.business) return;
    dispatch({
      type: "ADD_CLIENT",
      payload: {
        id: "c" + Date.now(),
        name: form.name,
        business: form.business,
        email: form.email,
        username: form.username || slugify(form.business),
        password: form.password,
        status: form.status,
        messages: [],
      },
    });
  };

  const fieldStyle = { marginBottom: "20px" };
  const labelStyle = { display: "block", marginBottom: "6px", fontSize: "13px", color: COLORS.grey, fontWeight: 500 };

  return (
    <div style={S.modal} onClick={() => dispatch({ type: "TOGGLE_ADD_MODAL" })}>
      <div style={{ ...S.modalContent, animation: "slideUp 0.3s ease" }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "28px" }}>
          <h2 style={{ fontSize: "22px", fontWeight: 700 }}>Add New Client</h2>
          <button
            onClick={() => dispatch({ type: "TOGGLE_ADD_MODAL" })}
            style={{ ...S.btn, ...S.btnOutline, padding: "6px 12px", fontSize: "18px", lineHeight: 1 }}
          >
            ×
          </button>
        </div>

        <div style={fieldStyle}>
          <label style={labelStyle}>Client Name</label>
          <input style={S.input} value={form.name} onChange={(e) => updateField("name", e.target.value)} placeholder="First and last name" />
        </div>
        <div style={fieldStyle}>
          <label style={labelStyle}>Business Name</label>
          <input style={S.input} value={form.business} onChange={(e) => updateField("business", e.target.value)} placeholder="Company name" />
        </div>
        <div style={fieldStyle}>
          <label style={labelStyle}>Email Address</label>
          <input style={S.input} type="email" value={form.email} onChange={(e) => updateField("email", e.target.value)} placeholder="email@example.co.uk" />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", ...fieldStyle }}>
          <div>
            <label style={labelStyle}>Username</label>
            <input style={S.input} value={form.username} onChange={(e) => updateField("username", e.target.value)} placeholder="login_username" />
          </div>
          <div>
            <label style={labelStyle}>Password</label>
            <input style={{ ...S.input, fontFamily: "monospace", letterSpacing: "1px" }} value={form.password} onChange={(e) => updateField("password", e.target.value)} />
          </div>
        </div>
        <div style={fieldStyle}>
          <label style={labelStyle}>Status</label>
          <select
            value={form.status}
            onChange={(e) => updateField("status", e.target.value)}
            style={{ ...S.input, cursor: "pointer", appearance: "none" }}
          >
            <option value="Active">Active</option>
            <option value="Paused">Paused</option>
            <option value="Pending">Pending</option>
          </select>
        </div>

        <button
          onClick={handleCreate}
          style={{ ...S.btn, ...S.btnGold, width: "100%", padding: "14px", fontSize: "15px", marginTop: "8px" }}
        >
          Create Client
        </button>
      </div>
    </div>
  );
}

// ── Chat / Message Thread ──
function MessageThread({ client, user, dispatch }) {
  const [text, setText] = useState("");
  const scrollRef = useRef(null);
  const fileRef = useRef(null);
  const isAdmin = user.role === "admin";

  // Mark messages as read when admin opens a client thread
  useEffect(() => {
    if (isAdmin) {
      dispatch({ type: "MARK_READ", payload: { clientId: client.id, role: "admin" } });
    }
  }, [client.id, isAdmin, dispatch]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [client.messages.length]);

  const sendMessage = () => {
    if (!text.trim()) return;
    dispatch({
      type: "SEND_MESSAGE",
      payload: {
        clientId: client.id,
        message: {
          id: "m" + Date.now(),
          sender: isAdmin ? "admin" : "client",
          text: text.trim(),
          time: Date.now(),
          read: false,
        },
      },
    });
    setText("");
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      dispatch({
        type: "SEND_MESSAGE",
        payload: {
          clientId: client.id,
          message: {
            id: "m" + Date.now(),
            sender: isAdmin ? "admin" : "client",
            text: `📎 Uploaded: ${file.name}`,
            time: Date.now(),
            read: false,
            image: ev.target.result,
            fileName: file.name,
          },
        },
      });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const [hoverSend, setHoverSend] = useState(false);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 73px)" }}>
      {/* Header */}
      <div
        style={{
          padding: "20px 32px",
          borderBottom: `1px solid ${COLORS.border}`,
          display: "flex",
          alignItems: "center",
          gap: "16px",
          background: "#111111",
        }}
      >
        {isAdmin && (
          <button
            onClick={() => dispatch({ type: "BACK_TO_DASHBOARD" })}
            style={{ ...S.btn, ...S.btnOutline, padding: "8px 14px", fontSize: "13px" }}
          >
            ← Back
          </button>
        )}
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: "18px", fontWeight: 700 }}>{client.name}</div>
          <div style={{ fontSize: "13px", color: COLORS.grey }}>{client.business}</div>
        </div>
        <StatusBadge status={client.status} />
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "24px 32px",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {client.messages.length === 0 && (
          <div style={{ textAlign: "center", color: COLORS.grey + "88", marginTop: "60px", fontSize: "14px" }}>
            No messages yet. Start the conversation below.
          </div>
        )}
        {client.messages.map((msg) => {
          const isMine = (isAdmin && msg.sender === "admin") || (!isAdmin && msg.sender === "client");
          return (
            <div key={msg.id} style={S.chatRow(isMine)}>
              <div style={{ maxWidth: "75%" }}>
                <div style={{ fontSize: "11px", color: COLORS.grey + "88", marginBottom: "4px", textAlign: isMine ? "right" : "left" }}>
                  {msg.sender === "admin" ? "Admin" : client.name} · {formatTime(msg.time)}
                </div>
                <div style={S.chatBubble(isMine)}>
                  {msg.text}
                  {msg.image && (
                    <div style={{ marginTop: "10px" }}>
                      <img
                        src={msg.image}
                        alt={msg.fileName}
                        style={{ maxWidth: "200px", maxHeight: "160px", borderRadius: "10px", display: "block" }}
                      />
                      <a
                        href={msg.image}
                        download={msg.fileName}
                        style={{ fontSize: "11px", color: COLORS.gold, marginTop: "6px", display: "inline-block" }}
                      >
                        ⬇ Download {msg.fileName}
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Input bar */}
      <div
        style={{
          padding: "16px 32px",
          borderTop: `1px solid ${COLORS.border}`,
          background: "#111111",
          display: "flex",
          gap: "12px",
          alignItems: "center",
        }}
      >
        <input type="file" ref={fileRef} style={{ display: "none" }} accept="image/*" onChange={handleFileUpload} />
        <button
          onClick={() => fileRef.current?.click()}
          style={{
            ...S.btn,
            ...S.btnOutline,
            padding: "10px 14px",
            fontSize: "18px",
            lineHeight: 1,
            borderRadius: "10px",
          }}
          title="Attach image"
        >
          📎
        </button>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="Type your message..."
          style={{ ...S.input, flex: 1 }}
        />
        <button
          onClick={sendMessage}
          onMouseEnter={() => setHoverSend(true)}
          onMouseLeave={() => setHoverSend(false)}
          style={{
            ...S.btn,
            ...S.btnPrimary,
            padding: "10px 24px",
            background: hoverSend ? COLORS.tealLight : COLORS.teal,
            transform: hoverSend ? "scale(1.03)" : "none",
          }}
        >
          Send
        </button>
      </div>
    </div>
  );
}

// ── Admin Dashboard ──
function AdminDashboard({ clients, dispatch, state }) {
  const [hoverAdd, setHoverAdd] = useState(false);
  const totalUnread = clients.reduce((sum, c) => sum + getUnreadCount(c), 0);

  return (
    <div style={S.container}>
      {/* Dashboard header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "36px", animation: "fadeIn 0.4s ease" }}>
        <div>
          <h1 style={{ fontSize: "28px", fontWeight: 800, marginBottom: "6px" }}>
            Client Dashboard
          </h1>
          <p style={{ fontSize: "14px", color: COLORS.grey }}>
            {clients.length} client{clients.length !== 1 ? "s" : ""}
            {totalUnread > 0 && (
              <span style={{ color: COLORS.red, fontWeight: 600, marginLeft: "12px" }}>
                ● {totalUnread} unread message{totalUnread !== 1 ? "s" : ""}
              </span>
            )}
          </p>
        </div>
        <button
          onClick={() => dispatch({ type: "TOGGLE_ADD_MODAL" })}
          onMouseEnter={() => setHoverAdd(true)}
          onMouseLeave={() => setHoverAdd(false)}
          style={{
            ...S.btn,
            ...S.btnGold,
            transform: hoverAdd ? "translateY(-2px)" : "none",
            boxShadow: hoverAdd ? `0 8px 24px ${COLORS.gold}33` : "none",
          }}
        >
          + Add New Client
        </button>
      </div>

      {/* Client grid */}
      <div style={S.grid}>
        {clients.map((client, i) => (
          <ClientCard
            key={client.id}
            client={client}
            index={i}
            onClick={() => dispatch({ type: "SET_ACTIVE_CLIENT", payload: client.id })}
          />
        ))}
      </div>

      {/* Add client modal */}
      {state.showAddModal && <AddClientModal dispatch={dispatch} />}
    </div>
  );
}

// ─── MAIN APP ────────────────────────────────────────────────────────────────
export default function App() {
  const [state, dispatch] = useReducer(appReducer, {
    user: null,
    clients: INITIAL_CLIENTS,
    activeClient: null,
    showAddModal: false,
  });

  const handleLogin = useCallback(
    (userData) => dispatch({ type: "LOGIN", payload: userData }),
    []
  );

  // Not logged in — show login screen
  if (!state.user) {
    return (
      <>
        <GlobalStyles />
        <LoginScreen onLogin={handleLogin} clients={state.clients} />
      </>
    );
  }

  const { user, clients, activeClient } = state;

  // Client view — always show their own thread
  if (user.role === "client") {
    const myClient = clients.find((c) => c.id === user.clientId);
    if (!myClient) return null;
    return (
      <div style={S.app}>
        <GlobalStyles />
        <Navbar user={user} pageTitle="My Account" dispatch={dispatch} />
        <MessageThread client={myClient} user={user} dispatch={dispatch} />
      </div>
    );
  }

  // Admin view
  const activeClientData = activeClient ? clients.find((c) => c.id === activeClient) : null;

  return (
    <div style={S.app}>
      <GlobalStyles />
      <Navbar
        user={user}
        pageTitle={activeClientData ? activeClientData.business : "Dashboard"}
        dispatch={dispatch}
      />
      {activeClientData ? (
        <MessageThread client={activeClientData} user={user} dispatch={dispatch} />
      ) : (
        <AdminDashboard clients={clients} dispatch={dispatch} state={state} />
      )}
    </div>
  );
}
