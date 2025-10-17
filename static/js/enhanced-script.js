// API Base URL
const API_BASE = '';

// Global state
let allArticles = [];
let currentFilters = {
    source: '',
    category: '',
    search: ''
};

// Debounce timer
let searchTimeout;

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    loadNews();
    loadStats();
    loadFilters();
    startAutoRefresh();
});

// Fetch and display news articles
async function loadNews() {
    const loading = document.getElementById('loading');
    const newsGrid = document.getElementById('newsGrid');
    const errorMessage = document.getElementById('errorMessage');

    loading.classList.add('active');
    errorMessage.style.display = 'none';

    try {
        // Build query string
        const params = new URLSearchParams();
        if (currentFilters.source) params.append('source', currentFilters.source);
        if (currentFilters.category) params.append('category', currentFilters.category);
        if (currentFilters.search) params.append('search', currentFilters.search);

        const response = await fetch(`${API_BASE}/api/news?${params}`);
        const data = await response.json();

        if (data.success && data.articles.length > 0) {
            allArticles = data.articles;
            displayArticles(data.articles);
            updateResultsCount(data.articles.length);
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
    const imageHtml = article.image_url 
        ? `<img src="${escapeHtml(article.image_url)}" alt="Article image" class="news-image" onerror="this.style.display='none'">`
        : `<div class="news-image-placeholder">📰</div>`;

    card.innerHTML = `
        ${imageHtml}
        <div class="news-header">
            <span class="news-source">${escapeHtml(article.source)}</span>
            ${article.category ? `<span class="news-category">${escapeHtml(article.category)}</span>` : ''}
            <span class="news-time">${timeAgo}</span>
        </div>
        <h2 class="news-title">${escapeHtml(article.title)}</h2>
        <p class="news-description">${escapeHtml(article.description)}</p>
        ${article.url ? `<a href="${escapeHtml(article.url)}" target="_blank" rel="noopener noreferrer" class="news-link">Read Full Article</a>` : ''}
    `;

    return card;
}

// Update results count
function updateResultsCount(count) {
    const resultsCount = document.getElementById('resultsCount');
    if (resultsCount) {
        resultsCount.textContent = count;
    }
}

// Show empty state
function showEmptyState() {
    const newsGrid = document.getElementById('newsGrid');
    newsGrid.innerHTML = `
        <div class="empty-state">
            <h2>📭 No Articles Found</h2>
            <p>Try adjusting your filters or click "Refresh Now" to scrape new articles.</p>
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
    return String(text).replace(/[&<>"']/g, m => map[m]);
}

// Load statistics and charts
async function loadStats() {
    try {
        const response = await fetch(`${API_BASE}/api/stats`);
        const data = await response.json();

        if (data.success) {
            document.getElementById('totalArticles').textContent = data.total_articles;
            document.getElementById('totalSources').textContent = data.sources ? data.sources.length : 0;
            document.getElementById('lastUpdate').textContent = 
                data.last_update ? formatTimeAgo(data.last_update) : 'Never';

            // Render charts
            if (data.sources) renderSourceChart(data.sources);
            if (data.categories) renderCategoryChart(data.categories);
        }
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Render source chart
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

// Render category chart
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

// Load filter options
async function loadFilters() {
    try {
        // Load sources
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

        // Load categories
        const categoriesResponse = await fetch(`${API_BASE}/api/categories`);
        const categoriesData = await categoriesResponse.json();
        
        if (categoriesData.success) {
            const categoryFilter = document.getElementById('categoryFilter');
            const categoryTabs = document.getElementById('categoryTabs');
            
            categoriesData.categories.forEach(category => {
                // Add to dropdown
                const option = document.createElement('option');
                option.value = category;
                option.textContent = category;
                categoryFilter.appendChild(option);

                // Add to tabs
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

// Apply filters
function applyFilters() {
    currentFilters.source = document.getElementById('sourceFilter').value;
    currentFilters.category = document.getElementById('categoryFilter').value;
    loadNews();
}

// Filter by category (from tabs)
function filterByCategory(category) {
    currentFilters.category = category;
    document.getElementById('categoryFilter').value = category;
    
    // Update active tab
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
        if ((category === '' && btn.textContent === 'All') || btn.textContent === category) {
            btn.classList.add('active');
        }
    });
    
    loadNews();
}

// Debounced search
function debounceSearch() {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        currentFilters.search = document.getElementById('searchInput').value;
        loadNews();
    }, 500);
}

// Clear all filters
function clearFilters() {
    currentFilters = { source: '', category: '', search: '' };
    document.getElementById('sourceFilter').value = '';
    document.getElementById('categoryFilter').value = '';
    document.getElementById('searchInput').value = '';
    
    // Reset active tab
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent === 'All') {
            btn.classList.add('active');
        }
    });
    
    loadNews();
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
            setTimeout(() => {
                loadNews();
                loadStats();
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

// Export data
async function exportData(format) {
    try {
        window.open(`${API_BASE}/api/export/${format}`, '_blank');
    } catch (error) {
        console.error('Error exporting data:', error);
        alert('Failed to export data.');
    }
}

// Auto-refresh every 5 minutes
function startAutoRefresh() {
    setInterval(() => {
        loadNews();
        loadStats();
    }, 300000); // 5 minutes
}
