#!/usr/bin/env node

/**
 * Test g-search-mcp search functionality with Oxylabs proxy
 * 
 * This demonstrates the actual search capability with proxy
 */

import { multiGoogleSearch } from './build/services/googleSearch.js';
import * as dotenv from 'dotenv';
import * as path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables from parent directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.join(__dirname, '..', '..', '.env');
dotenv.config({ path: envPath });

// Oxylabs proxy configuration from environment variables
const PROXY_USERNAME_BASE = process.env.PROXY_USERNAME_BASE || 'regenai_E08Ee';
const searchOptions = {
  queries: ['artificial intelligence'],
  limit: 5,
  timeout: 90000, // 90 seconds
  locale: 'en-US',
  debug: false,
  proxy: {
    server: process.env.PROXY_SERVER || 'http://dc.oxylabs.io:8000',
    username: `user-${PROXY_USERNAME_BASE}-country-US`,
    password: process.env.PROXY_PASSWORD || 'Regenai_2024'
  }
};

console.log('🔍 Testing g-search-mcp with Oxylabs proxy...\n');
console.log('Configuration:');
console.log(`  Query: ${searchOptions.queries[0]}`);
console.log(`  Proxy: ${searchOptions.proxy.server}`);
console.log(`  Country: US`);
console.log(`  Results limit: ${searchOptions.limit}\n`);

console.log('🚀 Starting search...\n');

try {
  const results = await multiGoogleSearch(searchOptions.queries, searchOptions);
  
  console.log('✅ Search completed successfully!\n');
  console.log('📊 Results:\n');
  
  for (const search of results) {
    console.log(`Query: "${search.query}"`);
    console.log(`Found ${search.results.length} results:\n`);
    
    search.results.forEach((result, index) => {
      console.log(`${index + 1}. ${result.title}`);
      console.log(`   ${result.link}`);
      console.log(`   ${result.snippet.substring(0, 100)}...`);
      console.log('');
    });
  }
  
  console.log('\n✨ Proxy integration is working perfectly!\n');
  
} catch (error) {
  console.error('\n❌ Search failed:', error.message);
  console.error('\n💡 This may happen due to:');
  console.error('   1. Google CAPTCHA (try with debug: true to solve manually)');
  console.error('   2. Timeout (increase timeout value)');
  console.error('   3. Proxy rate limiting (check Oxylabs dashboard)');
  console.error('\nNote: The proxy connection itself is working (verified in test_proxy.js)\n');
  process.exit(1);
}

