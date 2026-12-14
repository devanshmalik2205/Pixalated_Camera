const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');

// Load local .env / .env.local files without requiring external packages
for (const envFile of ['.env', '.env.local']) {
    const envPath = path.join(__dirname, envFile);
    if (!fs.existsSync(envPath)) continue;
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx === -1) continue;
        const key = trimmed.slice(0, eqIdx).trim();
        let val = trimmed.slice(eqIdx + 1).trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
            val = val.slice(1, -1);
        }
        if (!(key in process.env)) {
            process.env[key] = val;
        }
    }
}

const app = express();

// Allow our Cloudflare Pages frontend to talk to this backend
app.use(cors());
// 15mb limit to easily handle high-res 8-bit images
app.use(express.json({ limit: '15mb' }));

// Expose frontend runtime config from environment variables
app.get('/config.js', (req, res) => {
    const backendUrl = process.env.BACKEND_URL || '';
    res.type('application/javascript');
    res.set('Cache-Control', 'no-store');
    res.send(`window.__ENV__ = ${JSON.stringify({ BACKEND_URL: backendUrl })};`);
});

// Serve the frontend
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// In-Memory Storage (No Database Required!)
const images = new Map();

// 1. Upload Endpoint
app.post('/upload', (req, res) => {
    const { image } = req.body;
    if (!image) return res.status(400).json({ error: 'No image provided' });

    // Generate a short unique ID for the QR Code
    const id = Math.random().toString(36).substring(2, 8);
    
    // Store image directly in the server's RAM
    images.set(id, image);

    // EPHEMERAL MAGIC: Auto-delete the photo after 15 minutes
    // Ensures total privacy for booth guests and keeps memory clean
    setTimeout(() => {
        images.delete(id);
    }, 15 * 60 * 1000);

    res.json({ id });
});

// 2. Direct View/Download Endpoint (ZERO ADS)
app.get('/image/:id', (req, res) => {
    const image = images.get(req.params.id);
    if (!image) return res.status(404).send('Image expired or not found.');

    // Convert Base64 back to raw binary image data
    const base64Data = image.replace(/^data:image\/jpeg;base64,/, "");
    const imgBuffer = Buffer.from(base64Data, 'base64');

    // Serve directly as a JPEG file (Browsers will instantly render it cleanly)
    res.writeHead(200, {
        'Content-Type': 'image/jpeg',
        'Content-Length': imgBuffer.length,
        'Cache-Control': 'public, max-age=86400'
    });
    res.end(imgBuffer);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Ghost Backend running on port ${PORT}`);
});