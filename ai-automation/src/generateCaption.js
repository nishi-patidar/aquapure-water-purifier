/**
 * src/generateCaption.js
 * Uses the Groq API (completely free, blazing fast via LPU inference)
 * to generate an engaging Instagram caption + hashtags for a product.
 *
 * Model: llama-3.3-70b-versatile
 * Groq free tier: 14,400 req/day, 30 req/min — more than enough.
 */

const axios = require('axios');
const { log } = require('./logger');

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

/**
 * Build the prompt sent to Groq.
 */
function buildGroqPrompt(product) {
  const featureStr = product.features?.slice(0, 4).join(', ') || 'Advanced purification technology';
  const priceFormatted = `₹${product.price.toLocaleString('en-IN')}`;
  const dealerPriceFormatted = product.dealerPrice
    ? `₹${product.dealerPrice.toLocaleString('en-IN')}`
    : null;
  const savingsStr = dealerPriceFormatted
    ? `Special price: ${dealerPriceFormatted} (MRP ${priceFormatted})`
    : `Price: ${priceFormatted}`;

  return `You are a social media marketing expert for AquaPure — a premium water purifier brand serving Indian urban families.

Write an Instagram post for the following product:
━━━━━━━━━━━━━━━━━━━━━━━
Product  : ${product.name}
Brand    : ${product.brand}
Category : ${product.category}
${savingsStr}
Features : ${featureStr}
Warranty : ${product.warranty || '1 year'}
━━━━━━━━━━━━━━━━━━━━━━━

Requirements for the caption:
• 3-4 engaging sentences focusing on health benefits + product quality
• Mention the brand name naturally
• Include a compelling call-to-action (visit link in bio / DM for price / limited offer)
• Tone: warm, professional, aspirational — targeting Indian urban families aged 25-45
• Include 1-2 relevant emojis per sentence (not excessive)
• Do NOT use ALL CAPS words

Requirements for hashtags:
• Exactly 20 hashtags
• Mix: 5 high-volume (1M+), 10 medium-niche (100k-1M), 5 hyper-niche (<100k)
• Include: #AquaPure #WaterPurifier #CleanWater + 17 others relevant to category and India
• No spaces inside hashtags

Return ONLY valid JSON — no markdown, no extra text — in EXACTLY this format:
{
  "caption": "your caption here",
  "hashtags": ["#hashtag1", "#hashtag2", "#hashtag3"]
}`;
}

/**
 * Generate Instagram caption and hashtags for a product using Groq.
 * Returns { caption: string, hashtags: string[] }
 */
async function generateCaption(product) {
  if (!process.env.GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY is not set in .env');
  }

  const response = await axios.post(
    GROQ_API_URL,
    {
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: 'You are a JSON-only response bot. Always return valid JSON without any markdown code fences or extra text.',
        },
        {
          role: 'user',
          content: buildGroqPrompt(product),
        },
      ],
      temperature: 0.75,
      max_tokens: 1024,
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    }
  );

  const rawContent = response.data.choices[0].message.content.trim();
  log(`  Groq raw response length: ${rawContent.length} chars`);

  // Extract JSON — handle cases where the model wraps in markdown fences
  const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error(`Failed to parse Groq response as JSON.\nRaw: ${rawContent.slice(0, 300)}`);
  }

  let parsed;
  try {
    parsed = JSON.parse(jsonMatch[0]);
  } catch (parseErr) {
    throw new Error(`JSON.parse failed on Groq response: ${parseErr.message}`);
  }

  if (!parsed.caption || !Array.isArray(parsed.hashtags)) {
    throw new Error('Groq response missing required fields: caption or hashtags');
  }

  // Ensure hashtags start with #
  const hashtags = parsed.hashtags.map(h => (h.startsWith('#') ? h : `#${h}`));

  return { caption: parsed.caption, hashtags };
}

module.exports = { generateCaption, buildGroqPrompt };
