"use client";
import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function CardPage({ params }) {
  const cardId = params.id.toUpperCase();
  const [card, setCard] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState("view");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(true);
  const [msg, setMsg] = useState("");

  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [links, setLinks] = useState([{ platform: "Instagram", url: "" }]);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    const { data: authData } = await supabase.auth.getUser();
    setUser(authData?.user || null);

    const { data: cardData } = await supabase
      .from("cards")
      .select("*")
      .eq("id", cardId)
      .single();

    if (cardData) {
      setCard(cardData);
      setDisplayName(cardData.display_name || "");
      setUsername(cardData.username || "");
      setBio(cardData.bio || "");
      setAvatarUrl(cardData.avatar_url || "");
      setLinks(cardData.links?.length ? cardData.links : [{ platform: "Instagram", url: "" }]);

      if (!cardData.is_claimed) {
        setMode("auth");
      } else if (authData?.user && authData.user.id === cardData.owner_id) {
        setMode("edit");
      } else {
        setMode("view");
      }
    }
    setLoading(false);
  }

  async function handleAuth(e) {
    e.preventDefault();
    setMsg("Processing...");
    const { data, error } = isSignUp
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });

    if (error) return setMsg(error.message);

    if (data.user && !card.is_claimed) {
      await supabase
        .from("cards")
        .update({ owner_id: data.user.id, is_claimed: true })
        .eq("id", cardId);
    }
    setMsg("");
    loadData();
  }

  async function saveProfile(e) {
    e.preventDefault();
    setMsg("Saving...");
    const cleanLinks = links.filter((l) => l.url.trim() !== "");
    const { error } = await supabase
      .from("cards")
      .update({
        display_name: displayName,
        username,
        bio,
        avatar_url: avatarUrl,
        links: cleanLinks,
      })
      .eq("id", cardId);

    setMsg(error ? error.message : "Saved!");
    if (!error) loadData();
  }

  if (loading) return <div style={styles.container}>Loading Tavencio...</div>;
  if (!card) return <div style={styles.container}>Invalid Card ID: {cardId}</div>;

  return (
    <div style={styles.container}>
      <div style={styles.box}>
        <p style={styles.brand}>TAVENCIO</p>

        {mode === "auth" && (
          <>
            <h1 style={styles.title}>
              {card.is_claimed ? "Sign in to edit" : "Link your Tavencio card"}
            </h1>
            <p style={styles.sub}>Card ID: {cardId}</p>
            <form onSubmit={handleAuth} style={styles.form}>
              <input
                style={styles.input}
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <input
                style={styles.input}
                type="password"
                placeholder="Password (min 6 chars)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button style={styles.btn} type="submit">
                {isSignUp ? "Claim & Continue" : "Sign In"}
              </button>
            </form>
            <p style={styles.linkText} onClick={() => setIsSignUp(!isSignUp)}>
              {isSignUp ? "Already have an account? Sign in" : "Need an account? Sign up"}
            </p>
            {msg && <p style={styles.msg}>{msg}</p>}
          </>
        )}

        {mode === "edit" && (
          <>
            <h1 style={styles.title}>Edit Profile</h1>
            <form onSubmit={saveProfile} style={styles.form}>
              <input
                style={styles.input}
                placeholder="Profile Photo URL (optional)"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
              />
              <input
                style={styles.input}
                placeholder="Display Name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
              />
              <input
                style={styles.input}
                placeholder="Username (e.g. @warde)"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
              <textarea
                style={styles.input}
                placeholder="Bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />

              <p style={styles.label}>Social Media Links</p>
              {links.map((item, i) => (
                <div key={i} style={{ display: "flex", gap: "6px" }}>
                  <input
                    style={{ ...styles.input, width: "38%" }}
                    placeholder="App (FB, IG)"
                    value={item.platform}
                    onChange={(e) => {
                      const copy = [...links];
                      copy[i].platform = e.target.value;
                      setLinks(copy);
                    }}
                  />
                  <input
                    style={{ ...styles.input, width: "62%" }}
                    placeholder="https://..."
                    value={item.url}
                    onChange={(e) => {
                      const copy = [...links];
                      copy[i].url = e.target.value;
                      setLinks(copy);
                    }}
                  />
                </div>
              ))}
              <button
                type="button"
                style={styles.secBtn}
                onClick={() => setLinks([...links, { platform: "", url: "" }])}
              >
                + Add Social Link
              </button>

              <button style={styles.btn} type="submit">Save Changes</button>
              <button
                type="button"
                style={styles.secBtn}
                onClick={() => setMode("view")}
              >
                Preview Public Profile
              </button>
            </form>
            {msg && <p style={styles.msg}>{msg}</p>}
          </>
        )}

        {mode === "view" && (
          <>
            {avatarUrl && <img src={avatarUrl} alt="Avatar" style={styles.avatar} />}
            <h1 style={styles.title}>{displayName || "Tavencio User"}</h1>
            {username && <p style={styles.sub}>{username}</p>}
            {bio && <p style={styles.bio}>{bio}</p>}

            <div style={styles.linksList}>
              {links.map((l, i) => (
                <a
                  key={i}
                  href={l.url.startsWith("http") ? l.url : `https://${l.url}`}
                  target="_blank"
                  rel="noreferrer"
                  style={styles.socialBtn}
                >
                  {l.platform || "Link"}
                </a>
              ))}
            </div>

            <p
              style={styles.linkText}
              onClick={() => setMode(user?.id === card.owner_id ? "edit" : "auth")}
            >
              {user?.id === card.owner_id ? "Edit Profile" : "Owner Login"}
            </p>
          </>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#0a0a0a",
    color: "#ffffff",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px",
    fontFamily: "sans-serif",
  },
  box: {
    width: "100%",
    maxWidth: "400px",
    backgroundColor: "#141414",
    padding: "28px",
    borderRadius: "20px",
    border: "1px solid #262626",
    textAlign: "center",
  },
  brand: { letterSpacing: "4px", fontSize: "12px", color: "#888", marginBottom: "16px" },
  title: { fontSize: "22px", marginBottom: "6px" },
  sub: { fontSize: "13px", color: "#999", marginBottom: "16px" },
  bio: { fontSize: "14px", color: "#ccc", marginBottom: "20px" },
  form: { display: "flex", flexDirection: "column", gap: "10px" },
  input: {
    padding: "12px",
    borderRadius: "10px",
    border: "1px solid #333",
    backgroundColor: "#1f1f1f",
    color: "#fff",
    fontSize: "14px",
  },
  label: { textAlign: "left", fontSize: "13px", color: "#aaa", marginTop: "6px" },
  btn: {
    padding: "12px",
    borderRadius: "10px",
    border: "none",
    backgroundColor: "#fff",
    color: "#000",
    fontWeight: "bold",
    cursor: "pointer",
    marginTop: "6px",
  },
  secBtn: {
    padding: "10px",
    borderRadius: "10px",
    border: "1px solid #333",
    backgroundColor: "transparent",
    color: "#fff",
    cursor: "pointer",
  },
  linksList: { display: "flex", flexDirection: "column", gap: "10px", marginTop: "16px" },
  socialBtn: {
    padding: "14px",
    borderRadius: "12px",
    backgroundColor: "#222",
    color: "#fff",
    textDecoration: "none",
    fontWeight: "bold",
    border: "1px solid #333",
  },
  avatar: { width: "84px", height: "84px", borderRadius: "50%", objectFit: "cover", marginBottom: "12px" },
  linkText: { fontSize: "12px", color: "#888", marginTop: "16px", cursor: "pointer" },
