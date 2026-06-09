import { useState } from "react";
import "./App.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/v1";
const API_ENDPOINT = `${API_BASE_URL.replace(/\/$/, "")}/`;

function App() {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedButton, setSelectedButton] = useState("");
  const [responseText, setResponseText] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleFetch = async (buttonName, method) => {
    setIsLoading(true);
    setSelectedButton(buttonName);
    setResponseText("");
    setErrorMessage("");

    try {
      const response = await fetch(API_ENDPOINT, { method });
      const text = await response.text();

      if (!response.ok) {
        throw new Error(text || `Request failed with ${response.status}`);
      }

      setResponseText(text);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Request failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="app-shell">
      <section className="api-card" aria-labelledby="app-title">
        <div className="api-card__header">
          <p className="api-card__label">Backend connection test</p>
          <h1 id="app-title">Restore AI API</h1>
          <p className="api-card__description">
            Click a button to call the Spring backend and show the response.
          </p>
        </div>

        <div className="button-group" aria-label="API request buttons">
          <button
            type="button"
            onClick={() => handleFetch("Button 1", "GET")}
            disabled={isLoading}
          >
            Button 1
            <span>GET /</span>
          </button>
          <button
            type="button"
            onClick={() => handleFetch("Button 2", "POST")}
            disabled={isLoading}
          >
            Button 2
            <span>POST /</span>
          </button>
        </div>

        <section className="result-panel" aria-live="polite">
          <div className="result-panel__meta">
            <span>Result</span>
            <strong>{selectedButton || "No request yet"}</strong>
          </div>
          <pre>
            {isLoading
              ? "Loading..."
              : errorMessage || responseText || "Waiting for a response."}
          </pre>
        </section>
      </section>
    </main>
  );
}

export default App;
