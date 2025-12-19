/**
 * OneBuy EPOS Helper
 * FINAL – CORS + PRIVATE NETWORK FIX
 */

const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');
const express = require('express');

const PORT = 8443;
const TARGET_HOST = 'localhost';
const TARGET_PORT = 8347;

const app = express();

/* ============================
   MANUAL CORS + PNA FIX
   ============================ */
app.use((req, res, next) => {
  const origin = req.headers.origin;

  if (origin) {
    try {
      const { hostname } = new URL(origin);

      if (hostname === 'localhost' || hostname.endsWith('.onebuy.io') || hostname.endsWith('.mirasoft.io')) {
        res.setHeader('Access-Control-Allow-Origin', origin);
      }
    } catch {}
  }

  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    req.headers['access-control-request-headers'] || 'Content-Type, Authorization, x-localization'
  );

  // 🔥 CHROME PRIVATE NETWORK ACCESS FIX
  res.setHeader('Access-Control-Allow-Private-Network', 'true');

  res.setHeader('Access-Control-Max-Age', '86400');

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  next();
});

/* ============================
   BODY PARSER
   ============================ */
app.use(express.json({ limit: '2mb' }));

/* ============================
   HEALTH CHECK
   ============================ */
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'OneBuy EPOS Helper',
    time: new Date().toISOString(),
    target: `${TARGET_HOST}:${TARGET_PORT}`,
  });
});

/* ============================
   MAIN PROXY ENDPOINT
   ============================ */
app.post('/uzpos', (req, res) => {
  const payload = JSON.stringify(req.body || {});

  const forwardReq = http.request(
    {
      hostname: TARGET_HOST,
      port: TARGET_PORT,
      path: '/uzpos',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload),
      },
    },
    (forwardRes) => {
      let responseData = '';

      forwardRes.on('data', (chunk) => {
        responseData += chunk;
      });

      forwardRes.on('end', () => {
        res.status(forwardRes.statusCode || 200);
        res.send(responseData);
      });
    }
  );

  forwardReq.on('error', (err) => {
    console.error('EPOS PROXY ERROR:', err.message);
    res.status(502).json({
      success: false,
      message: 'EPOS integration unreachable',
    });
  });

  forwardReq.write(payload);
  forwardReq.end();
});

/* ============================
   HTTPS SERVER
   ============================ */
const baseDir = process.pkg ? path.dirname(process.execPath) : __dirname;

const httpsOptions = {
  key: fs.readFileSync(path.join(baseDir, 'certs', 'localhost.key')),
  cert: fs.readFileSync(path.join(baseDir, 'certs', 'localhost.crt')),
};

https.createServer(httpsOptions, app).listen(PORT, () => {
  console.log('======================================');
  console.log('✅ OneBuy EPOS Helper RUNNING');
  console.log(`🔒 https://localhost:${PORT}`);
  console.log(`➡ Proxy → http://${TARGET_HOST}:${TARGET_PORT}`);
  console.log('======================================');
});
