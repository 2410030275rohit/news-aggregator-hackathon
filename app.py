"""
Dynamic Web Scraper Application - v3.0 ULTIMATE
Scrapes live news data and displays it on a web interface
Features: Multi-source scraping, sentiment analysis, trending topics
"""

from flask import Flask, render_template, jsonify, request, send_file
from flask_cors import CORS
from apscheduler.schedulers.background import BackgroundScheduler
import requests
from bs4 import BeautifulSoup
import sqlite3
from datetime import datetime, timedelta
import logging
import os
import re
from collections import Counter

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
            full_content TEXT,
            summary TEXT,
            url TEXT UNIQUE,
            source TEXT,
            category TEXT,
            image_url TEXT,
            scraped_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Create index for faster queries
    cursor.execute('''
        CREATE INDEX IF NOT EXISTS idx_source ON news_articles(source)
    ''')
    cursor.execute('''
        CREATE INDEX IF NOT EXISTS idx_category ON news_articles(category)
    ''')
    cursor.execute('''
        CREATE INDEX IF NOT EXISTS idx_scraped_at ON news_articles(scraped_at DESC)
    ''')
    
    conn.commit()
    conn.close()
    logger.info("Database initialized successfully")

def categorize_article(title, description):
    """Auto-categorize article based on keywords"""
    text = (title + " " + description).lower()
    
    categories = {
        'Technology': ['tech', 'ai', 'software', 'computer', 'digital', 'cyber', 'robot', 'app', 'google', 'apple', 'microsoft', 'tech', 'internet', 'data'],
        'Sports': ['football', 'soccer', 'cricket', 'tennis', 'sport', 'championship', 'tournament', 'league', 'player', 'match', 'game', 'team'],
        'Politics': ['government', 'election', 'president', 'minister', 'parliament', 'political', 'vote', 'party', 'congress', 'senate'],
        'Business': ['business', 'economy', 'market', 'stock', 'finance', 'company', 'trade', 'investment', 'bank', 'economic'],
        'Health': ['health', 'medical', 'hospital', 'doctor', 'disease', 'vaccine', 'covid', 'medicine', 'patient'],
        'Entertainment': ['movie', 'film', 'music', 'celebrity', 'actor', 'entertainment', 'hollywood', 'show', 'concert'],
        'Science': ['science', 'research', 'study', 'discovery', 'scientist', 'space', 'nasa', 'climate']
    }
    
    for category, keywords in categories.items():
        if any(keyword in text for keyword in keywords):
            return category
    
    return 'General'

