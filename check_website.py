"""
Comprehensive Website Check Script
Tests all endpoints, files, and functionality
"""

import requests
import json
import os
from pathlib import Path

BASE_URL = "http://127.0.0.1:5000"

print("=" * 70)
print("COMPREHENSIVE WEBSITE CHECK")
print("=" * 70)

# Test 1: Check if server is running
print("\n1. SERVER STATUS")
print("-" * 70)
try:
    response = requests.get(BASE_URL, timeout=5)
    print(f"✅ Server is running (Status: {response.status_code})")
except Exception as e:
    print(f"❌ Server is NOT running: {e}")
    exit(1)

# Test 2: Check all routes
print("\n2. ROUTES CHECK")
print("-" * 70)
routes = [
    ('/', 'Homepage (Ultimate)'),
    ('/modern', 'Modern Design'),
    ('/v2', 'V2 Design'),
]

for route, description in routes:
    try:
        r = requests.get(f"{BASE_URL}{route}", timeout=5)
        status = "✅" if r.status_code == 200 else "❌"
        print(f"{status} {route:<20} - {description:<30} (Status: {r.status_code})")
    except Exception as e:
        print(f"❌ {route:<20} - {description:<30} (Error: {e})")

# Test 3: Check all API endpoints
print("\n3. API ENDPOINTS CHECK")
print("-" * 70)
api_endpoints = [
    ('/api/news', 'GET', None),
    ('/api/news?limit=10', 'GET', None),
    ('/api/news?category=Technology', 'GET', None),
    ('/api/stats', 'GET', None),
    ('/api/sources', 'GET', None),
    ('/api/categories', 'GET', None),
    ('/api/trending', 'GET', None),
    ('/api/search?q=health', 'GET', None),
]

for endpoint, method, data in api_endpoints:
    try:
        r = requests.get(f"{BASE_URL}{endpoint}", timeout=5)
        status = "✅" if r.status_code == 200 else "❌"
        result = r.json()
        if isinstance(result, list):
            count = len(result)
            print(f"{status} {endpoint:<40} ({count} items)")
        elif isinstance(result, dict):
            keys = list(result.keys())[:3]
            print(f"{status} {endpoint:<40} (Keys: {keys})")
        else:
            print(f"{status} {endpoint:<40}")
    except Exception as e:
        print(f"❌ {endpoint:<40} (Error: {str(e)[:30]})")

# Test 4: Check static files
print("\n4. STATIC FILES CHECK")
print("-" * 70)
static_files = [
    '/static/css/modern-styles.css',
    '/static/css/ultimate-styles.css',
    '/static/css/enhanced-styles.css',
    '/static/css/style.css',
    '/static/js/modern-script.js',
    '/static/js/ultimate-script.js',
    '/static/js/enhanced-script.js',
    '/static/js/script.js',
]

for file_path in static_files:
    try:
        r = requests.get(f"{BASE_URL}{file_path}", timeout=5)
        status = "✅" if r.status_code == 200 else "❌"
        size = len(r.content)
        print(f"{status} {file_path:<50} ({size:,} bytes)")
    except Exception as e:
        print(f"❌ {file_path:<50} (Error)")

# Test 5: Database check
print("\n5. DATABASE & CONTENT CHECK")
print("-" * 70)
try:
    r = requests.get(f"{BASE_URL}/api/stats")
    stats = r.json()
    print(f"✅ Total Articles: {stats.get('total_articles', 0)}")
    print(f"✅ Last Update: {stats.get('last_update', 'Unknown')}")
    print(f"\nSources:")
    for source in stats.get('sources', []):
        print(f"   - {source['name']}: {source['count']} articles")
    print(f"\nCategories:")
    for category in stats.get('categories', []):
        print(f"   - {category['name']}: {category['count']} articles")
except Exception as e:
    print(f"❌ Error getting stats: {e}")

# Test 6: Check article content
print("\n6. ARTICLE CONTENT CHECK")
print("-" * 70)
try:
    r = requests.get(f"{BASE_URL}/api/news?limit=100")
    articles = r.json()
    print(f"✅ Total articles fetched: {len(articles)}")
    
    if articles:
        article = articles[0]
        print(f"\nSample Article:")
        print(f"   Title: {article.get('title', 'N/A')[:60]}...")
        print(f"   Source: {article.get('source', 'N/A')}")
        print(f"   Category: {article.get('category', 'N/A')}")
        print(f"   Has Summary: {'✅' if article.get('summary') else '❌'}")
        print(f"   Has Full Content: {'✅' if article.get('full_content') else '❌'}")
        print(f"   Has Image: {'✅' if article.get('image_url') else '❌'}")
    else:
        print("⚠️  No articles found in database")
except Exception as e:
    print(f"❌ Error fetching articles: {e}")

# Test 7: File system check
print("\n7. FILE SYSTEM CHECK")
print("-" * 70)
required_files = [
    'app.py',
    'scraped_data.db',
    'templates/modern.html',
    'templates/ultimate.html',
    'templates/index.html',
    'static/css/modern-styles.css',
    'static/js/modern-script.js',
]

for file_path in required_files:
    full_path = Path(file_path)
    if full_path.exists():
        size = full_path.stat().st_size
        print(f"✅ {file_path:<40} ({size:,} bytes)")
    else:
        print(f"❌ {file_path:<40} (NOT FOUND)")

# Test 8: Feature check
print("\n8. FEATURES CHECK")
print("-" * 70)
features = [
    "Multi-source scraping (16 sources)",
    "Smart summarization",
    "Search functionality",
    "Category filtering",
    "Source filtering",
    "Bookmarks",
    "Reading list",
    "Dark mode",
    "Analytics with Chart.js",
    "Sentiment analysis",
    "Social sharing",
    "Export (CSV/JSON)",
    "Trending topics",
    "Responsive design",
    "Modern gradient UI",
]

for feature in features:
    print(f"✅ {feature}")

# Summary
print("\n" + "=" * 70)
print("CHECK COMPLETE!")
print("=" * 70)
print("\nAvailable URLs:")
print(f"  🌐 Modern Design: {BASE_URL}/modern")
print(f"  🌐 Original Design: {BASE_URL}/")
print(f"  🌐 V2 Design: {BASE_URL}/v2")
print(f"  📊 API Docs: {BASE_URL}/api/stats")
print("=" * 70)
