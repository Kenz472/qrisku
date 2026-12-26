const express = require('express');
const path = require('path');
const fs = require('fs');
const Qriskuu = require('./payment');
const createCustomQris = require('./biground');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Load Settings
const settingsPath = path.join(__dirname, '../settings.json');
let settings = { Apikey: '', webhookSecret: '' };
if (fs.existsSync(settingsPath)) {
    settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
}

const qrisku = new Qriskuu({
    apiKey: settings.Apikey,
    webhookSecret: settings.webhookSecret
});

// 1. Endpoint buat Custom QRIS (Gambar)
app.get('/api/generate-qris', async (req, res) => {
    const { text } = req.query;
    if (!text) return res.status(400).json({ success: false, message: 'Parameter text diperlukan!' });

    try {
        const buffer = await createCustomQris(text);
        res.setHeader('Content-Type', 'image/png');
        res.send(buffer);
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// 2. Endpoint Create Payment
app.post('/api/create-payment', async (req, res) => {
    const { amount, fee, method } = req.body;
    if (!amount) return res.status(400).json({ success: false, message: 'Amount wajib diisi!' });

    const result = await qrisku.payment({ amount, fee, method });
    res.json(result);
});

// 3. Endpoint Cek Status Pembayaran
app.get('/api/status/:trxId', async (req, res) => {
    const { trxId } = req.params;
    const result = await qrisku.checkStatus(trxId);
    res.json(result);
});

// 4. Endpoint Batalkan Pembayaran (Cancel)
app.post('/api/cancel/:trxId', async (req, res) => {
    const { trxId } = req.params;
    const result = await qrisku.cancelPayment(trxId);
    res.json(result);
});

// 5. Endpoint Ambil Profil Merchant
app.get('/api/profile-data', async (req, res) => {
    const result = await qrisku.getProfile();
    res.json(result);
});

if (require.main === module) {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => console.log(`Server berjalan di port ${PORT}`));
}

module.exports = app;