// ============================================
// ULTIMATE NEWS SCRAPER - v3.0
// All Features Enabled
// ============================================

// API Base URL
const API_BASE = '';

// Global state
let allArticles = [];
let bookmarks = JSON.parse(localStorage.getItem('bookmarks') || '[]');
let readingList = JSON.parse(localStorage.getItem('readingList') || '[]');
let readHistory = JSON.parse(localStorage.getItem('readHistory') || '[]');
let currentFilters = {
    source: '',
    category: '',
    search: '',
    sentiment: '',
    bookmarked: false,
    readLater: false
};

// User preferences
let userPrefs = JSON.parse(localStorage.getItem('userPrefs') || JSON.stringify({
    theme: 'light',
    autoRefresh: true,
    refreshInterval: 300000,
    defaultCategory: '',
    emailNotifications: false
}));

// Debounce timer
let searchTimeout;

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeTheme();
    initializeApp();
    updateBookmarkCount();
    updateReadingListCount();
});

// Initialize theme
function initializeTheme() {
    if (userPrefs.theme === 'dark') {
        document.body.classList.add('dark-mode');
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) themeToggle.checked = true;
    }
}

// Initialize app
function initializeApp() {
    loadNews();
    loadStats();
    loadFilters();
    loadTrendingTopics();
    if (userPrefs.autoRefresh) {
        startAutoRefresh();
    }
}

// ============================================
// FEATURE 1: DARK MODE
// ============================================

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    userPrefs.theme = document.body.classList.contains('dark-mode') ? 'dark' : 'light';
    localStorage.setItem('userPrefs', JSON.stringify(userPrefs));
    
    // Show toast
    showToast(`${userPrefs.theme === 'dark' ? '🌙 Dark' : '☀️ Light'} mode enabled`);
}

// ============================================
// FEATURE 2: BOOKMARKING SYSTEM
// ============================================

function toggleBookmark(articleId, article) {
    const index = bookmarks.findIndex(b => b.id === articleId);
    
    if (index > -1) {
        bookmarks.splice(index, 1);
        showToast('📌 Bookmark removed');
    } else {
        bookmarks.push({ id: articleId, article: article, timestamp: Date.now() });
        showToast('⭐ Article bookmarked!');
    }
    
    localStorage.setItem('bookmarks', JSON.stringify(bookmarks));
    updateBookmarkCount();
    
    // Refresh if showing bookmarks
    if (currentFilters.bookmarked) {
        displayBookmarkedArticles();
    }
}

function isBookmarked(articleId) {
    return bookmarks.some(b => b.id === articleId);
}

function updateBookmarkCount() {
    const count = document.getElementById('bookmarkCount');
    if (count) count.textContent = bookmarks.length;
}

function displayBookmarkedArticles() {
    currentFilters.bookmarked = true;
    const newsGrid = document.getElementById('newsGrid');
    newsGrid.innerHTML = '';
    
    if (bookmarks.length === 0) {
        newsGrid.innerHTML = `
            <div class="empty-state">
                <h2>📌 No Bookmarks Yet</h2>
                <p>Bookmark articles by clicking the star icon.</p>
            </div>
        `;
        return;
    }
    
    bookmarks.reverse().forEach((bookmark, index) => {
        const card = createNewsCard(bookmark.article, index, bookmark.id);
        newsGrid.appendChild(card);
    });
    
    updateResultsCount(bookmarks.length);
}

// ============================================
// FEATURE 3: READING LIST
// ============================================

function addToReadingList(articleId, article) {
    if (!readingList.some(r => r.id === articleId)) {
        readingList.push({ id: articleId, article: article, timestamp: Date.now() });
        localStorage.setItem('readingList', JSON.stringify(readingList));
        updateReadingListCount();
        showToast('📚 Added to Reading List');
    }
}

function removeFromReadingList(articleId) {
    readingList = readingList.filter(r => r.id !== articleId);
    localStorage.setItem('readingList', JSON.stringify(readingList));
    updateReadingListCount();
    showToast('📚 Removed from Reading List');
}

