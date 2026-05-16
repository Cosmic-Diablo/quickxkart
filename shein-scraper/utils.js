const fs = require('fs-extra');
const chalk = require('chalk');

function randomDelay(min, max) {
  const ms = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function log(entry) {
  const logPath = './scrape_log.json';
  let existing = [];
  try {
    existing = await fs.readJSON(logPath);
  } catch (_) {
    existing = [];
  }
  existing.push({ ts: new Date().toISOString(), ...entry });
  await fs.writeJSON(logPath, existing, { spaces: 2 });
}

function print(status, msg) {
  const icons = {
    ok: chalk.green('OK'),
    skip: chalk.yellow('SK'),
    err: chalk.red('ER'),
    info: chalk.cyan('IN'),
  };
  console.log(`${icons[status] || '..'} ${msg}`);
}

module.exports = { randomDelay, log, print };
