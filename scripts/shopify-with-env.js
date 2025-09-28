#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const dotenv = require('dotenv');

const projectRoot = process.cwd();
const envPath = path.resolve(projectRoot, '.env');
const args = process.argv.slice(2);

if (args.length === 0) {
  console.error('Usage: node scripts/shopify-with-env.js <shopify arguments>');
  process.exit(1);
}

const [namespace, action] = args;
const requiresStore = namespace === 'theme' && ['push', 'pull', 'dev'].includes(action);
const envExists = fs.existsSync(envPath);

if (requiresStore && !envExists) {
  console.error('❌ Missing `.env`. Copy `.env.example` to `.env` and fill in your store domain and Theme Access token.');
  console.error('   Example (PowerShell): Copy-Item .env.example .env');
  process.exit(1);
}

if (envExists) {
  const result = dotenv.config({ path: envPath });
  if (result.error) {
    console.error('❌ Failed to load environment variables from .env file.');
    console.error(result.error);
    process.exit(1);
  }
}

const storeFromEnv = process.env.SHOPIFY_FLAG_STORE || process.env.SHOPIFY_STORE;
const store = storeFromEnv ? storeFromEnv.trim() : '';

if (requiresStore) {
  if (!store) {
    console.error('❌ Shopify store not set. Define `SHOPIFY_STORE` or `SHOPIFY_FLAG_STORE` in your `.env`.');
    process.exit(1);
  }

  if (/your-store-name\.myshopify\.com/.test(store)) {
    console.error('❌ Replace the placeholder store value in `.env` with your actual `*.myshopify.com` domain.');
    process.exit(1);
  }

  process.env.SHOPIFY_FLAG_STORE = store;
  process.env.SHOPIFY_STORE = store;

  const token = (process.env.SHOPIFY_CLI_THEME_TOKEN || '').trim();
  if (!token || token.toLowerCase().includes('your-theme-access-token')) {
    console.warn('⚠️  SHOPIFY_CLI_THEME_TOKEN is missing or still a placeholder. The Shopify CLI may prompt you to log in.');
  }
}

let shopifyEntryPoint;

try {
  const cliPackageJson = require.resolve('@shopify/cli/package.json');
  shopifyEntryPoint = path.resolve(path.dirname(cliPackageJson), 'bin', 'run.js');
} catch (error) {
  console.error('❌ Unable to locate the Shopify CLI binary from @shopify/cli. Make sure dependencies are installed.');
  console.error(error);
  process.exit(1);
}

const child = spawn(process.execPath, [shopifyEntryPoint, ...args], {
  stdio: 'inherit',
  env: process.env
});

child.on('exit', (code) => {
  process.exit(code);
});
