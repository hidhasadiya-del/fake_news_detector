import React, { useState } from "react";
import axios from "axios";

function App() {
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [mode, setMode] = useState("text");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setResult(null);

      let res;

      if (mode === "url") {
        res = await axios.post("http://127.0.0.1:8000/predict-url", { url });
      } else {
        res = await axios.post("http://127.0.0.1:8000/predict", { text });
      }

      setResult(res.data);
    } catch {
      alert("Backend not connected");
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e) => {
    try {
      setLoading(true);
      setResult(null);

      const formData = new FormData();
      formData.append("file", e.target.files[0]);

      const res = await axios.post(
        "http://127.0.0.1:8000/analyze-image",
        formData
      );

      setResult(res.data);
    } catch {
      alert("Upload failed");
    } finally {
      setLoading(false);
    }
  };

  const confidence = result
    ? Math.round((result.confidence || 0) * 100)
    : 0;

  const color =
    result?.prediction === "Fake"
      ? "#ff2e63"
      : result?.prediction === "Invalid"
      ? "#f9a826"
      : "#00ffcc";

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>⚡ Fake News Detector</h1>

        {/* MODE SWITCH */}
        <div style={styles.tabs}>
          {["text", "url", "image"].map((m) => (
            <div
              key={m}
              onClick={() => setMode(m)}
              style={{
                ...styles.tab,
                borderBottom:
                  mode === m ? "3px solid #00f7ff" : "3px solid transparent",
              }}
            >
              {m.toUpperCase()}
            </div>
          ))}
        </div>

        {/* INPUT */}
        {mode === "text" && (
          <textarea
            style={styles.input}
            placeholder="Paste news or message..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        )}

        {mode === "url" && (
          <input
            style={styles.input}
            placeholder="Paste suspicious URL..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
        )}

        {mode === "image" && (
          <input
            type="file"
            onChange={handleImageUpload}
            style={{ marginBottom: "15px", color: "#fff" }}
          />
        )}

        {/* BUTTON */}
        {mode !== "image" && (
          <button style={styles.button} onClick={handleSubmit}>
            {loading ? "Analyzing..." : "⚡ Analyze"}
          </button>
        )}

        {/* RESULT */}
        {result && !loading && (
          <div style={styles.result}>
            <h2 style={{ color }}>
              {result.prediction === "Fake"
                ? "❌ Fake"
                : result.prediction === "Invalid"
                ? "⚠️ Invalid"
                : "✅ Real"}
            </h2>

            <p>Confidence: {confidence}%</p>

            {/* PROGRESS BAR */}
            <div style={styles.progress}>
              <div
                style={{
                  ...styles.progressFill,
                  width: `${confidence}%`,
                  background: color,
                }}
              />
            </div>

            {/* AI EXPLANATION */}
            <div style={styles.aiBox}>
              <strong>🧠 AI Insight</strong>
              <p>{result.ai_reason || "No explanation available"}</p>
            </div>

            {/* OCR TEXT */}
            {result.extracted_text && (
              <div style={styles.ocrBox}>
                <strong>📄 Extracted Text</strong>
                <p>{result.extracted_text}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// 🎨 STYLES
const styles = {
  page: {
    height: "100vh",
    background: "linear-gradient(135deg, #0f2027, #203a43, #2c5364)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontFamily: "Segoe UI",
  },

  card: {
    width: "500px",
    padding: "25px",
    borderRadius: "20px",
    background: "rgba(255,255,255,0.08)",
    backdropFilter: "blur(20px)",
    boxShadow: "0 0 40px rgba(0,255,255,0.2)",
    color: "white",
  },

  title: {
    textAlign: "center",
    marginBottom: "20px",
  },

  tabs: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "15px",
  },

  tab: {
    flex: 1,
    textAlign: "center",
    padding: "10px",
    cursor: "pointer",
    fontWeight: "bold",
    transition: "0.3s",
  },

  input: {
    width: "100%",
    padding: "12px",
    borderRadius: "12px",
    border: "none",
    marginBottom: "15px",
    outline: "none",
  },

  button: {
    width: "100%",
    padding: "12px",
    borderRadius: "12px",
    border: "none",
    background: "linear-gradient(45deg, #00f7ff, #00c6ff)",
    color: "#000",
    fontWeight: "bold",
    cursor: "pointer",
    boxShadow: "0 0 15px #00f7ff",
    transition: "0.3s",
  },

  result: {
    marginTop: "20px",
    padding: "15px",
    borderRadius: "15px",
    background: "rgba(255,255,255,0.1)",
  },

  progress: {
    height: "8px",
    background: "#333",
    borderRadius: "10px",
    marginTop: "8px",
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    transition: "0.5s",
  },

  aiBox: {
    marginTop: "15px",
    padding: "12px",
    borderRadius: "10px",
    background: "rgba(0,0,0,0.4)",
  },

  ocrBox: {
    marginTop: "10px",
    padding: "10px",
    borderRadius: "10px",
    background: "rgba(255,255,255,0.05)",
    fontSize: "13px",
  },
};

export default App;