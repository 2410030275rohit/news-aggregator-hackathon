# 📰 Dynamic Web Scraper - Live News Website

> **🔥 NEW v3.0 ULTIMATE!** Dark mode, bookmarks, sentiment analysis, and 10+ advanced features!
> 
> **[📖 See v3.0 Ultimate README](README_V3_ULTIMATE.md)** | **[✨ View All Features](ULTIMATE_FEATURES_V3.md)**

A fully functional web scraping application that fetches live news data and displays it on a modern, responsive website. Built with Python Flask, BeautifulSoup, and automated with APScheduler.

## 🚀 Version Navigation

- **[v3.0 ULTIMATE](README_V3_ULTIMATE.md)** - 🔥 **LATEST!** All features enabled
- **[v2.0 Enhanced](FEATURES.md)** - Multi-source + Analytics
- **v1.0 Basic** - This README (original version)

## 🎯 Features

### v3.0 ULTIMATE Edition ⭐
- 🌙 **Dark Mode** - Beautiful theme switcher
- ⭐ **Bookmarks** - Save favorite articles
- 😊 **Sentiment Analysis** - Auto-detect article mood
- 📤 **Social Sharing** - Twitter, Facebook, LinkedIn
- 📚 **Reading List** - Read later functionality
- 🔥 **Trending Topics** - Keyword tag cloud
- 📖 **Reading Time** - Estimated reading duration
- 🔔 **Toast Notifications** - Instant feedback

### v2.0 Enhanced
- ✅ **Multi-Source Scraping** - BBC, CNN, Reuters
- ✅ **Smart Categories** - Auto-categorization (8 types)
- ✅ **Advanced Search** - Real-time filtering
- ✅ **Analytics Dashboard** - Visual charts
- ✅ **Export Data** - JSON/CSV downloads

### v1.0 Core Features
- ✅ **Live Web Scraping**: Scrapes real-time news from BBC News
- ✅ **Database Storage**: Stores scraped data in SQLite database
- ✅ **Automated Updates**: Cron job scheduler updates every 30 minutes
- ✅ **REST API**: JSON endpoints for data access
- ✅ **Modern UI**: Responsive, gradient-based design
- ✅ **Manual Refresh**: Trigger scraping on-demand
- ✅ **Docker Support**: Easy deployment with Docker
- ✅ **Statistics Dashboard**: Track articles and last update time

## 🛠️ Technology Stack

- **Backend**: Python 3.13, Flask 3.0
- **Web Scraping**: BeautifulSoup4, Requests
- **Database**: SQLite3 with optimized indexes
- **Scheduler**: APScheduler (Cron Job)
- **Frontend**: HTML5, CSS3 (Variables), Vanilla JavaScript ES6+
- **Deployment**: Docker, Gunicorn
- **Features**: LocalStorage API, Sentiment Analysis, Trending Keywords

## 📁 Project Structure

```
web-scraper-project/
├── app.py                       # Main Flask application (540 lines)
├── requirements.txt             # Python dependencies
├── Dockerfile                   # Docker configuration
├── docker-compose.yml          # Docker Compose setup
├── .gitignore                  # Git ignore rules
├── README.md                   # This file
├── README_V3_ULTIMATE.md       # 🔥 v3.0 Complete guide
├── ULTIMATE_FEATURES_V3.md     # All features documentation
├── templates/
│   ├── ultimate.html           # 🔥 v3.0 Interface
│   └── index.html              # v2.0 Interface
├── static/
│   ├── css/
│   │   ├── ultimate-styles.css # 🔥 v3.0 Styles (700+ lines)
│   │   ├── enhanced-styles.css # v2.0 Styles
│   │   └── style.css           # v1.0 Styles
│   └── js/
│       ├── ultimate-script.js  # 🔥 v3.0 JavaScript (680+ lines)
│       ├── enhanced-script.js  # v2.0 JavaScript
│       └── script.js           # v1.0 JavaScript
└── scraped_data.db             # SQLite database (auto-generated)
```

**Total:** 3,500+ lines of code | 10+ advanced features

## 🚀 Quick Start

### Option 1: Run Locally

1. **Clone the repository** (or navigate to project directory)
   ```bash
   cd web-scraper-project
   ```

2. **Create a virtual environment**
   ```bash
   python -m venv venv
   ```

3. **Activate virtual environment**
   - Windows:
     ```bash
     venv\Scripts\activate
     ```
   - Linux/Mac:
     ```bash
     source venv/bin/activate
     ```

4. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

5. **Run the application**
   ```bash
   python app.py
   ```

