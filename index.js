const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');
const express = require('express');

const app = express();
app.use(express.json());

app.post('/uzpos', (req, res) => {
  const payload = JSON.stringify(req.body);

  const forwardReq = http.request(
    {
      hostname: 'integration.epos.uz',
      port: 8347,
      path: '/uzpos',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload),
      },
    },
    (forwardRes) => {
      let data = '';

      forwardRes.on('data', (chunk) => {
        data += chunk;
      });

      forwardRes.on('end', () => {
        res.status(forwardRes.statusCode || 200);
        res.send(data);
      });
    }
  );

  forwardReq.on('error', (err) => {
    console.error('EPOS ERROR:', err);
    res.status(500).json({
      success: false,
      error: 'Integration EPOS unreachable',
    });
  });

  forwardReq.write(payload);
  forwardReq.end();
});

https
  .createServer(
    {
      key: fs.readFileSync(path.join(__dirname, 'certs/localhost.key')),
      cert: fs.readFileSync(path.join(__dirname, 'certs/localhost.crt')),
    },
    app
  )
  .listen(8347, () => {
    console.log('✅ EPOS Helper running on https://localhost:8347');
    console.log('➡ forwarding to http://integration.epos.uz:8347');
  });
