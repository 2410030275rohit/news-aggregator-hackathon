"""
Dynamic Web Scraper Application
Scrapes live news data and displays it on a web interface
"""

from flask import Flask, render_template, jsonify
from flask_cors import CORS
from apscheduler.schedulers.background import BackgroundScheduler
import requests
from bs4 import BeautifulSoup
import sqlite3
from datetime import datetime
import logging
import os

app = Flask(__name__)
CORS(app)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Database configuration
DATABASE = 'scraped_data.db'

def get_db():
    """Create database connection"""
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Initialize the database with required tables"""
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS news_articles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT,
            url TEXT,
            source TEXT,
            scraped_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    conn.commit()
    conn.close()
    logger.info("Database initialized successfully")

def scrape_news():
    """
    Scrape live news from BBC News
    This is a sample implementation - you can modify to scrape other sites
    """
    try:
        logger.info("Starting news scraping...")
        
        # Scrape BBC News (public website)
        url = 'https://www.bbc.com/news'
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
        
        response = requests.get(url, headers=headers, timeout=10)
        response.raise_for_status()
        
        soup = BeautifulSoup(response.content, 'html.parser')
        
        # Find news articles (adjust selectors based on actual website structure)
        articles = []
        
        # Try multiple selectors for better compatibility
        article_elements = soup.find_all(['article', 'div'], class_=lambda x: x and ('article' in x.lower() or 'story' in x.lower()), limit=15)
        
        for article in article_elements:
            try:
                # Extract title
                title_elem = article.find(['h1', 'h2', 'h3', 'h4'])
                if not title_elem:
                    continue
                    
                title = title_elem.get_text(strip=True)
                
                # Extract description
                desc_elem = article.find('p')
                description = desc_elem.get_text(strip=True) if desc_elem else "No description available"
                
                # Extract URL
                link_elem = article.find('a', href=True)
                article_url = link_elem['href'] if link_elem else ""
                
                if article_url and not article_url.startswith('http'):
                    article_url = 'https://www.bbc.com' + article_url
                
                if title and len(title) > 10:  # Filter out invalid entries
                    articles.append({
                        'title': title,
                        'description': description[:300],  # Limit description length
                        'url': article_url,
                        'source': 'BBC News'
                    })
            except Exception as e:
                logger.error(f"Error parsing article: {e}")
                continue
        
        # If BBC scraping doesn't work well, use a fallback RSS feed approach
        if len(articles) < 5:
            articles = scrape_rss_feed()
        
        # Store in database
        if articles:
            conn = get_db()
            cursor = conn.cursor()
            
            # Clear old data (keep last 100 entries)
            cursor.execute('DELETE FROM news_articles WHERE id NOT IN (SELECT id FROM news_articles ORDER BY scraped_at DESC LIMIT 100)')
            
            # Insert new articles
            for article in articles:
                cursor.execute('''
                    INSERT INTO news_articles (title, description, url, source)
                    VALUES (?, ?, ?, ?)
                ''', (article['title'], article['description'], article['url'], article['source']))
            
            conn.commit()
            conn.close()
            
            logger.info(f"Successfully scraped and stored {len(articles)} articles")
        else:
            logger.warning("No articles found during scraping")
            
    except Exception as e:
        logger.error(f"Error during web scraping: {e}")

def scrape_rss_feed():
    """
    Fallback method using RSS feed parsing
    """
    try:
        import feedparser
        
        feed_url = 'http://feeds.bbci.co.uk/news/rss.xml'
        feed = feedparser.parse(feed_url)
        
        articles = []
        for entry in feed.entries[:15]:
            articles.append({
                'title': entry.get('title', 'No title'),
                'description': entry.get('summary', 'No description')[:300],
                'url': entry.get('link', ''),
                'source': 'BBC News RSS'
            })
        
        return articles
    except Exception as e:
        logger.error(f"RSS feed parsing failed: {e}")
        return []

@app.route('/')
def index():
    """Render the main page"""
    return render_template('index.html')

@app.route('/api/news')
def get_news():
    """API endpoint to get scraped news"""
    try:
        conn = get_db()
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT title, description, url, source, scraped_at
            FROM news_articles
            ORDER BY scraped_at DESC
            LIMIT 50
        ''')
        
        articles = []
        for row in cursor.fetchall():
            articles.append({
                'title': row['title'],
                'description': row['description'],
                'url': row['url'],
                'source': row['source'],
                'scraped_at': row['scraped_at']
            })
        
        conn.close()
        
        return jsonify({
            'success': True,
            'count': len(articles),
            'articles': articles
        })
        
    except Exception as e:
        logger.error(f"Error fetching news: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/scrape-now')
def scrape_now():
    """Manual trigger for scraping"""
    try:
        scrape_news()
        return jsonify({
            'success': True,
            'message': 'Scraping completed successfully'
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/stats')
def get_stats():
    """Get statistics about scraped data"""
    try:
        conn = get_db()
        cursor = conn.cursor()
        
        cursor.execute('SELECT COUNT(*) as total FROM news_articles')
        total = cursor.fetchone()['total']
        
        cursor.execute('SELECT MAX(scraped_at) as last_update FROM news_articles')
        last_update = cursor.fetchone()['last_update']
        
        conn.close()
        
        return jsonify({
            'success': True,
            'total_articles': total,
            'last_update': last_update
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

def start_scheduler():
    """Start the background scheduler for automated scraping"""
    scheduler = BackgroundScheduler()
    
    # Schedule scraping every 30 minutes
    scheduler.add_job(func=scrape_news, trigger="interval", minutes=30)
    
    # Also scrape once at startup
    scheduler.add_job(func=scrape_news)
    
    scheduler.start()
    logger.info("Scheduler started - scraping every 30 minutes")

if __name__ == '__main__':
    # Initialize database
    init_db()
    
    # Start the scheduler
    start_scheduler()
    
    # Run the Flask app
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=False)
