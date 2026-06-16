const express = require('express');
const os = require('os');
const app = express();
const PORT = process.env.PORT || 8080;

app.get('/', (req, res) => {
  const systemInfo = {
    hostname: os.hostname(),
    platform: os.platform(),
    release: os.release(),
    arch: os.arch(),
    totalMemoryGB: (os.totalmem() / (1024 * 1024 * 1024)).toFixed(2),
    freeMemoryGB: (os.freemem() / (1024 * 1024 * 1024)).toFixed(2),
    uptimeSeconds: os.uptime(),
    nodeVersion: process.version,
    env: {
      POD_NAME: process.env.POD_NAME || 'Not in Kubernetes',
      POD_NAMESPACE: process.env.POD_NAMESPACE || 'Not in Kubernetes',
      POD_IP: process.env.POD_IP || 'Not in Kubernetes',
      NODE_NAME: process.env.NODE_NAME || 'Not in Kubernetes',
    }
  };

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>GitOps Automated App</title>
      <style>
        body {
          font-family: 'Outfit', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%);
          color: #f1f5f9;
          margin: 0;
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
        }
        .container {
          background: rgba(30, 41, 59, 0.7);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          padding: 2.5rem;
          max-width: 600px;
          width: 90%;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
          animation: fadeIn 0.8s ease-in-out;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        h1 {
          font-size: 2.2rem;
          margin-top: 0;
          background: linear-gradient(to right, #60a5fa, #a78bfa);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          text-align: center;
        }
        .status-badge {
          display: inline-block;
          background: rgba(34, 197, 94, 0.2);
          color: #4ade80;
          border: 1px solid rgba(34, 197, 94, 0.3);
          padding: 0.25rem 0.75rem;
          border-radius: 9999px;
          font-size: 0.85rem;
          font-weight: 600;
          margin-bottom: 1.5rem;
        }
        .badge-container {
          text-align: center;
        }
        .info-group {
          margin-bottom: 1.2rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          padding-bottom: 0.8rem;
        }
        .info-label {
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: #94a3b8;
          margin-bottom: 0.25rem;
        }
        .info-value {
          font-size: 1.1rem;
          font-family: monospace;
          color: #e2e8f0;
          word-break: break-all;
        }
        .footer {
          margin-top: 2rem;
          font-size: 0.85rem;
          color: #64748b;
          text-align: center;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>Automated GitOps deployment</h1>
        <div class="badge-container">
          <span class="status-badge">Pipeline Status: Online</span>
        </div>
        
        <div class="info-group">
          <div class="info-label">K8s Pod Name</div>
          <div class="info-value">${systemInfo.env.POD_NAME}</div>
        </div>
        <div class="info-group">
          <div class="info-label">K8s Namespace</div>
          <div class="info-value">${systemInfo.env.POD_NAMESPACE}</div>
        </div>
        <div class="info-group">
          <div class="info-label">K8s Node Name</div>
          <div class="info-value">${systemInfo.env.NODE_NAME}</div>
        </div>
        <div class="info-group">
          <div class="info-label">K8s Pod IP</div>
          <div class="info-value">${systemInfo.env.POD_IP}</div>
        </div>
        <div class="info-group">
          <div class="info-label">Container Hostname</div>
          <div class="info-value">${systemInfo.hostname}</div>
        </div>
        <div class="info-group">
          <div class="info-label">Node.js Version</div>
          <div class="info-value">${systemInfo.nodeVersion}</div>
        </div>
        <div class="info-group">
          <div class="info-label">Memory Usage</div>
          <div class="info-value">${(systemInfo.totalMemoryGB - systemInfo.freeMemoryGB).toFixed(2)} GB / ${systemInfo.totalMemoryGB} GB</div>
        </div>

        <div class="footer">
          Powered by GitHub Enterprise, JFrog, Terraform, AKS, Helm & Argo CD
        </div>
      </div>
    </body>
    </html>
  `;
  res.send(html);
});

// Liveness/Readiness probe endpoint
app.get('/healthz', (req, res) => {
  res.status(200).json({ status: 'UP', timestamp: new Date() });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
