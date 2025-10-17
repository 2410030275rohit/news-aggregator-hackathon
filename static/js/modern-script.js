// Modern News Aggregator - Redesigned JavaScript

const API_BASE = '';
let allArticles = [];
let filteredArticles = [];
let bookmarks = JSON.parse(localStorage.getItem('bookmarks')) || [];
let readingList = JSON.parse(localStorage.getItem('readingList')) || [];
let currentTheme = localStorage.getItem('theme') || 'light';
let currentCategory = 'all';
let currentSource = 'all';
let searchQuery = '';

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    loadStats();
    loadArticles();
    loadTrending();
    setupEventListeners();
    updateBadgeCounts();
});

// Theme Management
function initTheme() {
    document.documentElement.setAttribute('data-theme', currentTheme);
    const themeIcon = document.querySelector('#themeToggle i');
    if (themeIcon) {
        themeIcon.className = currentTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }
}

function toggleTheme() {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    localStorage.setItem('theme', currentTheme);
    initTheme();
    showToast('Theme switched to ' + currentTheme + ' mode', 'success');
}

// Event Listeners
function setupEventListeners() {
    // Theme toggle
    document.getElementById('themeToggle')?.addEventListener('click', toggleTheme);
    
    // Search
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value.toLowerCase();
            filterArticles();
        });
    }
    
    // Category tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            e.currentTarget.classList.add('active');
            currentCategory = e.currentTarget.dataset.category;
            filterArticles();
        });
    });
    
    // Source filter
    document.getElementById('sourceFilter')?.addEventListener('change', (e) => {
        currentSource = e.target.value;
        filterArticles();
    });
    
    // Sort filter
    document.getElementById('sortFilter')?.addEventListener('change', (e) => {
        sortArticles(e.target.value);
    });
    
    // FABs
    document.getElementById('trendingFab')?.addEventListener('click', toggleSidebar);
    document.getElementById('analyticsFab')?.addEventListener('click', openAnalytics);
    document.getElementById('scrollTopFab')?.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    
    // Bookmarks and reading list
    document.getElementById('bookmarksBtn')?.addEventListener('click', showBookmarks);
    document.getElementById('readingListBtn')?.addEventListener('click', showReadingList);
    
    // Scroll detection
    window.addEventListener('scroll', handleScroll);
}

