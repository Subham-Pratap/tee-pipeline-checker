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

  const config = statusConfig[status];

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
          style={{ background: statusColors[status] }}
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

// Main App Component
function App() {
  const [repoUrl, setRepoUrl] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [pipelineData, setPipelineData] = useState(null);

  // Initial pipeline structure
  const initialPipeline = [
    {
      name: "Setup",
      status: "pending",
      steps: [
        {
          name: "Clone Repository",
          status: "pending",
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
  ];

  // Simulated log outputs
  const simulationLogs = [
    `$ git clone ${repoUrl || "https://github.com/example/sgx-app.git"}
Cloning into 'sgx-app'...
remote: Enumerating objects: 142, done.
remote: Counting objects: 100% (142/142), done.
Receiving objects: 100% (142/142), 28.5 KiB | 1.2 MiB/s, done.
✓ Repository cloned successfully`,

    `$ Analyzing project structure...
Found: Makefile, enclave.config.xml, App.cpp
Found: Enclave.edl (EDL definition file)
Found: Enclave.cpp (Trusted code)
✓ Detected: Intel SGX Project (C++ with SDK)`,

    `$ Checking for SGX SDK usage patterns...
✓ Found sgx_create_enclave() in App.cpp:45
✓ Found sgx_destroy_enclave() in App.cpp:128
✓ Found ECALL definitions in Enclave.edl
✓ SGX SDK properly integrated`,

    `$ Auditing enclave.config.xml...
  <DisableDebug>1</DisableDebug> ✓ Debug disabled
  <HeapMaxSize>0x100000</HeapMaxSize> ✓ 1MB heap
  <StackMaxSize>0x40000</StackMaxSize> ✓ 256KB stack
  <TCSNum>10</TCSNum> ✓ Thread count OK
✓ Enclave configuration secure`,

    `$ Scanning for exposed secrets...
Checking App.cpp... OK
Checking Enclave.cpp... OK
Checking config files... OK
⚠ Warning: Found potential API key pattern in utils.h:23
  Recommendation: Move to enclave trusted code
✓ Scan complete (1 warning)`,

    `╔══════════════════════════════════════╗
║     TEE ANALYSIS COMPLETE            ║
╠══════════════════════════════════════╣
║  Tests Passed: 4/5                   ║
║  Warnings: 1                         ║
║  Status: PASSED WITH WARNINGS        ║
╚══════════════════════════════════════╝`,
  ];

  const runPipeline = () => {
    if (!repoUrl) return;

    setIsRunning(true);
    setPipelineData(JSON.parse(JSON.stringify(initialPipeline)));

    let step = 0;
    const totalSteps = 6;

    const interval = setInterval(() => {
      setPipelineData((prev) => {
        const newData = JSON.parse(JSON.stringify(prev));
        let stepCount = 0;

        for (let i = 0; i < newData.length; i++) {
          for (let j = 0; j < newData[i].steps.length; j++) {
            if (stepCount === step) {
              newData[i].steps[j].status = "running";
              newData[i].status = "running";
            } else if (stepCount < step) {
              newData[i].steps[j].status = "passed";
              newData[i].steps[j].duration = `${(
                Math.random() * 2 +
                0.5
              ).toFixed(1)}s`;
              newData[i].steps[j].log = simulationLogs[stepCount];

              const allStepsDone = newData[i].steps.every(
                (s) => s.status === "passed" || s.status === "failed"
              );
              if (allStepsDone) {
                newData[i].status = "passed";
              }
            }
            stepCount++;
          }
        }

        return newData;
      });

      step++;
      if (step > totalSteps) {
        clearInterval(interval);
        setIsRunning(false);

        setPipelineData((prev) => {
          const newData = JSON.parse(JSON.stringify(prev));
          newData[2].steps[0].status = "passed";
          newData[2].steps[0].duration = "0.3s";
          newData[2].steps[0].log = simulationLogs[5];
          newData[2].status = "passed";
          return newData;
        });
      }
    }, 1500);
  };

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
            />
            <button
              className="run-button"
              onClick={runPipeline}
              disabled={isRunning || !repoUrl}
            >
              {isRunning ? (
                <>
                  <Spinner /> Running...
                </>
              ) : (
                <>▶ Run Analysis</>
              )}
            </button>
          </div>
        </section>

        <section className="pipeline-section">
          <div className="pipeline-header">
            <span className="pipeline-title">Pipeline</span>
            {pipelineData && (
              <span
                className={`pipeline-status ${
                  isRunning ? "running" : "passed"
                }`}
              >
                {isRunning ? "● Running" : "✓ Complete"}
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
          TEE Pipeline Checker • Built with React
        </footer>
      </div>
    </div>
  );
}

export default App;
