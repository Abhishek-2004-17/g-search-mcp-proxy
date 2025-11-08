#!/usr/bin/env python3
"""
Example: Using g-search-mcp with Oxylabs proxy from environment variables

This script demonstrates how to integrate g-search-mcp into your Python code
while loading proxy credentials from environment variables.

Usage:
    python example_python_integration.py
"""

import os
import json
import subprocess
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables from .env file
# Adjust the path based on where your .env file is located
env_path = Path(__file__).parent.parent.parent / '.env'
load_dotenv(dotenv_path=env_path)

class GSearchMCPClient:
    """Client for interacting with g-search-mcp server"""
    
    def __init__(self):
        self.gsearch_path = Path(__file__).parent
        print(f"✓ Loaded environment variables from: {env_path}")
        print(f"✓ G-search-mcp path: {self.gsearch_path}")
    
    def search(self, queries, country="US", limit=10, timeout=120000, debug=False):
        """
        Perform Google search using g-search-mcp with Oxylabs proxy
        
        Args:
            queries (list): List of search queries
            country (str): Country code (US, GB, DE, etc.)
            limit (int): Number of results per query
            timeout (int): Timeout in milliseconds
            debug (bool): Show browser window for debugging
            
        Returns:
            dict: Search results
        """
        # Build proxy configuration from environment variables
        proxy_username_base = os.getenv('PROXY_USERNAME_BASE', 'regenai_E08Ee')
        proxy_username = f'user-{proxy_username_base}-country-{country}'
        
        search_params = {
            'queries': queries,
            'limit': limit,
            'timeout': timeout,
            'locale': 'en-US',
            'debug': debug,
            'noSaveState': False,  # Save browser state for better performance
            'proxyServer': os.getenv('PROXY_SERVER', 'http://dc.oxylabs.io:8000'),
            'proxyUsername': proxy_username,
            'proxyPassword': os.getenv('PROXY_PASSWORD', 'Regenai_2024')
        }
        
        print(f"\n🔍 Searching for {len(queries)} queries...")
        print(f"   Proxy: {search_params['proxyServer']}")
        print(f"   Country: {country}")
        print(f"   Username: {proxy_username}")
        
        try:
            result = subprocess.run(
                ['node', str(self.gsearch_path / 'build' / 'index.js')],
                input=json.dumps(search_params),
                capture_output=True,
                text=True,
                timeout=timeout / 1000 + 30,  # Add 30 second buffer
                cwd=str(self.gsearch_path)
            )
            
            if result.returncode != 0:
                raise Exception(f"MCP server error: {result.stderr}")
            
            return json.loads(result.stdout)
            
        except subprocess.TimeoutExpired:
            raise Exception("Search timeout - this may be due to Google bot detection")
        except json.JSONDecodeError as e:
            raise Exception(f"Failed to parse response: {e}\nOutput: {result.stdout[:200]}")
        except Exception as e:
            raise Exception(f"Search failed: {str(e)}")
    
    def check_ranking(self, website, keywords, country="US"):
        """
        Check website ranking for keywords
        
        Args:
            website (str): Website domain to check (e.g., "example.com")
            keywords (list): List of keywords to check ranking for
            country (str): Country code
            
        Returns:
            dict: Ranking results for each keyword
        """
        print(f"\n🎯 Checking rankings for: {website}")
        print(f"   Keywords: {', '.join(keywords)}")
        
        rankings = {}
        
        for keyword in keywords:
            try:
                print(f"\n   Checking: {keyword}...")
                
                # Search with higher limit to find ranking
                data = self.search([keyword], country=country, limit=100, timeout=120000)
                
                # Find website in results
                rank = None
                url = None
                
                if 'searches' in data and len(data['searches']) > 0:
                    results = data['searches'][0].get('results', [])
                    
                    for idx, result in enumerate(results, 1):
                        if website.lower() in result['link'].lower():
                            rank = idx
                            url = result['link']
                            break
                    
                    rankings[keyword] = {
                        'rank': rank,
                        'url': url,
                        'total_results': len(results)
                    }
                    
                    if rank:
                        print(f"   ✅ Found at rank #{rank}")
                    else:
                        print(f"   ❌ Not found in top {len(results)}")
                else:
                    rankings[keyword] = {
                        'rank': None,
                        'url': None,
                        'error': 'No results returned'
                    }
                    print(f"   ⚠️  No results returned")
                    
            except Exception as e:
                print(f"   ⚠️  Error: {str(e)[:100]}")
                rankings[keyword] = {
                    'rank': None,
                    'url': None,
                    'error': str(e)
                }
        
        return rankings


def main():
    """Example usage"""
    
    # Verify environment variables are loaded
    if not os.getenv('PROXY_SERVER'):
        print("⚠️  Warning: PROXY_SERVER not found in environment variables")
        print("   Make sure .env file exists and contains:")
        print("     PROXY_SERVER=http://dc.oxylabs.io:8000")
        print("     PROXY_USERNAME_BASE=regenai_E08Ee")
        print("     PROXY_PASSWORD=Regenai_2024")
        return
    
    print("="*70)
    print("G-SEARCH-MCP PYTHON INTEGRATION EXAMPLE")
    print("="*70)
    
    # Create client
    client = GSearchMCPClient()
    
    # Example 1: Simple search
    print("\n" + "="*70)
    print("EXAMPLE 1: Simple Search")
    print("="*70)
    
    try:
        results = client.search(
            queries=['artificial intelligence'],
            country='US',
            limit=5
        )
        
        print("\n✅ Search completed!")
        for search in results.get('searches', []):
            print(f"\nQuery: {search['query']}")
            print(f"Results found: {len(search['results'])}")
            for i, result in enumerate(search['results'][:3], 1):
                print(f"  {i}. {result['title']}")
                print(f"     {result['link']}")
                
    except Exception as e:
        print(f"\n❌ Search failed: {e}")
    
    # Example 2: Check rankings
    print("\n" + "="*70)
    print("EXAMPLE 2: Check Rankings")
    print("="*70)
    
    try:
        rankings = client.check_ranking(
            website='wikipedia.org',
            keywords=['artificial intelligence', 'machine learning'],
            country='US'
        )
        
        print("\n📊 RANKING RESULTS:")
        print("-"*70)
        for keyword, data in rankings.items():
            if data['rank']:
                print(f"  {keyword}: Rank #{data['rank']}")
                print(f"    URL: {data['url']}")
            else:
                error = data.get('error', 'Not found in top 100')
                print(f"  {keyword}: {error}")
                
    except Exception as e:
        print(f"\n❌ Ranking check failed: {e}")
    
    print("\n" + "="*70)


if __name__ == "__main__":
    main()

