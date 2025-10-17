"""
Test script to verify the web scraper functionality
"""

import sys
import os

# Add current directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

def test_imports():
    """Test if all required packages are installed"""
    print("Testing imports...")
    try:
        import flask
        print("✓ Flask installed")
        import flask_cors
        print("✓ Flask-CORS installed")
        import requests
        print("✓ Requests installed")
        import bs4
        print("✓ BeautifulSoup4 installed")
        import apscheduler
        print("✓ APScheduler installed")
        import sqlite3
        print("✓ SQLite3 available")
        print("\n✅ All dependencies are installed!\n")
        return True
    except ImportError as e:
        print(f"\n❌ Missing dependency: {e}\n")
        return False

def test_database():
    """Test database initialization"""
    print("Testing database...")
    try:
        from app import init_db, get_db
        
        # Remove old test database if exists
        if os.path.exists('test_scraper.db'):
            os.remove('test_scraper.db')
        
        # Temporarily change database name
        import app
        old_db = app.DATABASE
        app.DATABASE = 'test_scraper.db'
        
        # Initialize database
        init_db()
        
        # Test connection
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='news_articles'")
        result = cursor.fetchone()
        conn.close()
        
        # Restore old database name
        app.DATABASE = old_db
        
        if result:
            print("✓ Database table created successfully")
            print("✅ Database test passed!\n")
            
            # Cleanup
            if os.path.exists('test_scraper.db'):
                os.remove('test_scraper.db')
            
            return True
        else:
            print("❌ Database table not created")
            return False
            
    except Exception as e:
        print(f"❌ Database test failed: {e}\n")
        return False

def test_scraper():
    """Test web scraping functionality"""
    print("Testing web scraper...")
    try:
        import requests
        from bs4 import BeautifulSoup
        
        # Test with a simple request
        url = 'https://www.bbc.com/news'
        headers = {'User-Agent': 'Mozilla/5.0'}
        
        response = requests.get(url, headers=headers, timeout=10)
        
        if response.status_code == 200:
            soup = BeautifulSoup(response.content, 'html.parser')
            print(f"✓ Successfully connected to {url}")
            print(f"✓ Page title: {soup.title.string if soup.title else 'N/A'}")
            print("✅ Web scraper test passed!\n")
            return True
        else:
            print(f"❌ Failed to connect: Status {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Scraper test failed: {e}\n")
        print("Note: This might fail if you're offline or the website is blocking requests")
        return False

def test_flask_app():
    """Test Flask application"""
    print("Testing Flask application...")
    try:
        from app import app
        
        # Test in testing mode
        app.config['TESTING'] = True
        client = app.test_client()
        
        # Test home route
        response = client.get('/')
        if response.status_code == 200:
            print("✓ Home route working")
        else:
            print(f"❌ Home route failed: {response.status_code}")
            return False
        
        # Test API route
        response = client.get('/api/stats')
        if response.status_code == 200:
            print("✓ API route working")
            print("✅ Flask application test passed!\n")
            return True
        else:
            print(f"❌ API route failed: {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Flask test failed: {e}\n")
        return False

def main():
    """Run all tests"""
    print("=" * 60)
    print("WEB SCRAPER PROJECT - TEST SUITE")
    print("=" * 60)
    print()
    
    results = []
    
    # Run tests
    results.append(("Dependencies", test_imports()))
    results.append(("Database", test_database()))
    results.append(("Web Scraper", test_scraper()))
    results.append(("Flask App", test_flask_app()))
    
    # Summary
    print("=" * 60)
    print("TEST SUMMARY")
    print("=" * 60)
    
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    for test_name, result in results:
        status = "✅ PASSED" if result else "❌ FAILED"
        print(f"{test_name}: {status}")
    
    print()
    print(f"Total: {passed}/{total} tests passed")
    print("=" * 60)
    
    if passed == total:
        print("\n🎉 All tests passed! Your web scraper is ready to run!")
        print("\nNext steps:")
        print("1. Run: python app.py")
        print("2. Open: http://localhost:5000")
        print("3. Click 'Refresh Now' to scrape news")
    else:
        print("\n⚠️ Some tests failed. Please check the errors above.")
        print("Make sure all dependencies are installed:")
        print("pip install -r requirements.txt")

if __name__ == '__main__':
    main()
