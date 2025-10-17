# 🚀 Deployment Guide

This guide covers multiple deployment options for your web scraper project.

## Prerequisites

- Git repository with all code committed
- GitHub account
- Project tested locally

---

## Option 1: Deploy to Render (Recommended - Free)

Render offers free hosting with automatic deployments from GitHub.

### Steps:

1. **Create Render Account**
   - Go to https://render.com
   - Sign up with GitHub

2. **Create New Web Service**
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Select the `web-scraper-project` repository

3. **Configure Service**
   - **Name**: `web-scraper-app` (or your choice)
   - **Environment**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `gunicorn app:app`
   - **Plan**: Free

4. **Deploy**
   - Click "Create Web Service"
   - Wait for deployment (2-3 minutes)
   - Access your app at: `https://your-app-name.onrender.com`

### Notes:
- Free tier may spin down after inactivity
- Database persists during app runtime
- Add disk for persistent storage (optional, paid)

---

## Option 2: Deploy to Railway (Easy - Free Tier)

Railway provides simple deployment with good free tier.

### Steps:

1. **Create Railway Account**
   - Go to https://railway.app
   - Sign up with GitHub

2. **New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository

3. **Configure**
   - Railway auto-detects Python
   - Add environment variables (if needed)
   - Deploy automatically

4. **Access**
   - Get URL from Railway dashboard
   - App is live!

### Notes:
- $5 free credit monthly
- Persistent storage included
- Automatic SSL

---

## Option 3: Deploy to Heroku (Classic)

### Steps:

1. **Install Heroku CLI**
   ```bash
   # Download from https://devcenter.heroku.com/articles/heroku-cli
   ```

2. **Login to Heroku**
   ```bash
   heroku login
   ```

3. **Create App**
   ```bash
   cd web-scraper-project
   heroku create your-app-name
   ```

4. **Add Procfile** (already included)
   ```
   web: gunicorn app:app
   ```

5. **Deploy**
   ```bash
   git push heroku main
   ```

6. **Open App**
   ```bash
   heroku open
   ```

### Notes:
- Free tier discontinued (paid plans only)
- Best for production apps
- Excellent documentation

---

## Option 4: Deploy to PythonAnywhere (Python-Specific)

### Steps:

1. **Create Account**
   - Go to https://www.pythonanywhere.com
   - Sign up (free tier available)

2. **Upload Code**
   - Use Git or upload files
   - Go to "Web" tab

3. **Configure Web App**
   - Create new web app
   - Choose Flask
   - Point to your `app.py`

4. **Install Dependencies**
   - Open Bash console
   ```bash
   pip install --user -r requirements.txt
   ```

5. **Configure WSGI**
   - Edit WSGI configuration
   - Point to your Flask app

6. **Reload**
   - Reload web app
   - Access at: `yourusername.pythonanywhere.com`

---

## Option 5: Docker Deployment (Any VPS)

Deploy to DigitalOcean, AWS, GCP, Azure, etc.

### Steps:

1. **Get a VPS**
   - DigitalOcean Droplet ($5/month)
   - AWS EC2 (free tier)
   - Google Cloud Compute

2. **Install Docker**
   ```bash
   curl -fsSL https://get.docker.com -o get-docker.sh
   sudo sh get-docker.sh
   ```

3. **Clone Repository**
   ```bash
   git clone https://github.com/yourusername/web-scraper-project.git
   cd web-scraper-project
   ```

4. **Run with Docker Compose**
   ```bash
   docker-compose up -d
   ```

5. **Setup Nginx (Optional)**
   ```bash
   sudo apt install nginx
   # Configure reverse proxy
   ```

6. **Setup SSL (Optional)**
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d yourdomain.com
   ```

---

## Option 6: GitHub Pages + Backend Separately

Deploy frontend on GitHub Pages, backend elsewhere.

### Steps:

1. **Modify for Separation**
   - Create separate frontend repo
   - Update API URLs in `script.js`

2. **Deploy Backend**
   - Use any option above

3. **Deploy Frontend**
   - Push to GitHub
   - Enable GitHub Pages
   - Set API URL to backend

---

## Environment Variables

Some platforms require environment variables:

```bash
PORT=5000                    # Port number
FLASK_ENV=production         # Production mode
DATABASE_URL=sqlite:///db    # Database path
```

---

## Post-Deployment Checklist

- [ ] App accessible via URL
- [ ] Web scraping works (click "Refresh Now")
- [ ] Database stores articles
- [ ] Auto-refresh works (check after 30 min)
- [ ] API endpoints respond correctly
- [ ] UI displays properly on mobile
- [ ] No console errors

---

## Monitoring & Maintenance

### Check Logs
```bash
# Heroku
heroku logs --tail

# Docker
docker-compose logs -f

# Render/Railway
Check dashboard
```

### Update Application
```bash
# Make changes locally
git add .
git commit -m "Update: description"
git push origin main

# Auto-deploys on most platforms
```

---

## Troubleshooting

### Issue: App crashes on startup
- Check logs for errors
- Verify all dependencies installed
- Check Python version compatibility

### Issue: Database not persisting
- Add volume mount (Docker)
- Use persistent disk (Render)
- Consider PostgreSQL for production

### Issue: Scraping fails
- Check website accessibility
- Verify headers/user-agent
- Check robots.txt compliance

### Issue: Timeout errors
- Increase gunicorn timeout
- Optimize scraping code
- Add retry logic

---

## Security Best Practices

1. **Environment Variables**: Use for sensitive data
2. **Rate Limiting**: Don't overload target websites
3. **HTTPS**: Always use SSL in production
4. **Input Validation**: Sanitize any user inputs
5. **Update Dependencies**: Keep packages up to date

---

## Cost Comparison

| Platform | Free Tier | Paid | Best For |
|----------|-----------|------|----------|
| Render | ✅ Yes | $7/mo | Easy deployment |
| Railway | ✅ $5 credit | $5/mo | Auto-scaling |
| PythonAnywhere | ✅ Limited | $5/mo | Python apps |
| DigitalOcean | ❌ No | $5/mo | Full control |
| AWS EC2 | ✅ 1 year | Varies | Enterprise |
| Heroku | ❌ No | $7/mo | Mature apps |

---

## Recommended: Render

For this hackathon project, **Render** is recommended because:
- ✅ Free tier
- ✅ Easy setup
- ✅ Auto-deploy from Git
- ✅ Good performance
- ✅ SSL included

---

## Getting Help

- **Render Docs**: https://render.com/docs
- **Railway Docs**: https://docs.railway.app
- **Flask Docs**: https://flask.palletsprojects.com
- **Docker Docs**: https://docs.docker.com

---

**Good luck with your deployment! 🚀**
