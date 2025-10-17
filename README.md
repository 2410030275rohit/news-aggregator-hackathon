# 📰 Dynamic Web Scraper - Live News Website

A fully functional web scraping application that fetches live news data and displays it on a modern, responsive website. Built with Python Flask, BeautifulSoup, and automated with APScheduler.

## 🎯 Features

- ✅ **Live Web Scraping**: Scrapes real-time news from BBC News
- ✅ **Database Storage**: Stores scraped data in SQLite database
- ✅ **Automated Updates**: Cron job scheduler updates every 30 minutes
- ✅ **REST API**: JSON endpoints for data access
- ✅ **Modern UI**: Responsive, gradient-based design
- ✅ **Manual Refresh**: Trigger scraping on-demand
- ✅ **Docker Support**: Easy deployment with Docker
- ✅ **Statistics Dashboard**: Track articles and last update time

## 🛠️ Technology Stack

- **Backend**: Python 3.11, Flask
- **Web Scraping**: BeautifulSoup4, Requests
- **Database**: SQLite3
- **Scheduler**: APScheduler (Cron Job)
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Deployment**: Docker, Gunicorn

## 📁 Project Structure

```
web-scraper-project/
├── app.py                 # Main Flask application
├── requirements.txt       # Python dependencies
├── Dockerfile            # Docker configuration
├── docker-compose.yml    # Docker Compose setup
├── .gitignore           # Git ignore rules
├── README.md            # This file
├── templates/
│   └── index.html       # Main HTML template
├── static/
│   ├── css/
│   │   └── style.css    # Styling
│   └── js/
│       └── script.js    # Frontend JavaScript
└── scraped_data.db      # SQLite database (auto-generated)
```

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
