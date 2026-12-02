/**
 * src/uploadMedia.js
 * Uploads a local image file to Cloudinary and returns the secure public URL.
 *
 * Cloudinary free tier: 25 credits/month (~25 transformations or 25 GB bandwidth).
 * Raw uploads have no transformation cost — ideal for this pipeline.
 *
 * The temp file is deleted after a successful upload to keep the ./tmp/ folder clean.
 */

const cloudinary = require('cloudinary').v2;
const fs = require('fs-extra');
const { log } = require('./logger');

// Configure Cloudinary from environment variables
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Upload a local image file to Cloudinary.
 * @param {string} imagePath - Absolute path to the local image file
 * @returns {Promise<string>} Secure HTTPS URL of the uploaded image
 */
async function uploadToCloudinary(imagePath) {
  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    throw new Error('Cloudinary credentials are not fully set in .env');
  }

  const publicId = `aquapure/product-${Date.now()}`;

  log(`  Uploading to Cloudinary (public_id: ${publicId})…`);

  const result = await cloudinary.uploader.upload(imagePath, {
    folder: 'aquapure-automation',
    public_id: publicId,
    overwrite: true,
    resource_type: 'image',
    // Ensure the image is accessible publicly — required for Meta Graph API
    type: 'upload',
    access_mode: 'public',
  });

  log(`  Cloudinary upload complete — format: ${result.format}, size: ${result.bytes} bytes`);

  // Clean up local temp file
  try {
    await fs.remove(imagePath);
    log(`  Temp file removed: ${imagePath}`);
  } catch (cleanupErr) {
    log(`  Warning: could not remove temp file: ${cleanupErr.message}`);
  }

  return result.secure_url;
}

module.exports = { uploadToCloudinary };
