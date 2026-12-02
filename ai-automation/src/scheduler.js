/**
 * src/scheduler.js
 * Keeps the automation running 24/7 with a daily cron schedule.
 *
 * Default schedule: 9:00 AM IST every day  (3:30 AM UTC)
 * Override via POST_HOUR_IST and POST_MINUTE_IST in .env
 *
 * Usage:
 *   node src/scheduler.js
 *   # For production, use PM2:
 *   pm2 start src/scheduler.js --name aquapure-scheduler
 */

require('dotenv').config();
const cron = require('node-cron');
const { log } = require('./logger');

const hourIST   = parseInt(process.env.POST_HOUR_IST   || '9',  10);
const minuteIST = parseInt(process.env.POST_MINUTE_IST || '0',  10);

// Convert IST to UTC for the cron expression
// IST = UTC + 5:30
let utcMinute = minuteIST - 30;
let utcHour   = hourIST  - 5;
if (utcMinute < 0) { utcMinute += 60; utcHour -= 1; }
if (utcHour   < 0) { utcHour   += 24; }

// node-cron supports timezone directly — simpler and more reliable
const cronExpression = `${minuteIST} ${hourIST} * * *`;

log('╔════════════════════════════════════════╗');
log('║   AquaPure Daily Scheduler Started     ║');
log('╚════════════════════════════════════════╝');
log(`📅 Schedule: Every day at ${String(hourIST).padStart(2,'0')}:${String(minuteIST).padStart(2,'0')} IST`);
log(`⏰ Cron expression: "${cronExpression}" (timezone: Asia/Kolkata)`);
log('Press Ctrl+C to stop.\n');

// Validate cron expression
if (!cron.validate(cronExpression)) {
  log('❌ Invalid cron expression! Check POST_HOUR_IST / POST_MINUTE_IST in .env');
  process.exit(1);
}

cron.schedule(
  cronExpression,
  async () => {
    log('\n' + '─'.repeat(50));
    log('⏰ Cron triggered — running daily automation…');
    log('─'.repeat(50));

    try {
      // Re-require to pick up any changes if the module was hot-patched
      delete require.cache[require.resolve('../index.js')];
      require('../index.js');
    } catch (err) {
      log('❌ Failed to run automation:', err.message);
    }
  },
  {
    timezone: 'Asia/Kolkata',
    scheduled: true,
  }
);

// Keep the process alive and show a heartbeat every hour
setInterval(() => {
  log('💓 Scheduler heartbeat — waiting for next trigger…');
}, 60 * 60 * 1000);
