# Oxylabs Proxy Quick Start Guide

## Your Oxylabs Credentials

```
Server:   dc.oxylabs.io:8000
Username: regenai_E08Ee
Password: Regenai_2024
```

## Quick Test

Test your proxy connection with curl:

```bash
curl -x dc.oxylabs.io:8000 \
  -U "user-regenai_E08Ee-country-US:Regenai_2024" \
  https://ip.oxylabs.io/location
```

Expected output:
```json
{
  "ip": "xxx.xxx.xxx.xxx",
  "country": "US",
  "city": "...",
  ...
}
```

## Using with g-search-mcp

### Method 1: Direct API Call (JSON)

```json
{
  "queries": ["your search term"],
  "limit": 10,
  "proxyServer": "http://dc.oxylabs.io:8000",
  "proxyUsername": "user-regenai_E08Ee-country-US",
  "proxyPassword": "Regenai_2024"
}
```

### Method 2: Python Integration

```python
search_options = {
    "queries": ["AI tools", "machine learning"],
    "limit": 10,
    "timeout": 60000,
    "proxyServer": "http://dc.oxylabs.io:8000",
    "proxyUsername": "user-regenai_E08Ee-country-US",
    "proxyPassword": "Regenai_2024"
}

# Pass to your g-search-mcp integration
results = search_google(search_options)
```

### Method 3: Environment Variables (Recommended)

Create a `.env` file:

```bash
PROXY_SERVER=http://dc.oxylabs.io:8000
PROXY_USERNAME_BASE=regenai_E08Ee
PROXY_PASSWORD=Regenai_2024
```

In your Python code:

```python
import os

def get_proxy_config(country="US"):
    """Generate proxy config with country targeting"""
    username_base = os.getenv('PROXY_USERNAME_BASE')
    return {
        'server': os.getenv('PROXY_SERVER'),
        'username': f'user-{username_base}-country-{country}',
        'password': os.getenv('PROXY_PASSWORD')
    }

# Usage
us_proxy = get_proxy_config("US")
uk_proxy = get_proxy_config("GB")
```

## Country Targeting

Change the country code in the username:

| Country | Username Format |
|---------|----------------|
| 🇺🇸 USA | `user-regenai_E08Ee-country-US` |
| 🇬🇧 UK | `user-regenai_E08Ee-country-GB` |
| 🇩🇪 Germany | `user-regenai_E08Ee-country-DE` |
| 🇫🇷 France | `user-regenai_E08Ee-country-FR` |
| 🇨🇦 Canada | `user-regenai_E08Ee-country-CA` |
| 🇦🇺 Australia | `user-regenai_E08Ee-country-AU` |
| 🇯🇵 Japan | `user-regenai_E08Ee-country-JP` |

## Session Management

Keep the same IP across multiple requests:

```json
{
  "proxyUsername": "user-regenai_E08Ee-session-abc123-country-US",
  ...
}
```

The `session-abc123` part keeps you on the same IP.

## Testing the Integration

Run the test script:

```bash
cd /mnt/d/programs/work-gitlab/cleo/SEO/backend/g-search-mcp
node test_proxy.js
```

Expected output:
```
🔍 Testing Oxylabs proxy connection...

Proxy Configuration:
  Server: http://dc.oxylabs.io:8000
  Username: user-regenai_E08Ee-country-US
  Password: ************

🚀 Launching browser with proxy...

📍 Test 1: Checking proxy IP location...
✅ Proxy is working!
   IP: xxx.xxx.xxx.xxx
   Country: US
   City: New York

🔎 Test 2: Performing Google search through proxy...
✅ Google search successful through proxy!

✨ All tests passed! Proxy is configured correctly.
```

## Troubleshooting

### ❌ "Authentication failed"
- Check username format: must be `user-regenai_E08Ee-country-XX`
- Verify password is exactly: `Regenai_2024`
- Ensure no extra spaces

### ❌ "Connection timeout"
- Increase `timeout` to 120000 (2 minutes)
- Check your internet connection
- Verify Oxylabs account is active

### ❌ "Proxy server not responding"
- Test with curl first (see above)
- Check Oxylabs dashboard for account status
- Try different country: `-country-GB`

## Integration with Your Keyword Ranking Service

In your `keyword_ranking_service.py`, update the MCP server call:

```python
def call_gsearch_mcp(self, queries):
    """Call g-search-mcp with Oxylabs proxy"""
    search_params = {
        'queries': queries,
        'limit': 100,  # Get more results for ranking
        'timeout': 120000,
        'proxyServer': os.getenv('PROXY_SERVER', 'http://dc.oxylabs.io:8000'),
        'proxyUsername': f"user-{os.getenv('PROXY_USERNAME_BASE', 'regenai_E08Ee')}-country-US",
        'proxyPassword': os.getenv('PROXY_PASSWORD', 'Regenai_2024')
    }
    
    # Call MCP server with subprocess or your existing method
    result = subprocess.run(
        ['node', f'{self.gsearch_path}/build/index.js'],
        input=json.dumps(search_params),
        capture_output=True,
        text=True,
        timeout=180
    )
    
    return json.loads(result.stdout)
```

## Best Practices

1. ✅ **Always use environment variables** for credentials
2. ✅ **Test with curl first** before integrating
3. ✅ **Use session IDs** for consistent results
4. ✅ **Monitor your usage** in Oxylabs dashboard
5. ✅ **Handle timeouts gracefully** with retries
6. ✅ **Rotate countries** if targeting multiple regions

## Cost Optimization

- Use **session IDs** to reduce unnecessary IP changes
- Set appropriate **timeout** values to avoid wasted requests
- **Cache results** when possible to minimize proxy usage
- **Batch queries** to use the same browser instance

## Support

- **Oxylabs Help**: https://oxylabs.io/support
- **g-search-mcp Issues**: GitHub repository
- **Full Documentation**: See `PROXY_USAGE.md`

---

**Ready to go!** Your proxy is configured and ready to use. 🚀

