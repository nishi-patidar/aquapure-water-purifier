/**
 * src/postToInstagram.js
 * Posts a photo to Instagram using the Meta Graph API v19.0.
 *
 * Two-step process required by Meta:
 *   1. Create a media container → get creation_id
 *   2. Poll until FINISHED, then publish the container
 *
 * Docs: https://developers.facebook.com/docs/instagram-api/guides/content-publishing
 *
 * Prerequisites:
 *   - Instagram Professional (Business or Creator) account
 *   - META_ACCESS_TOKEN — long-lived User Access Token (60 day validity)
 *   - INSTAGRAM_USER_ID — numeric ID of the IG user
 *   - imageUrl must be a publicly accessible HTTPS URL (Cloudinary works great)
 */

const axios = require('axios');
const { log } = require('./logger');

const BASE_URL = 'https://graph.facebook.com/v19.0';

/** How long to wait between container status polls (ms) */
const POLL_INTERVAL_MS = 5000;
/** How many times to poll before giving up */
const MAX_POLL_ATTEMPTS = 12; // 12 × 5s = 60s max

/**
 * Poll the container status until FINISHED or ERROR.
 * @returns {string} Final status code
 */
async function pollContainerStatus(creationId, accessToken) {
  for (let i = 1; i <= MAX_POLL_ATTEMPTS; i++) {
    const { data } = await axios.get(`${BASE_URL}/${creationId}`, {
      params: { fields: 'status_code', access_token: accessToken },
    });

    log(`  Container status check ${i}/${MAX_POLL_ATTEMPTS}: ${data.status_code}`);

    if (data.status_code === 'FINISHED') return 'FINISHED';
    if (data.status_code === 'ERROR') throw new Error('Instagram media container failed with ERROR status');

    await new Promise(r => setTimeout(r, POLL_INTERVAL_MS));
  }

  throw new Error(`Container not ready after ${MAX_POLL_ATTEMPTS} polls`);
}

/**
 * Post an image to the authenticated Instagram account.
 * @param {string} imageUrl  - Publicly accessible HTTPS image URL
 * @param {string} caption   - Full caption including hashtags
 * @returns {Promise<{ id: string }>} Published media object
 */
async function postToInstagram(imageUrl, caption) {
  const igUserId = process.env.INSTAGRAM_USER_ID;
  const accessToken = process.env.META_ACCESS_TOKEN;

  if (!igUserId || !accessToken) {
    throw new Error('INSTAGRAM_USER_ID or META_ACCESS_TOKEN is not set in .env');
  }

  // ── Step 1: Create the media container ──────────────────────────
  log('  Creating Instagram media container…');
  const createRes = await axios.post(`${BASE_URL}/${igUserId}/media`, null, {
    params: {
      image_url: imageUrl,
      caption: caption,
      access_token: accessToken,
    },
    timeout: 30000,
  });

  const creationId = createRes.data.id;
  log(`  Media container created: ${creationId}`);

  // ── Step 2: Poll until ready ─────────────────────────────────────
  await pollContainerStatus(creationId, accessToken);

  // ── Step 3: Publish ──────────────────────────────────────────────
  log('  Publishing container to Instagram feed…');
  const publishRes = await axios.post(`${BASE_URL}/${igUserId}/media_publish`, null, {
    params: {
      creation_id: creationId,
      access_token: accessToken,
    },
    timeout: 30000,
  });

  log(`  Published! Post ID: ${publishRes.data.id}`);
  return publishRes.data; // { id: "..." }
}

module.exports = { postToInstagram };