def generate_summary(text, max_sentences=3):
    """Generate intelligent summary from article text"""
    if not text or len(text.strip()) < 50:
        return text
    
    # Split into sentences
    sentences = re.split(r'(?<=[.!?])\s+', text)
    
    # If text is already short, return as is
    if len(sentences) <= max_sentences:
        return text
    
    # Score sentences based on position and keyword importance
    stop_words = {'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'been', 'be', 'have', 'has', 'had', 'this', 'that', 'these', 'those', 'it', 'its'}
    
    # Extract keywords from all text
    words = re.findall(r'\b[a-z]{4,}\b', text.lower())
    word_freq = Counter([w for w in words if w not in stop_words])
    
    # Score each sentence
    sentence_scores = []
    for i, sentence in enumerate(sentences[:10]):  # Only consider first 10 sentences
        score = 0
        
        # Position bonus (first sentences are usually important)
        if i == 0:
            score += 3
        elif i == 1:
            score += 2
        
        # Word frequency score
        sentence_words = re.findall(r'\b[a-z]{4,}\b', sentence.lower())
        for word in sentence_words:
            if word in word_freq:
                score += word_freq[word]
        
        # Length bonus (prefer medium-length sentences)
        word_count = len(sentence.split())
        if 10 <= word_count <= 25:
            score += 2
        
        sentence_scores.append((score, i, sentence))
    
    # Get top sentences
    sentence_scores.sort(reverse=True, key=lambda x: x[0])
    top_sentences = sentence_scores[:max_sentences]
    
    # Sort by original position to maintain coherence
    top_sentences.sort(key=lambda x: x[1])
    
    summary = ' '.join([s[2] for s in top_sentences])
    return summary

def scrape_source(source_name, source_url, source_config):
    """Generic scraper for different news sources"""
    articles = []
    try:
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
        
        response = requests.get(source_url, headers=headers, timeout=10)
        response.raise_for_status()
        
        soup = BeautifulSoup(response.content, 'html.parser')
        
        # Find articles based on source configuration
        article_elements = soup.find_all(['article', 'div'], limit=20)
        
        for article in article_elements:
            try:
                # Extract title
                title_elem = article.find(['h1', 'h2', 'h3', 'h4'])
                if not title_elem:
                    continue
                    
                title = title_elem.get_text(strip=True)
                
                # Extract description and full content
                desc_elem = article.find('p')
                description = desc_elem.get_text(strip=True) if desc_elem else "No description available"
                
                # Extract all paragraphs for full content
                all_paragraphs = article.find_all('p')
                full_content = ' '.join([p.get_text(strip=True) for p in all_paragraphs[:5]])  # First 5 paragraphs
                if not full_content:
                    full_content = description
                
                # Generate summary
                summary = generate_summary(full_content, max_sentences=3)
                
                # Extract URL
                link_elem = article.find('a', href=True)
                article_url = link_elem['href'] if link_elem else ""
                
                # Fix relative URLs
                if article_url and not article_url.startswith('http'):
                    base_url = source_config.get('base_url', source_url)
                    article_url = base_url + article_url if not article_url.startswith('/') else base_url.rstrip('/') + article_url
                
                # Extract image
                img_elem = article.find('img')
                image_url = img_elem.get('src', '') if img_elem else ''
                if image_url and not image_url.startswith('http'):
                    base_url = source_config.get('base_url', source_url)
                    image_url = base_url.rstrip('/') + image_url if image_url.startswith('/') else ''
                
                if title and len(title) > 10:
                    category = categorize_article(title, description)
                    articles.append({
                        'title': title,
                        'description': description[:300],
                        'full_content': full_content[:1000],  # Limit to 1000 chars
                        'summary': summary,
                        'url': article_url,
                        'source': source_name,
                        'category': category,
                        'image_url': image_url
                    })
            except Exception as e:
                logger.error(f"Error parsing article from {source_name}: {e}")
                continue
        
    except Exception as e:
        logger.error(f"Error scraping {source_name}: {e}")
    
    return articles

def scrape_news():
    """
    Scrape live news from multiple sources
    """
    try:
        logger.info("Starting multi-source news scraping...")
        
        # Configure multiple news sources - ALL TYPES OF NEWS!
        sources = {
            # General News
            'BBC News': {
                'url': 'https://www.bbc.com/news',
                'base_url': 'https://www.bbc.com'
            },
            'CNN': {
                'url': 'https://www.cnn.com',
                'base_url': 'https://www.cnn.com'
            },
            'Reuters': {
                'url': 'https://www.reuters.com',
                'base_url': 'https://www.reuters.com'
            },
            'The Guardian': {
                'url': 'https://www.theguardian.com/international',
                'base_url': 'https://www.theguardian.com'
            },
            
            # Technology News
            'TechCrunch': {
                'url': 'https://techcrunch.com',
                'base_url': 'https://techcrunch.com'
            },
            'The Verge': {
                'url': 'https://www.theverge.com',
                'base_url': 'https://www.theverge.com'
            },
            'Wired': {
                'url': 'https://www.wired.com',
                'base_url': 'https://www.wired.com'
            },
            
            # Business & Finance
            'Bloomberg': {
                'url': 'https://www.bloomberg.com',
                'base_url': 'https://www.bloomberg.com'
            },
            'CNBC': {
                'url': 'https://www.cnbc.com',
                'base_url': 'https://www.cnbc.com'
            },
            'Financial Times': {
                'url': 'https://www.ft.com',
                'base_url': 'https://www.ft.com'
            },
            
            # Sports
            'ESPN': {
                'url': 'https://www.espn.com',
                'base_url': 'https://www.espn.com'
            },
            'BBC Sport': {
                'url': 'https://www.bbc.com/sport',
                'base_url': 'https://www.bbc.com'
            },
            
            # Entertainment
            'Variety': {
                'url': 'https://variety.com',
                'base_url': 'https://variety.com'
            },
            'Hollywood Reporter': {
                'url': 'https://www.hollywoodreporter.com',
                'base_url': 'https://www.hollywoodreporter.com'
            },
            
            # Science & Health
            'Science Daily': {
                'url': 'https://www.sciencedaily.com',
                'base_url': 'https://www.sciencedaily.com'
            },
            'Medical News Today': {
                'url': 'https://www.medicalnewstoday.com',
                'base_url': 'https://www.medicalnewstoday.com'
            }
        }
        
        all_articles = []
        
        # Scrape each source
        for source_name, config in sources.items():
            logger.info(f"Scraping {source_name}...")
            articles = scrape_source(source_name, config['url'], config)
            all_articles.extend(articles)
            logger.info(f"Found {len(articles)} articles from {source_name}")
        
        # If regular scraping doesn't work well, use RSS fallback
        if len(all_articles) < 10:
            logger.info("Using RSS feed fallback...")
            rss_articles = scrape_rss_feed()
            all_articles.extend(rss_articles)
        
        # Store in database
        if all_articles:
            conn = get_db()
            cursor = conn.cursor()
            
            # Clear old data (keep last 500 entries to accommodate more sources)
            cursor.execute('DELETE FROM news_articles WHERE id NOT IN (SELECT id FROM news_articles ORDER BY scraped_at DESC LIMIT 500)')
            
            # Insert new articles (skip duplicates by URL)
            for article in all_articles:
                # Check if article with this URL already exists
                cursor.execute('SELECT id FROM news_articles WHERE url = ?', (article['url'],))
                if cursor.fetchone() is None:
                    # Only insert if URL doesn't exist
                    cursor.execute('''
                        INSERT INTO news_articles (title, description, full_content, summary, url, source, category, image_url)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    ''', (
                        article['title'], 
                        article['description'],
                        article.get('full_content', article['description']),
                        article.get('summary', article['description'][:200]),
                        article['url'], 
                        article['source'],
                        article.get('category', 'General'),
                        article.get('image_url', '')
                    ))
            
            conn.commit()
            conn.close()
            
            logger.info(f"Successfully scraped and stored {len(all_articles)} articles from {len(sources)} sources")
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
    return render_template('ultimate.html')

@app.route('/modern')
def modern():
    """Render the modern redesigned page"""
    return render_template('modern.html')

@app.route('/v2')
def index_v2():
    """Render the v2.0 page"""
    return render_template('index.html')

@app.route('/api/news')
def get_news():
    """API endpoint to get scraped news with filtering and search"""
    try:
        # Get query parameters
        source = request.args.get('source', '')
        category = request.args.get('category', '')
        search = request.args.get('search', '')
        limit = int(request.args.get('limit', 100))  # Increased from 50 to 100 for more sources
        
        conn = get_db()
        cursor = conn.cursor()
        
        # Build query with filters
        query = 'SELECT title, description, full_content, summary, url, source, category, image_url, scraped_at FROM news_articles WHERE 1=1'
        params = []
        
        if source:
            query += ' AND source = ?'
            params.append(source)
        
        if category:
            query += ' AND category = ?'
            params.append(category)
        
        if search:
            query += ' AND (title LIKE ? OR description LIKE ?)'
            search_term = f'%{search}%'
            params.extend([search_term, search_term])
        
        query += ' ORDER BY scraped_at DESC LIMIT ?'
        params.append(limit)
        
        cursor.execute(query, params)
        
        articles = []
        for row in cursor.fetchall():
            articles.append({
                'title': row[0],
                'description': row[1],
                'full_content': row[2] or row[1],
                'summary': row[3] or row[1][:200],
                'url': row[4],
                'source': row[5],
                'category': row[6],
                'image_url': row[7],
                'scraped_at': row[8]
            })
        
        conn.close()
        
        return jsonify({
            'success': True,
            'count': len(articles),
            'filters': {
                'source': source,
                'category': category,
                'search': search
            },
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
        total = cursor.fetchone()[0]
        
        cursor.execute('SELECT MAX(scraped_at) as last_update FROM news_articles')
        last_update = cursor.fetchone()[0]
        
        # Get counts by source
        cursor.execute('SELECT source, COUNT(*) as count FROM news_articles GROUP BY source')
        sources = [{'name': row[0], 'count': row[1]} for row in cursor.fetchall()]
        
        # Get counts by category
        cursor.execute('SELECT category, COUNT(*) as count FROM news_articles GROUP BY category ORDER BY count DESC')
        categories = [{'name': row[0], 'count': row[1]} for row in cursor.fetchall()]
        
        conn.close()
        
        return jsonify({
            'success': True,
            'total_articles': total,
            'last_update': last_update,
            'sources': sources,
            'categories': categories
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/categories')
def get_categories():
    """Get list of available categories"""
    try:
        conn = get_db()
        cursor = conn.cursor()
        
        cursor.execute('SELECT DISTINCT category FROM news_articles WHERE category IS NOT NULL ORDER BY category')
        categories = [row[0] for row in cursor.fetchall()]
        
        conn.close()
        
        return jsonify({
            'success': True,
            'categories': categories
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/sources')
def get_sources():
    """Get list of available news sources"""
    try:
        conn = get_db()
        cursor = conn.cursor()
        
        cursor.execute('SELECT DISTINCT source FROM news_articles WHERE source IS NOT NULL ORDER BY source')
        sources = [row[0] for row in cursor.fetchall()]
        
        conn.close()
        
        return jsonify({
            'success': True,
            'sources': sources
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/search')
def search_news():
    """Search for news articles by keyword"""
    try:
        # Get search query from URL parameters
        query = request.args.get('q', '').strip()
        
        # Return empty array if no query provided
        if not query:
            return jsonify([])
        
        conn = get_db()
        cursor = conn.cursor()
        
        # Search in title, description, and full_content
        search_pattern = f'%{query}%'
        cursor.execute('''
            SELECT id, title, description, full_content, summary, url, source, category, image_url, scraped_at
            FROM news_articles
            WHERE title LIKE ? OR description LIKE ? OR full_content LIKE ?
            ORDER BY scraped_at DESC
            LIMIT 100
        ''', (search_pattern, search_pattern, search_pattern))
        
        articles = []
        for row in cursor.fetchall():
            articles.append({
                'id': row[0],
                'title': row[1],
                'description': row[2],
                'full_content': row[3],
                'summary': row[4],
                'url': row[5],
                'source': row[6],
                'category': row[7],
                'image_url': row[8],
                'scraped_at': row[9]
            })
        
        conn.close()
        return jsonify(articles)
        
    except Exception as e:
        logger.error(f"Error in search: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/trending')
def get_trending_topics():
    """Get trending topics/keywords from recent articles"""
    try:
        conn = get_db()
        cursor = conn.cursor()
        
        # Get recent articles
        cursor.execute('''
            SELECT title, description
            FROM news_articles
            ORDER BY scraped_at DESC
            LIMIT 100
        ''')
        
        articles = cursor.fetchall()
        conn.close()
        
        # Extract keywords
        stop_words = {'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'been', 'be', 'have', 'has', 'had', 'will', 'would', 'could', 'should', 'may', 'can', 'said', 'say', 'says', 'this', 'that', 'these', 'those', 'it', 'its', 'after', 'over', 'more', 'than'}
        
        all_words = []
        for article in articles:
            text = (article[0] + ' ' + (article[1] or '')).lower()
            words = re.findall(r'\b[a-z]{4,}\b', text)  # Words with 4+ letters
            all_words.extend([w for w in words if w not in stop_words])
        
        # Count frequencies
        word_freq = Counter(all_words)
        trending = [{'word': word, 'count': count} for word, count in word_freq.most_common(20)]
        
        return jsonify({
            'success': True,
            'topics': trending
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/export/<format>')
def export_data(format):
    """Export articles to JSON or CSV"""
    try:
        conn = get_db()
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT title, description, url, source, category, scraped_at
            FROM news_articles
            ORDER BY scraped_at DESC
        ''')
        
        articles = []
        for row in cursor.fetchall():
            articles.append({
                'title': row[0],
                'description': row[1],
                'url': row[2],
                'source': row[3],
                'category': row[4],
                'scraped_at': row[5]
            })
        
        conn.close()
        
        if format == 'json':
            return jsonify({
                'success': True,
                'count': len(articles),
                'articles': articles
            })
        elif format == 'csv':
            import csv
            import io
            
            output = io.StringIO()
            writer = csv.DictWriter(output, fieldnames=['title', 'description', 'url', 'source', 'category', 'scraped_at'])
            writer.writeheader()
            writer.writerows(articles)
            
            output.seek(0)
            return send_file(
                io.BytesIO(output.getvalue().encode()),
                mimetype='text/csv',
                as_attachment=True,
                download_name='news_articles.csv'
            )
        else:
            return jsonify({
                'success': False,
                'error': 'Invalid format. Use json or csv'
            }), 400
            
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

def start_scheduler():
    """Start the background scheduler for automated scraping"""
    scheduler = BackgroundScheduler()
    
    # Schedule scraping every 30 minutes (will run immediately at startup, then every 30 min)
    scheduler.add_job(func=scrape_news, trigger="interval", minutes=30, next_run_time=datetime.now())
    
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
