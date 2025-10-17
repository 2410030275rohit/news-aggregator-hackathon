"""
Comprehensive Website Testing Script
Tests all API endpoints, features, and functionality
"""

import requests
import json
import sys
from datetime import datetime

BASE_URL = "http://127.0.0.1:5000"

def print_header(title):
    """Print a formatted header"""
    print("\n" + "="*60)
    print(f"  {title}")
    print("="*60)

def print_result(test_name, passed, details=""):
    """Print test result"""
    status = "✅ PASS" if passed else "❌ FAIL"
    print(f"{status} - {test_name}")
    if details:
        print(f"   {details}")

def test_homepage():
    """Test if homepage loads"""
    print_header("Testing Homepage")
    try:
        r = requests.get(BASE_URL, timeout=5)
        passed = r.status_code == 200 and "Ultimate News Aggregator" in r.text
        print_result("Homepage loads", passed, f"Status: {r.status_code}")
        return passed
    except Exception as e:
        print_result("Homepage loads", False, str(e))
        return False

def test_api_news():
    """Test /api/news endpoint"""
    print_header("Testing /api/news Endpoint")
    try:
        r = requests.get(f"{BASE_URL}/api/news", timeout=5)
        data = r.json()
        
        # Check status code
        status_ok = r.status_code == 200
        print_result("Status code 200", status_ok)
        
        # Check data is list
        is_list = isinstance(data, list)
        print_result("Returns list of articles", is_list, f"Got {len(data)} articles")
        
        if data:
            # Check first article structure
            first_article = data[0]
            required_fields = ['id', 'title', 'description', 'url', 'source', 'category']
            has_fields = all(field in first_article for field in required_fields)
            print_result("Article has required fields", has_fields, f"Fields: {list(first_article.keys())}")
            
            # Check for summary field
            has_summary = 'summary' in first_article
            print_result("Article has summary field", has_summary)
            
            # Check for full_content field
            has_full_content = 'full_content' in first_article
            print_result("Article has full_content field", has_full_content)
            
            return status_ok and is_list and has_fields
        else:
            print_result("Has articles", False, "No articles found!")
            return False
            
    except Exception as e:
        print_result("API /news endpoint", False, str(e))
        return False

def test_api_sources():
    """Test /api/sources endpoint"""
    print_header("Testing /api/sources Endpoint")
    try:
        r = requests.get(f"{BASE_URL}/api/sources", timeout=5)
        data = r.json()
        
        status_ok = r.status_code == 200
        print_result("Status code 200", status_ok)
        
        is_list = isinstance(data, list)
        print_result("Returns list of sources", is_list, f"Got {len(data)} sources")
        
        # Check for key sources
        sources = [s.lower() for s in data]
        key_sources = ['cnn', 'guardian', 'verge', 'cnbc']
        has_key_sources = any(key in ''.join(sources) for key in key_sources)
        print_result("Has key news sources", has_key_sources, f"Sources: {', '.join(data[:5])}")
        
        return status_ok and is_list
        
    except Exception as e:
        print_result("API /sources endpoint", False, str(e))
        return False

def test_api_categories():
    """Test /api/categories endpoint"""
    print_header("Testing /api/categories Endpoint")
    try:
        r = requests.get(f"{BASE_URL}/api/categories", timeout=5)
        data = r.json()
        
        status_ok = r.status_code == 200
        print_result("Status code 200", status_ok)
        
        is_list = isinstance(data, list)
        print_result("Returns list of categories", is_list, f"Got {len(data)} categories")
        
        if data:
            # Check for expected categories
            expected = ['Technology', 'Business', 'Health', 'Science']
            has_expected = any(cat in data for cat in expected)
            print_result("Has expected categories", has_expected, f"Categories: {', '.join(data)}")
            
            return status_ok and is_list and has_expected
        return status_ok and is_list
        
    except Exception as e:
        print_result("API /categories endpoint", False, str(e))
        return False

def test_api_stats():
    """Test /api/stats endpoint"""
    print_header("Testing /api/stats Endpoint")
    try:
        r = requests.get(f"{BASE_URL}/api/stats", timeout=5)
        data = r.json()
        
        status_ok = r.status_code == 200
        print_result("Status code 200", status_ok)
        
        # Check for required fields
        required_fields = ['total_articles', 'sources', 'categories']
        has_fields = all(field in data for field in required_fields)
        print_result("Has required stats fields", has_fields)
        
        if 'total_articles' in data:
            total = data['total_articles']
            has_articles = total > 0
            print_result("Has articles in database", has_articles, f"Total: {total} articles")
            
            if 'sources' in data:
                print_result("Sources breakdown available", True, f"{len(data['sources'])} sources")
            
            if 'categories' in data:
                print_result("Categories breakdown available", True, f"{len(data['categories'])} categories")
            
            return status_ok and has_fields and has_articles
        
        return status_ok and has_fields
        
    except Exception as e:
        print_result("API /stats endpoint", False, str(e))
        return False

