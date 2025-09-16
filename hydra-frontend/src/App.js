import { useEffect, useState } from "react";

export default function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("access_token"));

  // Handle OAuth2 redirect callback
  useEffect(() => {
    const hashParams = new URLSearchParams(window.location.hash.substring(1));
    const accessToken = hashParams.get("access_token");
    const returnedState = hashParams.get("state");
    const savedState = localStorage.getItem("oauth_state");

    if (accessToken) {
      // Check state matches
      if (!returnedState || returnedState !== savedState) {
        console.error("Invalid OAuth state");
        return;
      }

      localStorage.removeItem("oauth_state");
      localStorage.setItem("access_token", accessToken);
      setToken(accessToken);
      window.history.replaceState({}, document.title, "/"); // Clean URL
    }
  }, []);


  // Fetch user info from Hydra introspection endpoint
  useEffect(() => {
    if (!token) return;

    async function fetchUser() {
      try {
        const res = await fetch("http://localhost:4445/oauth2/introspect", {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Basic ${btoa("example_client:")}`,
          },
          body: new URLSearchParams({ token }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.active) {
            setUser(data);
          } else {
            setToken(null);
            localStorage.removeItem("access_token");
          }
        }
      } catch (err) {
        console.error("Failed to fetch user info:", err);
      }
    }

    fetchUser();
  }, [token]);

  function login() {
  // Generate a random state with enough entropy
  const state = Math.random().toString(36).substring(2, 18); // 16 chars
  localStorage.setItem("oauth_state", state);

  const params = new URLSearchParams({
    client_id: "example_client",        // must match Hydra client
    response_type: "token",             // implicit flow
    scope: "openid offline profile",
    redirect_uri: `${window.location.origin}/callback`,
    state: state,                        // <-- REQUIRED!
  });

  window.location.href = `http://localhost:4444/oauth2/auth?${params.toString()}`;
}


  function logout() {
    localStorage.removeItem("access_token");
    setToken(null);
    setUser(null);
  }

  return (
    <div className="p-6 font-sans max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-4">Hydra OAuth2 SPA</h1>

      {!token ? (
        <button
          onClick={login}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg"
        >
          Log In
        </button>
      ) : (
        <>
          <button
            onClick={logout}
            className="px-4 py-2 bg-gray-500 text-white rounded-lg mb-4"
          >
            Log Out
          </button>

          {user && (
            <div className="p-4 bg-gray-100 rounded">
              <h2 className="font-bold">User Info:</h2>
              <pre>{JSON.stringify(user, null, 2)}</pre>
            </div>
          )}
        </>
      )}
    </div>
  );
}
