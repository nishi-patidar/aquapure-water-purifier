require('dotenv').config();
const { getRandomProduct } = require('./src/getProduct');
const { generateProductImage, buildPrompt } = require('./src/generateImage');
const { generateCaption } = require('./src/generateCaption');
const { uploadToCloudinary } = require('./src/uploadMedia');
const { postToInstagram } = require('./src/postToInstagram');
const { postToWhatsAppStatus } = require('./src/postToWhatsApp');
const { log } = require('./src/logger');

const isDryRun = process.argv.includes('--dry-run') || process.env.DRY_RUN === 'true';

function hasRealKey(val, placeholderPrefix) {
  return Boolean(val && !val.startsWith(placeholderPrefix) && !val.startsWith('your_'));
}

async function runDailyAutomation() {
  log('🚀 Starting daily AquaPure automation...');

  if (isDryRun) {
    log('🧪 DRY RUN MODE enabled — no real posts will be made');
  }

  try {
    // ─── Step 1: Get today's product ─────────────────────────────────
    log("📦 Getting today's product...");
    const product = await getRandomProduct();
    log(`✅ Product selected: ${product.name} | Brand: ${product.brand} | Price: ₹${product.price.toLocaleString('en-IN')}`);

    // ─── Step 2: Generate AI image ───────────────────────────────────
    let imagePath = null;
    if (hasRealKey(process.env.HUGGINGFACE_API_TOKEN, 'hf_your_')) {
      log('🎨 Generating AI product image via HuggingFace...');
      imagePath = await generateProductImage(product);
      log(`✅ Image generated and saved: ${imagePath}`);
    } else if (isDryRun) {
      log('🎨 [DRY RUN] HUGGINGFACE_API_TOKEN not set — previewing image prompt:');
      log(`   Prompt: ${buildPrompt(product)}`);
      imagePath = `tmp/product-${product.id}-preview.png`;
    } else {
      throw new Error('HUGGINGFACE_API_TOKEN is not set in .env');
    }

    // ─── Step 3: Generate caption + hashtags ─────────────────────────
    let caption, hashtags;
    if (hasRealKey(process.env.GROQ_API_KEY, 'gsk_your_')) {
      log('✍️  Generating AI caption via Groq...');
      ({ caption, hashtags } = await generateCaption(product));
      log(`✅ Caption generated | Hashtags: ${hashtags.length}`);
    } else if (isDryRun) {
      log('✍️  [DRY RUN] GROQ_API_KEY not set — using sample Llama 3.3 70B output format:');
      caption = `Elevate your family's daily hydration with the ${product.name} by ${product.brand}. 💧 Engineered with ${(product.features || ['advanced RO+UV purification']).slice(0, 2).join(' and ')}, it delivers crisp, mineral-balanced drinking water right from your tap. ✨ Available now at ₹${product.price.toLocaleString('en-IN')} with complimentary white-glove installation. 🏡 Tap the link in bio or DM us to book yours today!`;
      hashtags = [
        '#AquaPure', '#WaterPurifier', '#CleanWater', '#PureDrinkingWater', '#HealthyLiving',
        '#ROWaterPurifier', '#IndianHomes', '#SafeWater', '#MineralWater', '#HomeAppliances',
        '#Livpure', '#WaterFiltration', '#FamilyHealth', '#HydrationMatters', '#SmartHomeIndia',
        '#KitchenUpgrade', '#PurityGuaranteed', '#EcoFriendlyHome', '#WellnessIndia', '#AquaPureIndia',
      ];
      log(`✅ Preview caption ready | Hashtags: ${hashtags.length}`);
    } else {
      throw new Error('GROQ_API_KEY is not set in .env');
    }

    // ─── Step 4: Upload image to Cloudinary ──────────────────────────
    let imageUrl;
    if (hasRealKey(process.env.CLOUDINARY_CLOUD_NAME, 'your_')) {
      log('☁️  Uploading image to Cloudinary...');
      imageUrl = await uploadToCloudinary(imagePath);
      log(`✅ Cloudinary URL: ${imageUrl}`);
    } else if (isDryRun) {
      imageUrl = `https://res.cloudinary.com/demo/image/upload/aquapure/${product.id}.png`;
      log(`☁️  [DRY RUN] CLOUDINARY_* not set — simulated URL: ${imageUrl}`);
    } else {
      throw new Error('CLOUDINARY_CLOUD_NAME is not set in .env');
    }

    const fullCaption = `${caption}\n\n${hashtags.join(' ')}`;

    if (isDryRun) {
      log('');
      log('────────────────────────────────');
      log('🧪 DRY RUN — Skipping actual posting');
      log('');
      log('📸 Caption Preview:');
      log(fullCaption);
      log('');
      log('🖼️  Image URL:', imageUrl);
      log('────────────────────────────────');
      log('✅ Dry run completed successfully!');
      return;
    }

    // ─── Step 5: Post to Instagram ───────────────────────────────────
    log('📸 Posting to Instagram via Meta Graph API...');
    const igResult = await postToInstagram(imageUrl, fullCaption);
    log(`✅ Posted to Instagram! Media ID: ${igResult.id}`);

    // ─── Step 6 (Bonus): Post to WhatsApp Status ─────────────────────
    if (process.env.WAHA_URL) {
      log('💬 Posting to WhatsApp Status via WAHA...');
      await postToWhatsAppStatus(imageUrl, caption);
      log('✅ Posted to WhatsApp Status!');
    } else {
      log('⏭️  WAHA_URL not set — skipping WhatsApp posting');
    }

    log('');
    log('🎉 Daily automation completed successfully!');
    log('📊 Summary:', {
      product: product.name,
      brand: product.brand,
      price: `₹${product.price.toLocaleString('en-IN')}`,
      imageUrl,
      igPostId: igResult.id,
      hashtagCount: hashtags.length,
    });
  } catch (error) {
    log('❌ Automation failed:', error.message);
    if (error.response?.data) {
      log('API Error Details:', JSON.stringify(error.response.data, null, 2));
    }
    process.exit(1);
  }
}

runDailyAutomation();