// Load Stats
async function loadStats() {
    try {
        const response = await fetch(`${API_BASE}/api/stats`);
        const data = await response.json();
        
        document.getElementById('totalArticles').textContent = data.total_articles || 0;
        document.getElementById('totalSources').textContent = Object.keys(data.sources || {}).length;
        document.getElementById('totalCategories').textContent = Object.keys(data.categories || {}).length;
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Load Articles
async function loadArticles() {
    try {
        showLoading();
        const response = await fetch(`${API_BASE}/api/news?limit=100`);
        allArticles = await response.json();
        
        // Load sources for filter
        await loadSources();
        
        filterArticles();
        hideLoading();
    } catch (error) {
        console.error('Error loading articles:', error);
        hideLoading();
        showEmptyState();
    }
}

// Load Sources
async function loadSources() {
    try {
        const response = await fetch(`${API_BASE}/api/sources`);
        const data = await response.json();
        const sourceFilter = document.getElementById('sourceFilter');
        
        if (data.success && data.sources) {
            data.sources.forEach(source => {
                const option = document.createElement('option');
                option.value = source;
                option.textContent = source;
                sourceFilter.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error loading sources:', error);
    }
}

// Filter Articles
function filterArticles() {
    filteredArticles = allArticles.filter(article => {
        const matchesCategory = currentCategory === 'all' || article.category === currentCategory;
        const matchesSource = currentSource === 'all' || article.source === currentSource;
        const matchesSearch = !searchQuery || 
            article.title.toLowerCase().includes(searchQuery) ||
            article.description.toLowerCase().includes(searchQuery) ||
            (article.full_content && article.full_content.toLowerCase().includes(searchQuery));
        
        return matchesCategory && matchesSource && matchesSearch;
    });
    
    renderArticles();
}

// Sort Articles
function sortArticles(sortBy) {
    switch(sortBy) {
        case 'latest':
            filteredArticles.sort((a, b) => new Date(b.scraped_at) - new Date(a.scraped_at));
            break;
        case 'oldest':
            filteredArticles.sort((a, b) => new Date(a.scraped_at) - new Date(b.scraped_at));
            break;
        case 'source':
            filteredArticles.sort((a, b) => a.source.localeCompare(b.source));
            break;
    }
    renderArticles();
}

// Render Articles
function renderArticles() {
    const grid = document.getElementById('newsGrid');
    const emptyState = document.getElementById('emptyState');
    
    if (filteredArticles.length === 0) {
        grid.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }
    
    emptyState.style.display = 'none';
    
    grid.innerHTML = filteredArticles.map((article, index) => `
        <article class="news-card fade-in" onclick="openArticleModal(${index})">
            ${article.image_url ? 
                `<img src="${article.image_url}" alt="${article.title}" class="card-image" onerror="this.src='https://via.placeholder.com/400x200?text=No+Image'">` :
                `<div class="card-image" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); display: flex; align-items: center; justify-content: center; color: white; font-size: 3rem;"><i class="fas fa-newspaper"></i></div>`
            }
            
            <div class="card-content">
                <div class="card-header">
                    <div class="card-meta">
                        <span class="badge-source">${article.source}</span>
                        ${article.category ? `<span class="badge-category">${article.category}</span>` : ''}
                    </div>
                    <div class="card-actions" onclick="event.stopPropagation()">
                        <button class="action-btn ${isBookmarked(article.id) ? 'active' : ''}" 
                                onclick="toggleBookmark(${article.id})" 
                                title="Bookmark">
                            <i class="fas fa-bookmark"></i>
                        </button>
                        <button class="action-btn ${isInReadingList(article.id) ? 'active' : ''}" 
                                onclick="toggleReadingList(${article.id})" 
                                title="Add to reading list">
                            <i class="fas fa-clock"></i>
                        </button>
                    </div>
                </div>
                
                <h2 class="card-title">${article.title}</h2>
                <p class="card-summary">${article.summary || article.description || 'No summary available'}</p>
                
                <div class="card-footer">
                    <span class="read-time">
                        <i class="fas fa-clock"></i>
                        ${calculateReadTime(article.full_content || article.description)} min read
                    </span>
                    <span class="sentiment ${getSentimentClass(article.title)}">
                        ${getSentiment(article.title)}
                    </span>
                </div>
            </div>
        </article>
    `).join('');
}

// Open Article Modal
function openArticleModal(index) {
    const article = filteredArticles[index];
    const modal = document.getElementById('articleModal');
    const modalBody = document.getElementById('articleModalBody');
    
    modalBody.innerHTML = `
        <div class="article-detail">
            ${article.image_url ? 
                `<img src="${article.image_url}" alt="${article.title}" style="width: 100%; border-radius: var(--radius-lg); margin-bottom: var(--spacing-lg);" onerror="this.remove()">` : 
                ''
            }
            
            <div style="display: flex; gap: var(--spacing-sm); margin-bottom: var(--spacing-md); flex-wrap: wrap;">
                <span class="badge-source">${article.source}</span>
                ${article.category ? `<span class="badge-category">${article.category}</span>` : ''}
                <span class="sentiment ${getSentimentClass(article.title)}">${getSentiment(article.title)}</span>
            </div>
            
            <h1 style="font-size: 2rem; margin-bottom: var(--spacing-md); color: var(--text-primary);">${article.title}</h1>
            
            <p style="color: var(--text-secondary); font-size: 1.1rem; margin-bottom: var(--spacing-lg); line-height: 1.8;">
                ${article.full_content || article.description || 'Full content not available'}
            </p>
            
            <div style="display: flex; gap: var(--spacing-md); padding-top: var(--spacing-lg); border-top: 1px solid var(--border-color); flex-wrap: wrap;">
                <button class="btn btn-primary" onclick="window.open('${article.url}', '_blank')">
                    <i class="fas fa-external-link-alt"></i> View Source
                </button>
                <button class="btn btn-primary" onclick="shareArticle('${encodeURIComponent(article.title)}', '${encodeURIComponent(article.url)}', 'twitter')">
                    <i class="fab fa-twitter"></i> Share on Twitter
                </button>
                <button class="btn btn-primary" onclick="shareArticle('${encodeURIComponent(article.title)}', '${encodeURIComponent(article.url)}', 'facebook')">
                    <i class="fab fa-facebook"></i> Share on Facebook
                </button>
                <button class="btn btn-primary" onclick="copyToClipboard('${article.url}')">
                    <i class="fas fa-copy"></i> Copy Link
                </button>
            </div>
        </div>
    `;
    
    modal.classList.add('active');
}

function closeArticleModal() {
    document.getElementById('articleModal').classList.remove('active');
}

// Bookmarks
function isBookmarked(id) {
    return bookmarks.includes(id);
}

function toggleBookmark(id) {
    event.stopPropagation();
    if (isBookmarked(id)) {
        bookmarks = bookmarks.filter(bid => bid !== id);
        showToast('Removed from bookmarks', 'info');
    } else {
        bookmarks.push(id);
        showToast('Added to bookmarks', 'success');
    }
    localStorage.setItem('bookmarks', JSON.stringify(bookmarks));
    updateBadgeCounts();
    renderArticles();
}

function showBookmarks() {
    filteredArticles = allArticles.filter(article => bookmarks.includes(article.id));
    renderArticles();
    showToast('Showing bookmarked articles', 'info');
}

// Reading List
function isInReadingList(id) {
    return readingList.includes(id);
}

function toggleReadingList(id) {
    event.stopPropagation();
    if (isInReadingList(id)) {
        readingList = readingList.filter(rid => rid !== id);
        showToast('Removed from reading list', 'info');
    } else {
        readingList.push(id);
        showToast('Added to reading list', 'success');
    }
    localStorage.setItem('readingList', JSON.stringify(readingList));
    updateBadgeCounts();
    renderArticles();
}

function showReadingList() {
    filteredArticles = allArticles.filter(article => readingList.includes(article.id));
    renderArticles();
    showToast('Showing reading list', 'info');
}

function updateBadgeCounts() {
    document.getElementById('bookmarkCount').textContent = bookmarks.length;
    document.getElementById('readingCount').textContent = readingList.length;
}

// Trending Topics
async function loadTrending() {
    try {
        const response = await fetch(`${API_BASE}/api/trending`);
        const data = await response.json();
        
        const container = document.getElementById('trendingContent');
        const topics = Object.entries(data)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 20);
        
        container.innerHTML = topics.map(([topic, count]) => `
            <span class="trending-tag" onclick="searchTrending('${topic}')">
                ${topic}
                <span class="tag-count">${count}</span>
            </span>
        `).join('');
    } catch (error) {
        console.error('Error loading trending:', error);
    }
}

function toggleSidebar() {
    document.getElementById('trendingSidebar').classList.toggle('open');
}

function searchTrending(topic) {
    document.getElementById('searchInput').value = topic;
    searchQuery = topic.toLowerCase();
    filterArticles();
    toggleSidebar();
    showToast(`Showing articles about "${topic}"`, 'info');
}

// Analytics
async function openAnalytics() {
    try {
        const response = await fetch(`${API_BASE}/api/stats`);
        const data = await response.json();
        
        const modal = document.getElementById('analyticsModal');
        modal.classList.add('active');
        
        // Source chart
        const sourceCtx = document.getElementById('sourceChart').getContext('2d');
        new Chart(sourceCtx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(data.sources || {}),
                datasets: [{
                    data: Object.values(data.sources || {}),
                    backgroundColor: [
                        '#667eea', '#764ba2', '#f093fb', '#4facfe',
                        '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'
                    ]
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { position: 'bottom' }
                }
            }
        });
        
        // Category chart
        const categoryCtx = document.getElementById('categoryChart').getContext('2d');
        new Chart(categoryCtx, {
            type: 'bar',
            data: {
                labels: Object.keys(data.categories || {}),
                datasets: [{
                    label: 'Articles',
                    data: Object.values(data.categories || {}),
                    backgroundColor: '#667eea'
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { display: false }
                }
            }
        });
    } catch (error) {
        console.error('Error loading analytics:', error);
    }
}

function closeAnalytics() {
    document.getElementById('analyticsModal').classList.remove('active');
}

// Export
function exportData(format) {
    window.open(`${API_BASE}/api/export/${format}`, '_blank');
    showToast(`Exporting data as ${format.toUpperCase()}`, 'success');
}

// Social Sharing
function shareArticle(title, url, platform) {
    const urls = {
        twitter: `https://twitter.com/intent/tweet?text=${title}&url=${url}`,
        facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
        linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`
    };
    
    if (urls[platform]) {
        window.open(urls[platform], '_blank', 'width=600,height=400');
    }
}

function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showToast('Link copied to clipboard!', 'success');
    });
}

// Utilities
function calculateReadTime(text) {
    const words = (text || '').split(' ').length;
    return Math.ceil(words / 200);
}

function getSentiment(text) {
    const positive = ['success', 'win', 'achieve', 'breakthrough', 'advance', 'improve'];
    const negative = ['fail', 'crisis', 'crash', 'decline', 'warning', 'threat'];
    
    const lowerText = text.toLowerCase();
    const hasPositive = positive.some(word => lowerText.includes(word));
    const hasNegative = negative.some(word => lowerText.includes(word));
    
    if (hasPositive) return 'Positive';
    if (hasNegative) return 'Negative';
    return 'Neutral';
}

function getSentimentClass(text) {
    const sentiment = getSentiment(text);
    return `sentiment-${sentiment.toLowerCase()}`;
}

function showLoading() {
    document.getElementById('loadingState').style.display = 'block';
    document.getElementById('newsGrid').style.display = 'none';
}

function hideLoading() {
    document.getElementById('loadingState').style.display = 'none';
    document.getElementById('newsGrid').style.display = 'grid';
}

function showEmptyState() {
    document.getElementById('emptyState').style.display = 'block';
    document.getElementById('newsGrid').style.display = 'none';
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

function handleScroll() {
    const scrollTopFab = document.getElementById('scrollTopFab');
    if (window.scrollY > 300) {
        scrollTopFab.style.display = 'flex';
    } else {
        scrollTopFab.style.display = 'none';
    }
}

// Click outside to close modals
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('active');
    }
});