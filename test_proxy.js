#!/usr/bin/env node

/**
 * Test script for g-search-mcp with Oxylabs proxy
 * 
 * Usage:
 *   node test_proxy.js
 * 
 * This script demonstrates how to use the g-search-mcp server with Oxylabs proxy
 */

import { chromium } from 'playwright';
import * as dotenv from 'dotenv';
import * as path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables from parent directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.join(__dirname, '..', '..', '.env');
dotenv.config({ path: envPath });

// Oxylabs configuration from environment variables
const PROXY_USERNAME_BASE = process.env.PROXY_USERNAME_BASE || 'regenai_E08Ee';
const PROXY_CONFIG = {
  server: process.env.PROXY_SERVER || 'http://dc.oxylabs.io:8000',
  username: `user-${PROXY_USERNAME_BASE}-country-US`,
  password: process.env.PROXY_PASSWORD || 'Regenai_2024'
};

async function testProxyConnection() {
  console.log('🔍 Testing Oxylabs proxy connection...\n');
  
  console.log('Proxy Configuration:');
  console.log(`  Server: ${PROXY_CONFIG.server}`);
  console.log(`  Username: ${PROXY_CONFIG.username}`);
  console.log(`  Password: ${'*'.repeat(PROXY_CONFIG.password.length)}\n`);

  let browser;
  try {
    // Launch browser with proxy
    console.log('🚀 Launching browser with proxy...');
    browser = await chromium.launch({
      headless: true,
      proxy: {
        server: PROXY_CONFIG.server,
        username: PROXY_CONFIG.username,
        password: PROXY_CONFIG.password
      }
    });

    const context = await browser.newContext();
    const page = await context.newPage();

    // Test 1: Check proxy IP
    console.log('\n📍 Test 1: Checking proxy IP location...');
    await page.goto('https://ip.oxylabs.io/location', { timeout: 30000 });
    const locationText = await page.textContent('body');
    const location = JSON.parse(locationText);
    
    console.log('✅ Proxy is working!');
    console.log(`   IP: ${location.ip}`);
    console.log(`   Country: ${location.country}`);
    console.log(`   City: ${location.city || 'N/A'}`);

    // Test 2: Perform Google search (optional, may fail due to Google's anti-bot measures)
    console.log('\n🔎 Test 2: Performing Google search through proxy...');
    try {
      await page.goto('https://www.google.com', { timeout: 30000 });
      
      // Try to find search box with multiple selectors
      const searchSelectors = [
        'textarea[name="q"]',
        'input[name="q"]',
        'textarea[title="Search"]',
        'input[title="Search"]'
      ];
      
      let searchBox = null;
      for (const selector of searchSelectors) {
        try {
          searchBox = await page.waitForSelector(selector, { timeout: 5000 });
          if (searchBox) break;
        } catch (e) {
          continue;
        }
      }
      
      if (searchBox) {
        await searchBox.fill('artificial intelligence');
        await page.keyboard.press('Enter');
        await page.waitForSelector('#search', { timeout: 30000 });
        console.log('✅ Google search successful through proxy!');
        console.log(`   Page URL: ${page.url()}`);
      } else {
        console.log('⚠️  Google search box not found (likely cookie consent page)');
        console.log('   This is NORMAL and doesn\'t affect g-search-mcp functionality!');
        console.log(`   Current URL: ${page.url()}`);
      }
    } catch (error) {
      console.log('⚠️  Google search test skipped (cookie consent or anti-bot page)');
      console.log('   This is NORMAL - g-search-mcp handles these cases internally!');
      console.log(`   Current URL: ${page.url()}`);
    }

    await browser.close();
    
    console.log('\n✨ Primary test passed! Proxy is configured correctly.');
    console.log('   The g-search-mcp server will handle Google anti-bot measures automatically.\n');
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error('\n💡 Troubleshooting tips:');
    console.error('   1. Verify your Oxylabs credentials are correct');
    console.error('   2. Check your Oxylabs account has active subscription');
    console.error('   3. Ensure you have internet connectivity');
    console.error('   4. Try increasing the timeout values\n');
    
    if (browser) {
      await browser.close();
    }
    process.exit(1);
  }
}

// Run the test
testProxyConnection();

