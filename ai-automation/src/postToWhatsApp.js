/**
 * src/postToWhatsApp.js
 * Posts an image + caption to WhatsApp Status using WAHA
 * (WhatsApp HTTP API — open-source self-hosted WhatsApp gateway).
 *
 * WAHA Docker quick-start:
 *   docker run -d -p 3000:3000 --name waha devlikeapro/whatsapp-http-api
 *   Then open http://localhost:3000 and scan the QR code with a secondary phone.
 *
 * WAHA docs: https://waha.devlike.pro/docs/
 *
 * This module is entirely optional — the main orchestrator skips it
 * when WAHA_URL is not set in .env.
 */

const axios = require('axios');
const { log } = require('./logger');

/**
 * Post an image to WhatsApp Status (story) via WAHA.
 * @param {string} imageUrl - Publicly accessible HTTPS image URL
 * @param {string} caption  - Text to display below the image
 */
async function postToWhatsAppStatus(imageUrl, caption) {
  const wahaUrl = (process.env.WAHA_URL || 'http://localhost:3000').replace(/\/$/, '');
  const session = process.env.WAHA_SESSION || 'default';
  const endpoint = `${wahaUrl}/api/${session}/status/image`;

  log(`  WAHA endpoint: ${endpoint}`);

  const payload = {
    file: { url: imageUrl },
    caption: caption,
    contacts: ['status@broadcast'], // WhatsApp status broadcast list
  };

  const response = await axios.post(endpoint, payload, {
    headers: { 'Content-Type': 'application/json' },
    timeout: 20000,
  });

  log(`  WAHA response status: ${response.status}`);
  return response.data;
}

/**
 * Send a text-only WhatsApp status update.
 * (Alternative when image posting is unavailable)
 */
async function postTextToWhatsAppStatus(text) {
  const wahaUrl = (process.env.WAHA_URL || 'http://localhost:3000').replace(/\/$/, '');
  const session = process.env.WAHA_SESSION || 'default';
  const endpoint = `${wahaUrl}/api/${session}/status/text`;

  const payload = {
    text,
    contacts: ['status@broadcast'],
    backgroundColor: '#128C7E', // WhatsApp green
    font: 3,
  };

  const response = await axios.post(endpoint, payload, {
    headers: { 'Content-Type': 'application/json' },
    timeout: 20000,
  });

  return response.data;
}

module.exports = { postToWhatsAppStatus, postTextToWhatsAppStatus };