function updateReadingListCount() {
    const count = document.getElementById('readingListCount');
    if (count) count.textContent = readingList.length;
}

function displayReadingList() {
    currentFilters.readLater = true;
    const newsGrid = document.getElementById('newsGrid');
    newsGrid.innerHTML = '';
    
    if (readingList.length === 0) {
        newsGrid.innerHTML = `
            <div class="empty-state">
                <h2>📚 Reading List Empty</h2>
                <p>Save articles to read later.</p>
            </div>
        `;
        return;
    }
    
    readingList.reverse().forEach((item, index) => {
        const card = createNewsCard(item.article, index, item.id);
        newsGrid.appendChild(card);
    });
    
    updateResultsCount(readingList.length);
}

// ============================================
// FEATURE 4: SENTIMENT ANALYSIS
// ============================================

function analyzeSentiment(title, description) {
    const text = (title + ' ' + description).toLowerCase();
    
    const positive = ['good', 'great', 'excellent', 'amazing', 'wonderful', 'fantastic', 'success', 'win', 'victory', 'breakthrough', 'innovation', 'growth', 'improve', 'achieve'];
    const negative = ['bad', 'terrible', 'awful', 'crisis', 'disaster', 'fail', 'death', 'attack', 'threat', 'concern', 'crash', 'decline', 'drop', 'loss'];
    
    let positiveScore = 0;
    let negativeScore = 0;
    
    positive.forEach(word => {
        if (text.includes(word)) positiveScore++;
    });
    
    negative.forEach(word => {
        if (text.includes(word)) negativeScore++;
    });
    
    if (positiveScore > negativeScore) return 'positive';
    if (negativeScore > positiveScore) return 'negative';
    return 'neutral';
}

function getSentimentEmoji(sentiment) {
    const emojis = {
        'positive': '😊',
        'neutral': '😐',
        'negative': '😢'
    };
    return emojis[sentiment] || '😐';
}

function getSentimentColor(sentiment) {
    const colors = {
        'positive': '#10b981',
        'neutral': '#6b7280',
        'negative': '#ef4444'
    };
    return colors[sentiment] || '#6b7280';
}

// ============================================
// FEATURE 5: SOCIAL SHARING
// ============================================

