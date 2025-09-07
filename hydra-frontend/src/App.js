import { useEffect, useState } from "react";

export default function App() {
  const [user, setUser] = useState(null);
  const [secret, setSecret] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("access_token"));

  // Check for token in URL (OAuth2 redirect)
  useEffect(() => {
    const hashParams = new URLSearchParams(window.location.hash.substring(1));
    const accessToken = hashParams.get("access_token");
    if (accessToken) {
      localStorage.setItem("access_token", accessToken);
      setToken(accessToken);
      window.history.replaceState({}, document.title, "/"); // clean URL
    }
  }, []);

  async function fetchMe() {
    try {
      const res = await fetch("/api/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setUser(await res.json());
      }
    } catch (e) {
      console.error("Failed to fetch user:", e);
    }
  }

  async function fetchSecret() {
    try {
      const res = await fetch("/api/secret", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setSecret(data.secret);
      } else if (res.status === 403) {
        alert("Your token is expired. Please log in again.");
        localStorage.removeItem("access_token");
        setToken(null);
      }
    } catch (e) {
      console.error("Failed to fetch secret:", e);
    }
  }

  function login() {
    // Redirect to Hydra's /oauth2/auth endpoint
    const params = new URLSearchParams({
      client_id: "my-client", // must match what you registered in Hydra
      response_type: "token",
      scope: "openid offline profile",
      redirect_uri: window.location.origin,
    });
    window.location.href = `http://localhost:4444/oauth2/auth?${params.toString()}`;
  }

  function logout() {
    localStorage.removeItem("access_token");
    setToken(null);
    setUser(null);
    setSecret(null);
  }

  return (
    <div className="p-6 font-sans max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-4">Hydra OAuth2 Example</h1>

      {!token ? (
        <button
          onClick={login}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg shadow"
        >
          Log In
        </button>
      ) : (
        <>
          <p className="mb-2">✅ You are logged in with a token.</p>
          <button
            onClick={logout}
            className="px-4 py-2 bg-gray-500 text-white rounded-lg shadow"
          >
            Log Out
          </button>

          <div className="mt-4">
            <button
              onClick={fetchMe}
              className="px-4 py-2 bg-green-500 text-white rounded-lg shadow"
            >
              Load User Info
            </button>

            {user && (
              <pre className="mt-2 p-2 bg-gray-100 rounded">{JSON.stringify(user, null, 2)}</pre>
            )}
          </div>

          <div className="mt-4">
            <button
              onClick={fetchSecret}
              className="px-4 py-2 bg-purple-500 text-white rounded-lg shadow"
            >
              Get Secret Data
            </button>

            {secret && <p className="mt-2 p-2 bg-yellow-100 rounded">{secret}</p>}
          </div>
        </>
      )}
    </div>
  );
}