6. **Open in browser**
   ```
   http://localhost:5000
   ```

### Option 2: Run with Docker

1. **Build and run**
   ```bash
   docker-compose up --build
   ```

2. **Access the application**
   ```
   http://localhost:5000
   ```

## 📡 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Main web interface |
| `/api/news` | GET | Get all scraped articles (JSON) |
| `/api/scrape-now` | GET | Trigger manual scraping |
| `/api/stats` | GET | Get statistics |

### Example API Response

```json
{
  "success": true,
  "count": 15,
  "articles": [
    {
      "title": "Breaking News Title",
      "description": "Article description...",
      "url": "https://example.com/article",
      "source": "BBC News",
      "scraped_at": "2025-10-17 10:30:00"
    }
  ]
}
```

## 🔄 Automated Scraping

The application uses **APScheduler** to automatically scrape news every **30 minutes**. You can modify the interval in `app.py`:

```python
# Change interval here (in minutes)
scheduler.add_job(func=scrape_news, trigger="interval", minutes=30)
```

## 🎨 Customization

### Change News Source

Edit the `scrape_news()` function in `app.py`:

```python
url = 'https://your-news-site.com'
# Update CSS selectors based on the website structure
```

### Modify Update Frequency

Change the scheduler interval in `app.py`:

```python
scheduler.add_job(func=scrape_news, trigger="interval", minutes=YOUR_INTERVAL)
```

### Customize UI

Edit files in the `static/` directory:
- `static/css/style.css` - Styles
- `static/js/script.js` - Frontend logic
- `templates/index.html` - HTML structure

## 🌐 Deployment Options

### Deploy to Heroku

1. Create `Procfile`:
   ```
   web: gunicorn app:app
   ```

2. Deploy:
   ```bash
   heroku create your-app-name
   git push heroku main
   ```

### Deploy to Railway/Render

1. Connect your GitHub repository
2. Set build command: `pip install -r requirements.txt`
3. Set start command: `gunicorn app:app`

### Deploy to VPS (DigitalOcean, AWS, etc.)

1. Use Docker Compose
2. Setup Nginx as reverse proxy
3. Configure SSL with Let's Encrypt

## 📊 Features Breakdown

### ✅ Web Scraping
- Uses BeautifulSoup4 for HTML parsing
- Handles multiple website structures
- Fallback RSS feed support
- Error handling and logging

### ✅ Database
- SQLite for lightweight storage
- Automatic schema creation
- Data cleanup (keeps last 100 articles)
- Fast querying with indexes

### ✅ Automation
- APScheduler for background tasks
- Configurable intervals
- Runs on startup
- Error recovery

### ✅ Frontend
- Responsive grid layout
- Modern gradient design
- Loading states
- Error handling
- Auto-refresh every 5 minutes

## 🐛 Troubleshooting

### Issue: No articles appearing
- Check if the target website is accessible
- Verify CSS selectors match the website structure
- Click "Refresh Now" to trigger manual scraping

### Issue: Database errors
- Delete `scraped_data.db` and restart the app
- Check file permissions

### Issue: Scraping fails
- Some websites block scrapers - use headers/proxies
- Check robots.txt of target website
- Ensure respectful scraping practices

## 📝 Git Workflow

```bash
# Initialize repository
git init

# Add files
git add .

# Commit with meaningful message
git commit -m "Initial commit: Web scraper with Flask and BeautifulSoup"

# Create repository on GitHub and push
git remote add origin https://github.com/yourusername/web-scraper-project.git
git branch -M main
git push -u origin main
```

## 🎓 Learning Resources

- [Flask Documentation](https://flask.palletsprojects.com/)
- [BeautifulSoup Documentation](https://www.crummy.com/software/BeautifulSoup/bs4/doc/)
- [APScheduler Documentation](https://apscheduler.readthedocs.io/)

## ⚖️ Legal & Ethics

- **Respect robots.txt**: Check website's scraping policy
- **Rate limiting**: Don't overload servers
- **Copyright**: Don't republish content without permission
- **Terms of Service**: Read and comply with website ToS

## 📄 License

This project is for educational purposes. Make sure to comply with the terms of service of any website you scrape.

## 👨‍💻 Author

Created for Review 2 Hackathon - Dynamic Website Hosting with Web Scraping

## 🚀 Next Steps

- [ ] Add more news sources
- [ ] Implement user authentication
- [ ] Add search functionality
- [ ] Create category filters
- [ ] Add sentiment analysis
- [ ] Implement caching with Redis
- [ ] Add email notifications

---

**Happy Scraping! 🎉**