function shareOnTwitter(title, url) {
    const shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`;
    window.open(shareUrl, '_blank', 'width=600,height=400');
    showToast('🐦 Opening Twitter...');
}

function shareOnFacebook(url) {
    const shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
    window.open(shareUrl, '_blank', 'width=600,height=400');
    showToast('📘 Opening Facebook...');
}

function shareOnLinkedIn(title, url) {
    const shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
    window.open(shareUrl, '_blank', 'width=600,height=400');
    showToast('💼 Opening LinkedIn...');
}

function copyLink(url) {
    navigator.clipboard.writeText(url).then(() => {
        showToast('🔗 Link copied to clipboard!');
    }).catch(() => {
        showToast('❌ Failed to copy link');
    });
}

// ============================================
// FEATURE 6: TRENDING TOPICS
// ============================================

async function loadTrendingTopics() {
    try {
        const response = await fetch(`${API_BASE}/api/trending`);
        const data = await response.json();
        
        if (data.success && data.topics) {
            displayTrendingTopics(data.topics);
        }
    } catch (error) {
        console.error('Error loading trending topics:', error);
    }
}

function displayTrendingTopics(topics) {
    const container = document.getElementById('trendingTopics');
    if (!container) return;
    
    container.innerHTML = topics.slice(0, 10).map(topic => `
        <span class="trending-tag" onclick="searchTopic('${escapeHtml(topic.word)}')" style="font-size: ${0.8 + (topic.count / 10)}rem">
            ${escapeHtml(topic.word)} <span class="tag-count">${topic.count}</span>
        </span>
    `).join('');
}

function searchTopic(word) {
    document.getElementById('searchInput').value = word;
    currentFilters.search = word;
    loadNews();
    showToast(`🔍 Searching for "${word}"`);
}

// ============================================
// CORE FUNCTIONALITY (Enhanced)
// ============================================

async function loadNews() {
    const loading = document.getElementById('loading');
    const newsGrid = document.getElementById('newsGrid');
    const errorMessage = document.getElementById('errorMessage');

    loading.classList.add('active');
    errorMessage.style.display = 'none';

    try {
        const params = new URLSearchParams();
        if (currentFilters.source) params.append('source', currentFilters.source);
        if (currentFilters.category) params.append('category', currentFilters.category);
        if (currentFilters.search) params.append('search', currentFilters.search);

        const response = await fetch(`${API_BASE}/api/news?${params}`);
        const data = await response.json();

        if (data.success && data.articles.length > 0) {
            allArticles = data.articles;
            
            // Add sentiment analysis
            allArticles = allArticles.map(article => ({
                ...article,
                sentiment: analyzeSentiment(article.title, article.description),
                readingTime: calculateReadingTime(article.description)
            }));
            
            displayArticles(allArticles);
            updateResultsCount(allArticles.length);
        } else {
            showEmptyState();
            updateResultsCount(0);
        }
    } catch (error) {
        console.error('Error loading news:', error);
        errorMessage.style.display = 'block';
        updateResultsCount(0);
    } finally {
        loading.classList.remove('active');
    }
}

function calculateReadingTime(text) {
    const wordsPerMinute = 200;
    const words = text.split(' ').length;
    const minutes = Math.ceil(words / wordsPerMinute);
    return minutes;
}

function displayArticles(articles) {
    const newsGrid = document.getElementById('newsGrid');
    newsGrid.innerHTML = '';

    articles.forEach((article, index) => {
        const articleId = `article-${index}-${Date.now()}`;
        const card = createNewsCard(article, index, articleId);
        newsGrid.appendChild(card);
    });
}

function createNewsCard(article, index, articleId) {
    const card = document.createElement('div');
    card.className = 'news-card';
    card.style.animationDelay = `${index * 0.05}s`;

    const timeAgo = formatTimeAgo(article.scraped_at);
    const imageHtml = article.image_url 
        ? `<img src="${escapeHtml(article.image_url)}" alt="Article image" class="news-image" onerror="this.style.display='none'">`
        : `<div class="news-image-placeholder">📰</div>`;
    
    const sentiment = article.sentiment || 'neutral';
    const sentimentEmoji = getSentimentEmoji(sentiment);
    const sentimentColor = getSentimentColor(sentiment);
    
    const isBookmarkedArticle = isBookmarked(articleId);
    const bookmarkIcon = isBookmarkedArticle ? '⭐' : '☆';
    
    // Prepare summary and full content
    const summary = article.summary || article.description;
    const fullContent = article.full_content || article.description;
    const hasFullContent = fullContent && fullContent.length > summary.length;

    card.innerHTML = `
        ${imageHtml}
        <div class="news-header">
            <span class="news-source">${escapeHtml(article.source)}</span>
            ${article.category ? `<span class="news-category">${escapeHtml(article.category)}</span>` : ''}
            <span class="news-sentiment" style="background: ${sentimentColor}" title="${sentiment}">
                ${sentimentEmoji}
            </span>
            <span class="news-time">${timeAgo}</span>
        </div>
        <h2 class="news-title">${escapeHtml(article.title)}</h2>
        
        <!-- Summary Section (always visible) -->
        <div class="news-summary" id="summary-${index}">
            <p class="news-description"><strong>📝 Summary:</strong> ${escapeHtml(summary)}</p>
        </div>
        
        <!-- Full Content Section (collapsible) -->
        ${hasFullContent ? `
        <div class="news-full-content" id="content-${index}" style="display: none;">
            <p class="news-description">${escapeHtml(fullContent)}</p>
        </div>
        <button class="btn-read-more" onclick="toggleContent(${index})">
            <span id="toggle-text-${index}">📖 Read Full Story</span>
        </button>
        ` : ''}
        
        <div class="news-meta">
            <span class="reading-time">📖 ${article.readingTime || 1} min read</span>
            ${article.url ? `<a href="${escapeHtml(article.url)}" target="_blank" class="external-link" title="View on original website">🔗 Source</a>` : ''}
        </div>
        
        <div class="news-actions">
            <button class="btn-icon bookmark-btn ${isBookmarkedArticle ? 'active' : ''}" onclick="toggleBookmark('${articleId}', ${JSON.stringify(article).replace(/"/g, '&quot;')})" title="Bookmark">
                ${bookmarkIcon}
            </button>
            <button class="btn-icon" onclick="addToReadingList('${articleId}', ${JSON.stringify(article).replace(/"/g, '&quot;')})" title="Read Later">
                📚
            </button>
            <div class="share-menu">
                <button class="btn-icon" onclick="this.nextElementSibling.classList.toggle('show')" title="Share">
                    📤
                </button>
                <div class="share-dropdown">
                    <button onclick="shareOnTwitter('${escapeHtml(article.title)}', '${escapeHtml(article.url || window.location.href)}')">🐦 Twitter</button>
                    <button onclick="shareOnFacebook('${escapeHtml(article.url || window.location.href)}')">📘 Facebook</button>
                    <button onclick="shareOnLinkedIn('${escapeHtml(article.title)}', '${escapeHtml(article.url || window.location.href)}')">💼 LinkedIn</button>
                    <button onclick="copyArticleText('${index}')">� Copy Summary</button>
                </div>
            </div>
        </div>
    `;

    return card;
}

// Toggle between summary and full content
function toggleContent(index) {
    const summary = document.getElementById(`summary-${index}`);
    const fullContent = document.getElementById(`content-${index}`);
    const toggleText = document.getElementById(`toggle-text-${index}`);
    
    if (fullContent.style.display === 'none') {
        summary.style.display = 'none';
        fullContent.style.display = 'block';
        toggleText.textContent = '📝 Show Summary';
    } else {
        summary.style.display = 'block';
        fullContent.style.display = 'none';
        toggleText.textContent = '📖 Read Full Story';
    }
}

// Copy article summary to clipboard
function copyArticleText(index) {
    const summary = document.getElementById(`summary-${index}`);
    const text = summary.textContent;
    navigator.clipboard.writeText(text).then(() => {
        showToast('📋 Summary copied to clipboard!');
    }).catch(() => {
        showToast('❌ Failed to copy');
    });
}

// (Continue with rest of functions...)
// Toast notifications
function showToast(message, duration = 3000) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => toast.classList.add('show'), 100);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

// Helper functions remain the same...
function updateResultsCount(count) {
    const resultsCount = document.getElementById('resultsCount');
    if (resultsCount) resultsCount.textContent = count;
}

function showEmptyState() {
    const newsGrid = document.getElementById('newsGrid');
    newsGrid.innerHTML = `
        <div class="empty-state">
            <h2>📭 No Articles Found</h2>
            <p>Try adjusting your filters or click "Refresh Now" to scrape new articles.</p>
        </div>
    `;
}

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

function escapeHtml(text) {
    const map = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'};
    return String(text).replace(/[&<>"']/g, m => map[m]);
}

async function loadStats() {
    try {
        const response = await fetch(`${API_BASE}/api/stats`);
        const data = await response.json();
        if (data.success) {
            document.getElementById('totalArticles').textContent = data.total_articles;
            document.getElementById('totalSources').textContent = data.sources ? data.sources.length : 0;
            document.getElementById('lastUpdate').textContent = data.last_update ? formatTimeAgo(data.last_update) : 'Never';
            if (data.sources) renderSourceChart(data.sources);
            if (data.categories) renderCategoryChart(data.categories);
        }
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

function renderSourceChart(sources) {
    const container = document.getElementById('sourceChart');
    if (!container) return;
    const maxCount = Math.max(...sources.map(s => s.count));
    container.innerHTML = sources.map(source => `
        <div class="chart-bar">
            <div class="chart-label">${escapeHtml(source.name)}</div>
            <div class="chart-bar-container">
                <div class="chart-bar-fill" style="width: ${(source.count / maxCount) * 100}%">
                    <span class="chart-value">${source.count}</span>
                </div>
            </div>
        </div>
    `).join('');
}

function renderCategoryChart(categories) {
    const container = document.getElementById('categoryChart');
    if (!container) return;
    const maxCount = Math.max(...categories.map(c => c.count));
    container.innerHTML = categories.map(category => `
        <div class="chart-bar">
            <div class="chart-label">${escapeHtml(category.name)}</div>
            <div class="chart-bar-container">
                <div class="chart-bar-fill" style="width: ${(category.count / maxCount) * 100}%">
                    <span class="chart-value">${category.count}</span>
                </div>
            </div>
        </div>
    `).join('');
}

async function loadFilters() {
    try {
        const sourcesResponse = await fetch(`${API_BASE}/api/sources`);
        const sourcesData = await sourcesResponse.json();
        if (sourcesData.success) {
            const sourceFilter = document.getElementById('sourceFilter');
            sourcesData.sources.forEach(source => {
                const option = document.createElement('option');
                option.value = source;
                option.textContent = source;
                sourceFilter.appendChild(option);
            });
        }
        const categoriesResponse = await fetch(`${API_BASE}/api/categories`);
        const categoriesData = await categoriesResponse.json();
        if (categoriesData.success) {
            const categoryFilter = document.getElementById('categoryFilter');
            const categoryTabs = document.getElementById('categoryTabs');
            categoriesData.categories.forEach(category => {
                const option = document.createElement('option');
                option.value = category;
                option.textContent = category;
                categoryFilter.appendChild(option);
                const tab = document.createElement('button');
                tab.className = 'tab-btn';
                tab.textContent = category;
                tab.onclick = () => filterByCategory(category);
                categoryTabs.appendChild(tab);
            });
        }
    } catch (error) {
        console.error('Error loading filters:', error);
    }
}

function applyFilters() {
    currentFilters.source = document.getElementById('sourceFilter').value;
    currentFilters.category = document.getElementById('categoryFilter').value;
    currentFilters.bookmarked = false;
    currentFilters.readLater = false;
    loadNews();
}

function filterByCategory(category) {
    currentFilters.category = category;
    currentFilters.bookmarked = false;
    currentFilters.readLater = false;
    document.getElementById('categoryFilter').value = category;
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
        if ((category === '' && btn.textContent === 'All') || btn.textContent === category) {
            btn.classList.add('active');
        }
    });
    loadNews();
}

function debounceSearch() {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        currentFilters.search = document.getElementById('searchInput').value;
        loadNews();
    }, 500);
}

function clearFilters() {
    currentFilters = { source: '', category: '', search: '', sentiment: '', bookmarked: false, readLater: false };
    document.getElementById('sourceFilter').value = '';
    document.getElementById('categoryFilter').value = '';
    document.getElementById('searchInput').value = '';
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent === 'All') btn.classList.add('active');
    });
    loadNews();
}

async function manualScrape() {
    const btn = document.getElementById('refreshBtn');
    btn.disabled = true;
    btn.textContent = '🔄 Scraping...';
    try {
        const response = await fetch(`${API_BASE}/api/scrape-now`);
        const data = await response.json();
        if (data.success) {
            setTimeout(() => {
                loadNews();
                loadStats();
                loadTrendingTopics();
            }, 2000);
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
        }, 3000);
    }
}

async function exportData(format) {
    try {
        window.open(`${API_BASE}/api/export/${format}`, '_blank');
    } catch (error) {
        console.error('Error exporting data:', error);
        alert('Failed to export data.');
    }
}

function startAutoRefresh() {
    setInterval(() => {
        loadNews();
        loadStats();
        loadTrendingTopics();
    }, userPrefs.refreshInterval);
}
