/**
 * src/logger.js
 * Simple timestamped console logger with IST timezone and colour support.
 * Uses chalk v4 (CommonJS-compatible).
 */

const chalk = require('chalk');

/**
 * Log a message with an IST timestamp prefix.
 * Accepts any number of arguments (same as console.log).
 */
function log(...args) {
  const timestamp = new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day:    '2-digit',
    month:  'short',
    year:   'numeric',
    hour:   '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  const prefix = chalk.cyan('[AquaPure]') + ' ' + chalk.gray(`[${timestamp}]`);

  // Colour-code the first argument if it's a string containing an emoji status
  const firstArg = typeof args[0] === 'string' ? args[0] : null;
  if (firstArg) {
    if (firstArg.includes('❌') || firstArg.includes('failed') || firstArg.toLowerCase().includes('error')) {
      args[0] = chalk.red(firstArg);
    } else if (firstArg.includes('✅') || firstArg.includes('🎉')) {
      args[0] = chalk.green(firstArg);
    } else if (firstArg.includes('⚠️') || firstArg.includes('Warning')) {
      args[0] = chalk.yellow(firstArg);
    } else if (firstArg.includes('🚀') || firstArg.includes('📸') || firstArg.includes('💬')) {
      args[0] = chalk.blue(firstArg);
    }
  }

  console.log(prefix, ...args);
}

/**
 * Log an object as pretty-printed JSON.
 */
function logJSON(label, obj) {
  log(label);
  console.log(chalk.gray(JSON.stringify(obj, null, 2)));
}

module.exports = { log, logJSON };
