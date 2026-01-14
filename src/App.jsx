import { useState } from "react";
import "./App.css";

// Status icons
const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path
      d="M13.5 4.5L6 12L2.5 8.5"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const XIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path
      d="M12 4L4 12M4 4L12 12"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

const ClockIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" />
    <path
      d="M8 5V8L10 10"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

const Spinner = () => (
  <div className="spinner">
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <circle
        cx="8"
        cy="8"
        r="6"
        stroke="currentColor"
        strokeWidth="2"
        opacity="0.25"
      />
      <path
        d="M14 8a6 6 0 00-6-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  </div>
);

// Pipeline Step Component
function PipelineStep({ name, status, duration, log }) {
  const [expanded, setExpanded] = useState(false);

  const statusConfig = {
    pending: { icon: <ClockIcon />, color: "#6b7280", bg: "#374151" },
    running: { icon: <Spinner />, color: "#fbbf24", bg: "#422006" },
    passed: { icon: <CheckIcon />, color: "#10b981", bg: "#064e3b" },
    failed: { icon: <XIcon />, color: "#ef4444", bg: "#7f1d1d" },
  };

  const config = statusConfig[status] || statusConfig.pending;

  return (
    <div className="step">
      <div className="step-header" onClick={() => setExpanded(!expanded)}>
        <div
          className="step-status"
          style={{ color: config.color, background: config.bg }}
        >
          {config.icon}
        </div>
        <span className="step-name">{name}</span>
        <span className="step-meta">
          {duration && <span className="duration">{duration}</span>}
          <span className="expand-icon">{expanded ? "▼" : "▶"}</span>
        </span>
      </div>
      {expanded && log && (
        <div className="step-log">
          <pre>{log}</pre>
        </div>
      )}
    </div>
  );
}

// Pipeline Stage Component
function PipelineStage({ name, steps, status }) {
  const statusColors = {
    pending: "#6b7280",
    running: "#fbbf24",
    passed: "#10b981",
    failed: "#ef4444",
  };

  return (
    <div className="stage">
      <div className="stage-header">
        <div
          className="stage-indicator"
          style={{ background: statusColors[status] || statusColors.pending }}
        />
        <h3>{name}</h3>
      </div>
      <div className="stage-steps">
        {steps.map((step, idx) => (
          <PipelineStep key={idx} {...step} />
        ))}
      </div>
    </div>
  );
}

// API URL - change this when you deploy the backend
const API_URL = "https://tee-pipeline-backend.onrender.com";

// Main App Component
function App() {
  const [repoUrl, setRepoUrl] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [pipelineData, setPipelineData] = useState(null);
  const [error, setError] = useState(null);

  const runPipeline = async () => {
    if (!repoUrl) return;

    setIsRunning(true);
    setError(null);
    setPipelineData(null);

    // Show initial loading state
    setPipelineData([
      {
        name: "Setup",
        status: "running",
        steps: [
          {
            name: "Clone Repository",
            status: "running",
            duration: null,
            log: null,
          },
          {
            name: "Detect Project Type",
            status: "pending",
            duration: null,
            log: null,
          },
        ],
      },
      {
        name: "Analysis",
        status: "pending",
        steps: [
          {
            name: "SGX SDK Detection",
            status: "pending",
            duration: null,
            log: null,
          },
          {
            name: "Enclave Config Audit",
            status: "pending",
            duration: null,
            log: null,
          },
          {
            name: "Secrets Exposure Check",
            status: "pending",
            duration: null,
            log: null,
          },
        ],
      },
      {
        name: "Report",
        status: "pending",
        steps: [
          {
            name: "Generate Results",
            status: "pending",
            duration: null,
            log: null,
          },
        ],
      },
    ]);

    try {
      const response = await fetch(`${API_URL}/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ repo_url: repoUrl }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Analysis failed");
      }

      const data = await response.json();
      setPipelineData(data.stages);
    } catch (err) {
      setError(err.message);
      setPipelineData((prev) => {
        if (!prev) return null;
        const newData = JSON.parse(JSON.stringify(prev));
        newData[0].status = "failed";
        newData[0].steps[0].status = "failed";
        newData[0].steps[0].log = `✗ Error: ${err.message}`;
        return newData;
      });
    } finally {
      setIsRunning(false);
    }
  };

  // Calculate overall status
  const getOverallStatus = () => {
    if (!pipelineData) return null;
    if (isRunning) return "running";
    const hasFailed = pipelineData.some((stage) => stage.status === "failed");
    return hasFailed ? "failed" : "passed";
  };

  const overallStatus = getOverallStatus();

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <div className="logo">
            <div className="logo-icon">🛡️</div>
            <h1>TEE Pipeline Checker</h1>
          </div>
          <p className="subtitle">
            Static analysis for Intel SGX trusted execution environments
          </p>
        </header>

        <section className="input-section">
          <div className="input-wrapper">
            <input
              type="text"
              className="input-field"
              placeholder="https://github.com/username/repository"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              disabled={isRunning}
              onKeyDown={(e) =>
                e.key === "Enter" && !isRunning && repoUrl && runPipeline()
              }
            />
            <button
              className="run-button"
              onClick={runPipeline}
              disabled={isRunning || !repoUrl}
            >
              {isRunning ? (
                <>
                  <Spinner /> Analyzing...
                </>
              ) : (
                <>▶ Run Analysis</>
              )}
            </button>
          </div>
          {error && <div className="error-message">⚠️ {error}</div>}
        </section>

        <section className="pipeline-section">
          <div className="pipeline-header">
            <span className="pipeline-title">Pipeline</span>
            {pipelineData && (
              <span className={`pipeline-status ${overallStatus}`}>
                {overallStatus === "running" && "● Running"}
                {overallStatus === "passed" && "✓ Passed"}
                {overallStatus === "failed" && "✗ Failed"}
              </span>
            )}
          </div>

          {!pipelineData ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <p>Enter a GitHub repository URL and click "Run Analysis"</p>
            </div>
          ) : (
            pipelineData.map((stage, idx) => (
              <PipelineStage key={idx} {...stage} />
            ))
          )}
        </section>

        <footer className="footer">
          TEE Pipeline Checker • Built with React + FastAPI
        </footer>
      </div>
    </div>
  );
}

export default App;
