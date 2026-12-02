/**
 * src/generateImage.js
 * Generates a photorealistic product image using the HuggingFace Inference API.
 *
 * Primary model : black-forest-labs/FLUX.1-schnell  (free, fast, high quality)
 * Fallback model: stabilityai/stable-diffusion-xl-base-1.0
 *
 * Models may need 20-60 s to warm up — retries with exponential back-off are
 * built in so cold starts don't crash the pipeline.
 */

const axios = require('axios');
const fs = require('fs-extra');
const path = require('path');
const { log } = require('./logger');

const MODELS = [
  'https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell',
  'https://router.huggingface.co/hf-inference/models/stabilityai/stable-diffusion-xl-base-1.0',
];

const MAX_ATTEMPTS = 5;
const BASE_WAIT_MS = 30000; // 30 s base; multiplied by attempt number

/**
 * Build a detailed prompt for studio-quality product photography.
 */
function buildPrompt(product) {
  const featureList = product.features?.slice(0, 3).join(', ') || 'advanced water purification';
  return (
    `Professional studio product photography of a ${product.name}, ` +
    `${product.category} water purifier by ${product.brand}. ` +
    `Features: ${featureList}. ` +
    `Clean white background, soft diffused studio lighting, ` +
    `photorealistic render, ultra high resolution 1024x1024, ` +
    `commercial product photo, perfectly centered, no shadows, ` +
    `modern minimalist style, water droplets for freshness effect`
  );
}

/**
 * Attempt to call a single HuggingFace model URL.
 * Returns the raw image buffer on success.
 */
async function callHuggingFace(modelUrl, prompt) {
  const headers = {
    Authorization: `Bearer ${process.env.HUGGINGFACE_API_TOKEN}`,
    'Content-Type': 'application/json',
  };

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      log(`  HF attempt ${attempt}/${MAX_ATTEMPTS} → ${modelUrl.split('/').pop()}`);

      const response = await axios.post(
        modelUrl,
        { inputs: prompt, parameters: { width: 1024, height: 1024, num_inference_steps: 4 } },
        { headers, responseType: 'arraybuffer', timeout: 150000 }
      );

      return Buffer.from(response.data);

    } catch (err) {
      const status = err.response?.status;

      if ((status === 503 || status === 500) && attempt < MAX_ATTEMPTS) {
        // Model still loading — wait and retry
        const waitMs = BASE_WAIT_MS * attempt;
        log(`  Model loading (HTTP ${status}) — waiting ${waitMs / 1000}s…`);
        await new Promise(r => setTimeout(r, waitMs));
      } else if (status === 429 && attempt < MAX_ATTEMPTS) {
        // Rate limited — shorter back-off
        log(`  Rate limited — waiting 15s…`);
        await new Promise(r => setTimeout(r, 15000));
      } else {
        throw err; // Unrecoverable — bubble up
      }
    }
  }
}

/**
 * Generate a product image and save it to ./tmp/.
 * Returns the absolute path of the saved PNG file.
 */
async function generateProductImage(product) {
  if (!process.env.HUGGINGFACE_API_TOKEN) {
    throw new Error('HUGGINGFACE_API_TOKEN is not set in .env');
  }

  const prompt = buildPrompt(product);
  log(`  Prompt: ${prompt.substring(0, 80)}…`);

  let imageBuffer = null;

  // Try primary model, then fallback
  for (const modelUrl of MODELS) {
    try {
      imageBuffer = await callHuggingFace(modelUrl, prompt);
      if (imageBuffer) break;
    } catch (err) {
      log(`  Model ${modelUrl.split('/').pop()} failed: ${err.message} — trying next`);
    }
  }

  if (!imageBuffer) {
    throw new Error('All HuggingFace models failed to generate an image');
  }

  // Save to ./tmp/
  const tmpDir = path.join(__dirname, '..', 'tmp');
  await fs.ensureDir(tmpDir);
  const fileName = `product-${product.id}-${Date.now()}.png`;
  const imagePath = path.join(tmpDir, fileName);
  await fs.writeFile(imagePath, imageBuffer);

  return imagePath;
}

module.exports = { generateProductImage, buildPrompt };
