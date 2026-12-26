const { createCanvas, loadImage } = require('@napi-rs/canvas');
const QRCode = require('qrcode');

async function qris(txt) {
  try {
    const baseUrl = 'https://cdn.zass.in/LQPfEneNAI.jpeg';
    const baseImage = await loadImage(baseUrl);

    const canvas = createCanvas(baseImage.width, baseImage.height);
    const ctx = canvas.getContext('2d');

    ctx.drawImage(baseImage, 0, 0, canvas.width, canvas.height);

    const boxX = canvas.width * 0.27;
    const boxY = canvas.height * 0.415;
    const boxW = canvas.width * 0.46;
    const boxH = canvas.height * 0.36;

    const qrSize = Math.min(boxW, boxH) * 0.9;
    const qrDataUrl = await QRCode.toDataURL(txt, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: Math.round(qrSize),
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });

    const qrImage = await loadImage(qrDataUrl);
    const qrX = boxX + (boxW - qrSize) / 2;
    const qrY = boxY + (boxH - qrSize) / 2;

    ctx.drawImage(qrImage, qrX, qrY, qrSize, qrSize);

    return canvas.toBuffer('image/png');
  } catch (err) {
    throw err;
  }
}

module.exports = qris;