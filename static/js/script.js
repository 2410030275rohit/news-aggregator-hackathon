// API Base URL
const API_BASE = '';

// Fetch and display news articles
async function loadNews() {
    const loading = document.getElementById('loading');
    const newsGrid = document.getElementById('newsGrid');
    const errorMessage = document.getElementById('errorMessage');

    // Show loading
    loading.classList.add('active');
    errorMessage.style.display = 'none';
    newsGrid.innerHTML = '';

    try {
        const response = await fetch(`${API_BASE}/api/news`);
        const data = await response.json();

        if (data.success && data.articles.length > 0) {
            displayArticles(data.articles);
        } else {
            showEmptyState();
        }
    } catch (error) {
        console.error('Error loading news:', error);
        errorMessage.style.display = 'block';
    } finally {
        loading.classList.remove('active');
    }
}

// Display articles in the grid
function displayArticles(articles) {
    const newsGrid = document.getElementById('newsGrid');
    newsGrid.innerHTML = '';

    articles.forEach((article, index) => {
        const card = createNewsCard(article, index);
        newsGrid.appendChild(card);
    });
}

// Create a news card element
function createNewsCard(article, index) {
    const card = document.createElement('div');
    card.className = 'news-card';
    card.style.animationDelay = `${index * 0.05}s`;

    const timeAgo = formatTimeAgo(article.scraped_at);

    card.innerHTML = `
        <div class="news-header">
            <span class="news-source">${escapeHtml(article.source)}</span>
            <span class="news-time">${timeAgo}</span>
        </div>
        <h2 class="news-title">${escapeHtml(article.title)}</h2>
        <p class="news-description">${escapeHtml(article.description)}</p>
        ${article.url ? `<a href="${escapeHtml(article.url)}" target="_blank" rel="noopener noreferrer" class="news-link">Read Full Article</a>` : ''}
    `;

    return card;
}

// Show empty state
function showEmptyState() {
    const newsGrid = document.getElementById('newsGrid');
    newsGrid.innerHTML = `
        <div class="empty-state">
            <h2>📭 No Articles Yet</h2>
            <p>Click "Refresh Now" to scrape the latest news articles.</p>
        </div>
    `;
}

// Format timestamp to relative time
function formatTimeAgo(timestamp) {
    if (!timestamp) return 'Just now';

    const now = new Date();
    const past = new Date(timestamp);
    const diffMs = now - past;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return past.toLocaleDateString();
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// Load statistics
async function loadStats() {
    try {
        const response = await fetch(`${API_BASE}/api/stats`);
        const data = await response.json();

        if (data.success) {
            document.getElementById('totalArticles').textContent = data.total_articles;
            document.getElementById('lastUpdate').textContent = 
                data.last_update ? formatTimeAgo(data.last_update) : 'Never';
        }
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Manual scrape trigger
async function manualScrape() {
    const btn = document.getElementById('refreshBtn');
    btn.disabled = true;
    btn.textContent = '🔄 Scraping...';

    try {
        const response = await fetch(`${API_BASE}/api/scrape-now`);
        const data = await response.json();

        if (data.success) {
            // Wait a moment for database to update
            setTimeout(() => {
                loadNews();
                loadStats();
            }, 1000);
        } else {
            alert('Failed to scrape: ' + data.error);
        }
    } catch (error) {
        console.error('Error triggering scrape:', error);
        alert('Failed to trigger scraping. Please try again.');
    } finally {
        setTimeout(() => {
            btn.disabled = false;
            btn.textContent = '🔄 Refresh Now';
        }, 2000);
    }
}

// Auto-refresh every 5 minutes
function startAutoRefresh() {
    setInterval(() => {
        loadNews();
        loadStats();
    }, 300000); // 5 minutes
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    loadNews();
    loadStats();
    startAutoRefresh();
});
