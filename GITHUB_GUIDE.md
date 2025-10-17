# 🚀 GitHub Repository Setup Guide

## Step 1: Create GitHub Repository

1. **Go to GitHub**
   - Visit https://github.com
   - Log in to your account

2. **Create New Repository**
   - Click the "+" icon (top right)
   - Select "New repository"

3. **Configure Repository**
   - **Repository name**: `web-scraper-hackathon` (or your choice)
   - **Description**: `Dynamic web scraper with Flask, BeautifulSoup, and automated updates`
   - **Visibility**: Public (for hackathon submission)
   - **DO NOT** initialize with README (we already have one)
   - Click "Create repository"

## Step 2: Connect Local Repository to GitHub

### Open PowerShell/Terminal and run:

```powershell
# Navigate to project directory
cd "c:\Users\pinet\OneDrive\Documents\REVIEW 2 HACKERTHON\web-scraper-project"

# Verify git is initialized
git status

# Add all files (if not already done)
git add .

# Commit (if not already done)
git commit -m "feat: Complete web scraper with Flask, BeautifulSoup, SQLite, and APScheduler"

# Add remote repository (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/web-scraper-hackathon.git

# Verify remote
git remote -v

# Push to GitHub
git branch -M main
git push -u origin main
```

### Example (replace with your username):
```powershell
git remote add origin https://github.com/johndoe/web-scraper-hackathon.git
git push -u origin main
```

## Step 3: Verify Upload

1. **Refresh GitHub Repository Page**
   - You should see all files uploaded
   - Check that README.md displays properly

2. **Verify Files Present**
   - [ ] app.py
   - [ ] requirements.txt
   - [ ] Dockerfile
   - [ ] docker-compose.yml
   - [ ] README.md
   - [ ] QUICKSTART.md
   - [ ] DEPLOYMENT.md
   - [ ] SUBMISSION.md
   - [ ] templates/index.html
   - [ ] static/css/style.css
   - [ ] static/js/script.js
   - [ ] .gitignore

## Step 4: Make Repository Professional

### Add Topics/Tags
1. Click "⚙️ Settings" (if available) or edit repository
2. Add topics:
   - `web-scraping`
   - `flask`
   - `python`
   - `beautifulsoup`
   - `hackathon`
   - `news-scraper`
   - `rest-api`
   - `sqlite`

### Create Project Description
Edit the repository description to:
```
🚀 Dynamic news scraper with automated updates | Flask + BeautifulSoup + SQLite + APScheduler | REST API + Modern UI | Dockerized
```

### Enable GitHub Pages (Optional)
1. Settings → Pages
2. Source: Deploy from branch
3. Branch: main / docs (if you create a docs folder)
4. Save

## Step 5: Add Additional Documentation

### Create Issues (Optional but Professional)
Example issues to track:
1. "Add multiple news sources"
2. "Implement search functionality"
3. "Add user authentication"

This shows you're thinking about future improvements!

## Step 6: Make Additional Commits

Show active development with meaningful commits:

```powershell
# Make a small improvement
# For example, update README

git add README.md
git commit -m "docs: Update README with better installation instructions"
git push

# Add another feature
git add .
git commit -m "feat: Add error logging to scraper"
git push
```

## Step 7: Create a Good README Cover

### Add Badges (Optional)
Add these to the top of README.md:

```markdown
# 📰 Live News Scraper

![Python](https://img.shields.io/badge/Python-3.11+-blue.svg)
![Flask](https://img.shields.io/badge/Flask-3.0-green.svg)
![License](https://img.shields.io/badge/License-MIT-yellow.svg)
![Status](https://img.shields.io/badge/Status-Active-success.svg)

<!-- rest of README -->
```

## Step 8: Submit for Hackathon

### Provide Repository Link
Your submission should include:
```
https://github.com/YOUR_USERNAME/web-scraper-hackathon
```

### What Evaluators Will See
1. **Clean Repository** - Well organized files
2. **Professional README** - Comprehensive documentation
3. **Commit History** - Shows development process
4. **Working Code** - Can be cloned and run
5. **Deployment Ready** - Docker and deployment docs

## Step 9: Optional - Deploy and Add Live Link

### Deploy to Render (Free)
1. Go to render.com
2. New → Web Service
3. Connect GitHub repo
4. Deploy

### Update README with Live Link
```markdown
## 🌐 Live Demo

**Live Application:** https://your-app.onrender.com

**GitHub Repository:** https://github.com/YOUR_USERNAME/web-scraper-hackathon
```

## Step 10: Final Checklist

Before submission, verify:

- [ ] Repository is public
- [ ] All files are committed
- [ ] README displays correctly
- [ ] Code is well-commented
- [ ] .gitignore excludes database and venv
- [ ] requirements.txt is up to date
- [ ] Commit messages are meaningful
- [ ] Documentation is complete

## Common Git Commands Reference

```powershell
# Check status
git status

# View commit history
git log --oneline

# View specific file history
git log --follow -- filename

# Add specific files
git add filename

# Add all changes
git add .

# Commit with message
git commit -m "your message"

# Push to GitHub
git push

# Pull latest changes
git pull

# View remote repositories
git remote -v

# Create new branch
git checkout -b feature-name

# Switch branches
git checkout main
```

## Troubleshooting

### Issue: "fatal: remote origin already exists"
```powershell
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/repo-name.git
```

### Issue: Authentication Failed
Use GitHub Personal Access Token:
1. GitHub → Settings → Developer Settings → Personal Access Tokens
2. Generate new token
3. Use token as password when pushing

### Issue: Large Files
If database file too large:
```powershell
git rm --cached scraped_data.db
echo "*.db" >> .gitignore
git add .gitignore
git commit -m "fix: Remove database from version control"
git push
```

## Best Practices

### Commit Message Format
```
feat: Add new feature
fix: Fix bug
docs: Update documentation
style: Code formatting
refactor: Code restructuring
test: Add tests
chore: Maintenance tasks
```

### Example Good Commits
```powershell
git commit -m "feat: Implement automated scraping with APScheduler"
git commit -m "fix: Handle connection timeout in web scraper"
git commit -m "docs: Add deployment guide for multiple platforms"
git commit -m "style: Format code according to PEP 8"
git commit -m "refactor: Extract database logic into separate module"
```

## Final Notes

1. **Keep commits atomic** - One logical change per commit
2. **Write clear messages** - Explain what and why
3. **Commit often** - Show development process
4. **Don't commit secrets** - Use .gitignore
5. **Keep README updated** - First thing people see

---

## Need Help?

- **Git Documentation**: https://git-scm.com/doc
- **GitHub Guides**: https://guides.github.com
- **Git Tutorial**: https://www.atlassian.com/git/tutorials

---

**Your repository is now ready for submission! 🎉**

Share this link with evaluators:
`https://github.com/YOUR_USERNAME/web-scraper-hackathon`