def test_api_trending():
    """Test /api/trending endpoint"""
    print_header("Testing /api/trending Endpoint")
    try:
        r = requests.get(f"{BASE_URL}/api/trending", timeout=5)
        data = r.json()
        
        status_ok = r.status_code == 200
        print_result("Status code 200", status_ok)
        
        is_dict = isinstance(data, dict)
        print_result("Returns trending keywords dictionary", is_dict)
        
        if is_dict and data:
            top_keywords = list(data.keys())[:5]
            print_result("Has trending keywords", True, f"Top keywords: {', '.join(top_keywords)}")
        
        return status_ok
        
    except Exception as e:
        print_result("API /trending endpoint", False, str(e))
        return False

def test_api_search():
    """Test /api/search endpoint"""
    print_header("Testing /api/search Endpoint")
    try:
        # Search for a common word
        r = requests.get(f"{BASE_URL}/api/search?q=the", timeout=5)
        data = r.json()
        
        status_ok = r.status_code == 200
        print_result("Search status code 200", status_ok)
        
        is_list = isinstance(data, list)
        print_result("Returns search results list", is_list)
        
        if is_list:
            print_result("Search functionality works", True, f"Found {len(data)} results for 'the'")
        
        return status_ok and is_list
        
    except Exception as e:
        print_result("API /search endpoint", False, str(e))
        return False

def test_static_files():
    """Test if static files load"""
    print_header("Testing Static Files")
    
    files = [
        ("/static/css/ultimate-styles.css", "CSS file"),
        ("/static/js/ultimate-script.js", "JavaScript file"),
    ]
    
    all_passed = True
    for file_path, file_name in files:
        try:
            r = requests.get(f"{BASE_URL}{file_path}", timeout=5)
            passed = r.status_code == 200
            print_result(f"{file_name} loads", passed, f"Status: {r.status_code}")
            all_passed = all_passed and passed
        except Exception as e:
            print_result(f"{file_name} loads", False, str(e))
            all_passed = False
    
    return all_passed

def test_database_uniqueness():
    """Test that database has no duplicate URLs"""
    print_header("Testing Database Uniqueness")
    try:
        r = requests.get(f"{BASE_URL}/api/news?limit=100", timeout=5)
        data = r.json()
        
        urls = [article['url'] for article in data if 'url' in article]
        unique_urls = set(urls)
        
        no_duplicates = len(urls) == len(unique_urls)
        print_result("No duplicate URLs in database", no_duplicates, 
                    f"Total: {len(urls)}, Unique: {len(unique_urls)}")
        
        return no_duplicates
        
    except Exception as e:
        print_result("Database uniqueness check", False, str(e))
        return False

def run_all_tests():
    """Run all tests and print summary"""
    print("\n" + "█"*60)
    print("█" + " "*58 + "█")
    print("█" + "  🧪 COMPREHENSIVE WEBSITE TESTING".center(58) + "█")
    print("█" + " "*58 + "█")
    print("█"*60)
    print(f"\nTesting: {BASE_URL}")
    print(f"Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    tests = [
        ("Homepage", test_homepage),
        ("API /news", test_api_news),
        ("API /sources", test_api_sources),
        ("API /categories", test_api_categories),
        ("API /stats", test_api_stats),
        ("API /trending", test_api_trending),
        ("API /search", test_api_search),
        ("Static Files", test_static_files),
        ("Database Uniqueness", test_database_uniqueness),
    ]
    
    results = []
    for test_name, test_func in tests:
        try:
            passed = test_func()
            results.append((test_name, passed))
        except Exception as e:
            print(f"\n❌ CRITICAL ERROR in {test_name}: {e}")
            results.append((test_name, False))
    
    # Print summary
    print_header("TEST SUMMARY")
    passed_count = sum(1 for _, passed in results if passed)
    total_count = len(results)
    
    for test_name, passed in results:
        status = "✅ PASS" if passed else "❌ FAIL"
        print(f"{status} - {test_name}")
    
    print("\n" + "="*60)
    percentage = (passed_count / total_count) * 100
    print(f"Results: {passed_count}/{total_count} tests passed ({percentage:.1f}%)")
    
    if passed_count == total_count:
        print("\n🎉 ALL TESTS PASSED! Website is working perfectly!")
    elif passed_count >= total_count * 0.8:
        print("\n⚠️  Most tests passed. Minor issues detected.")
    else:
        print("\n❌ ATTENTION NEEDED! Multiple tests failed.")
    
    print("="*60)
    
    return passed_count == total_count

if __name__ == "__main__":
    try:
        all_passed = run_all_tests()
        sys.exit(0 if all_passed else 1)
    except KeyboardInterrupt:
        print("\n\n⚠️  Tests interrupted by user")
        sys.exit(1)
    except Exception as e:
        print(f"\n\n❌ FATAL ERROR: {e}")
        sys.exit(1)
