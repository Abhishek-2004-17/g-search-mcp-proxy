# Using Proxy with g-search-mcp

This document explains how to use proxy servers with the g-search-mcp Google Search MCP Server.

## Overview

The g-search-mcp server now supports proxy configuration, allowing you to route all browser traffic through a proxy server. This is particularly useful for:

- **IP Rotation**: Use services like Oxylabs, Bright Data, or other proxy providers
- **Geographic Targeting**: Search from specific countries or regions
- **Rate Limiting Avoidance**: Distribute requests across multiple IPs
- **Privacy**: Hide your actual IP address from Google

## Proxy Configuration

The proxy feature supports three parameters:

1. **proxyServer** (required): The proxy server URL including protocol and port
2. **proxyUsername** (optional): Username for proxy authentication
3. **proxyPassword** (optional): Password for proxy authentication

## Usage with Oxylabs

### Oxylabs Credentials Format

Oxylabs allows you to include targeting parameters in the username. For example:

```
Username: user-regenai_E08Ee-country-US
Password: Regenai_2024
Server: http://dc.oxylabs.io:8000
```

This format allows you to:
- Specify your base username: `regenai_E08Ee`
- Add country targeting: `-country-US`
- Use other Oxylabs parameters as needed

### Example 1: Basic Oxylabs Search (US Location)

```json
{
  "queries": ["AI tools", "machine learning"],
  "limit": 10,
  "timeout": 60000,
  "proxyServer": "http://dc.oxylabs.io:8000",
  "proxyUsername": "user-regenai_E08Ee-country-US",
  "proxyPassword": "Regenai_2024"
}
```

### Example 2: Different Countries

**Search from UK:**
```json
{
  "queries": ["best restaurants London"],
  "proxyServer": "http://dc.oxylabs.io:8000",
  "proxyUsername": "user-regenai_E08Ee-country-GB",
  "proxyPassword": "Regenai_2024"
}
```

**Search from Germany:**
```json
{
  "queries": ["beste hotels Berlin"],
  "proxyServer": "http://dc.oxylabs.io:8000",
  "proxyUsername": "user-regenai_E08Ee-country-DE",
  "proxyPassword": "Regenai_2024"
}
```

### Example 3: Session Persistence

Oxylabs allows you to maintain the same IP across multiple requests using session IDs:

```json
{
  "queries": ["keyword research", "SEO tools"],
  "proxyServer": "http://dc.oxylabs.io:8000",
  "proxyUsername": "user-regenai_E08Ee-session-12345-country-US",
  "proxyPassword": "Regenai_2024"
}
```

## Testing Proxy Connection

You can test your Oxylabs proxy connection using curl:

```bash
curl -x dc.oxylabs.io:8000 \
  -U "user-regenai_E08Ee-country-US:Regenai_2024" \
  https://ip.oxylabs.io/location
```

This should return JSON showing your proxy location:

```json
{
  "ip": "xxx.xxx.xxx.xxx",
  "country": "US",
  "city": "New York",
  ...
}
```

## Python Integration Example

If you're using the g-search-mcp server from Python (like in your keyword ranking service), here's how to pass proxy parameters:

```python
import subprocess
import json

def search_with_proxy(queries, proxy_config):
    """
    Execute Google search through g-search-mcp with proxy support
    
    Args:
        queries: List of search queries
        proxy_config: Dict with keys 'server', 'username', 'password'
    """
    search_params = {
        "queries": queries,
        "limit": 10,
        "timeout": 60000,
        "proxyServer": proxy_config['server'],
        "proxyUsername": proxy_config['username'],
        "proxyPassword": proxy_config['password']
    }
    
    # Example: Call the MCP server (adjust based on your implementation)
    result = subprocess.run(
        ['node', '/path/to/g-search-mcp/build/index.js'],
        input=json.dumps(search_params),
        capture_output=True,
        text=True
    )
    
    return json.loads(result.stdout)

# Usage
proxy_config = {
    'server': 'http://dc.oxylabs.io:8000',
    'username': 'user-regenai_E08Ee-country-US',
    'password': 'Regenai_2024'
}

results = search_with_proxy(['AI tools', 'machine learning'], proxy_config)
```

## Oxylabs Country Codes

Common country codes for Oxylabs:

| Country       | Code | Username Format                          |
|---------------|------|------------------------------------------|
| United States | US   | user-regenai_E08Ee-country-US           |
| United Kingdom| GB   | user-regenai_E08Ee-country-GB           |
| Germany       | DE   | user-regenai_E08Ee-country-DE           |
| France        | FR   | user-regenai_E08Ee-country-FR           |
| Canada        | CA   | user-regenai_E08Ee-country-CA           |
| Australia     | AU   | user-regenai_E08Ee-country-AU           |
| Japan         | JP   | user-regenai_E08Ee-country-JP           |
| India         | IN   | user-regenai_E08Ee-country-IN           |

For a complete list, see [Oxylabs Documentation](https://developers.oxylabs.io/scraper-apis/serp-scraper-api/google/parameter-values#geo_location).

## Other Proxy Providers

The proxy feature works with any HTTP/HTTPS proxy that supports basic authentication:

### Bright Data (Luminati)
```json
{
  "proxyServer": "http://brd.superproxy.io:22225",
  "proxyUsername": "your-customer-id-country-us",
  "proxyPassword": "your-password"
}
```

### SmartProxy
```json
{
  "proxyServer": "http://gate.smartproxy.com:7000",
  "proxyUsername": "your-username",
  "proxyPassword": "your-password"
}
```

### GeoNode
```json
{
  "proxyServer": "http://premium-residential.geonode.com:9000",
  "proxyUsername": "your-username",
  "proxyPassword": "your-password"
}
```

## Troubleshooting

### Connection Timeout

If searches are timing out with proxy enabled:

1. **Increase timeout**: Set `timeout` to 120000 (2 minutes) or higher
2. **Check proxy connectivity**: Test with curl first
3. **Verify credentials**: Ensure username/password are correct

### Authentication Failed

If you get authentication errors:

1. **Check username format**: Oxylabs requires `user-USERNAME-country-XX` format
2. **Verify password**: Ensure no extra spaces or characters
3. **Test with curl**: Confirm credentials work outside the MCP server

### Slow Performance

Proxy servers can be slower than direct connections:

1. **Choose closer locations**: Use proxy servers geographically closer to your target
2. **Use session IDs**: Maintain same IP for multiple requests
3. **Residential vs Datacenter**: Datacenter proxies are usually faster but more detectable

## Best Practices

1. **Always test proxy first**: Use curl to verify connectivity before using in MCP server
2. **Handle failures gracefully**: Proxy connections can fail, implement retry logic
3. **Rotate sessions**: For large-scale scraping, rotate session IDs to distribute load
4. **Monitor usage**: Track proxy bandwidth/request usage to stay within limits
5. **Comply with TOS**: Ensure your use case complies with both proxy provider and Google's terms of service

## Security Note

⚠️ **Never commit proxy credentials to version control!**

Store credentials in environment variables or secure configuration:

```python
import os

proxy_config = {
    'server': os.getenv('PROXY_SERVER'),
    'username': os.getenv('PROXY_USERNAME'),
    'password': os.getenv('PROXY_PASSWORD')
}
```

## Support

For issues specific to:
- **g-search-mcp**: File an issue on the GitHub repository
- **Oxylabs**: Contact Oxylabs support or check their documentation
- **Other proxies**: Contact your proxy provider's support

## Credits

Proxy support added to g-search-mcp to enable enterprise-scale Google search capabilities with IP rotation and geographic targeting.

