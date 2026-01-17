// Main Application Logic

// =====================================================
// UTILITY FUNCTIONS
// =====================================================

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString(currentLanguage === 'ru' ? 'ru-RU' : 'tg-TJ', options);
}

// Get translated title
function getTitle(item) {
    return currentLanguage === 'ru' ? item.title_ru : item.title_tj;
}

// Get translated description
function getDescription(item) {
    return currentLanguage === 'ru' ? item.description_ru : item.description_tj;
}

// Get translated excerpt
function getExcerpt(item) {
    const field = currentLanguage === 'ru' ? 'excerpt_ru' : 'excerpt_tj';
    return item[field] || '';
}

// Get translated content
function getContent(item) {
    const field = currentLanguage === 'ru' ? 'content_ru' : 'content_tj';
    return item[field] || '';
}

// Get translated location
function getLocation(item) {
    const field = currentLanguage === 'ru' ? 'location_ru' : 'location_tj';
    return item[field] || '';
}

// Get translated author
function getAuthor(item) {
    const field = currentLanguage === 'ru' ? 'author_ru' : 'author_tj';
    return item[field] || '';
}

// =====================================================
// HOME PAGE (index.html)
// =====================================================

function initHomePage() {
    renderLatestNews();
    renderFeaturedArticles();
    renderGalleryPreview();
    renderVideosPreview();
    renderUpcomingEvents();
}

function renderLatestNews() {
    const container = document.getElementById('latestNews');
    if (!container) return;

    const latest = newsData.slice(0, 3);
    container.innerHTML = latest.map(item => `
        <article class="card">
            <img src="${item.image}" alt="${getTitle(item)}" class="card-image" loading="lazy">
            <div class="card-content">
                <span class="card-category">${item.category}</span>
                <h3 class="card-title">${getTitle(item)}</h3>
                <p class="card-excerpt">${getExcerpt(item)}</p>
                <div class="card-meta">
                    <time>${formatDate(item.date)}</time>
                </div>
                <a href="news-detail.html?id=${item.id}" class="card-link" data-i18n="btn_read_more">Читать далее →</a>
            </div>
        </article>
    `).join('');
}

function renderFeaturedArticles() {
    const container = document.getElementById('featuredArticles');
    if (!container) return;

    const featured = articlesData.slice(0, 3);
    container.innerHTML = featured.map(item => `
        <article class="card">
            <img src="${item.image}" alt="${getTitle(item)}" class="card-image" loading="lazy">
            <div class="card-content">
                <h3 class="card-title">${getTitle(item)}</h3>
                <p class="card-excerpt">${getExcerpt(item)}</p>
                <div class="card-meta">
                    <span>${getAuthor(item)}</span>
                    <span>${item.readTime} ${t('read_time')}</span>
                </div>
                <a href="#" class="card-link" data-i18n="btn_read_more">Читать далее →</a>
            </div>
        </article>
    `).join('');
}

function renderGalleryPreview() {
    const container = document.getElementById('galleryPreview');
    if (!container) return;

    const preview = galleryData.slice(0, 6);
    container.innerHTML = preview.map((item, index) => `
        <div class="gallery-item" data-index="${index}">
            <img src="${item.image}" alt="${getTitle(item)}" loading="lazy">
            <div class="gallery-overlay">
                <h4>${getTitle(item)}</h4>
                <button class="btn-open-modal">👁️ Открыть</button>
            </div>
        </div>
    `).join('');

    addGalleryEventListeners();
}

function renderVideosPreview() {
    const container = document.getElementById('videosPreview');
    if (!container) return;

    const preview = videosData.slice(0, 3);
    container.innerHTML = preview.map(item => `
        <div class="video-card">
            <div class="video-thumbnail" data-video-id="${item.id}">
                <img src="${item.thumbnail}" alt="${getTitle(item)}" loading="lazy">
                <button class="play-button">▶</button>
            </div>
            <div class="video-info">
                <h3>${getTitle(item)}</h3>
                <p>${item.views.toLocaleString()} ${t('nav_video')}</p>
            </div>
        </div>
    `).join('');

    // Add event listeners for video thumbnails on preview
    container.querySelectorAll('.video-thumbnail').forEach(thumbnail => {
        thumbnail.addEventListener('click', function() {
            const videoId = this.getAttribute('data-video-id');
            openVideoModal(videoId);
        });
    });
}

function renderUpcomingEvents() {
    const container = document.getElementById('upcomingEvents');
    if (!container) return;

    const upcoming = eventsData.filter(e => !e.isPast).slice(0, 3);
    container.innerHTML = upcoming.map(item => `
        <div class="event-card">
            <div class="event-date">
                <div class="date-box">${new Date(item.date).getDate()}</div>
                <div class="month">${formatDate(item.date).split(' ')[1]}</div>
            </div>
            <div class="event-info">
                <h3>${getTitle(item)}</h3>
                <p>
                    <i>📍</i> ${getLocation(item)}
                </p>
                <p>
                    <i>🕐</i> ${item.time}
                </p>
            </div>
            <a href="events.html" class="event-link" data-i18n="btn_learn_more">Подробнее →</a>
        </div>
    `).join('');
}

// =====================================================
// NEWS PAGE (news.html)
// =====================================================

function initNewsPage() {
    renderNewsList();
    setupNewsFilters();
}

function renderNewsList(filter = 'all', searchTerm = '') {
    const container = document.getElementById('newsList');
    if (!container) return;

    let filtered = newsData;

    // Apply category filter
    if (filter !== 'all') {
        filtered = filtered.filter(item => item.category === filter);
    }

    // Apply search filter
    if (searchTerm) {
        const term = searchTerm.toLowerCase();
        filtered = filtered.filter(item =>
            getTitle(item).toLowerCase().includes(term) ||
            getExcerpt(item).toLowerCase().includes(term)
        );
    }

    // Display results
    const noResults = document.getElementById('noResults');
    if (filtered.length === 0) {
        container.innerHTML = '';
        noResults.style.display = 'block';
        return;
    }

    noResults.style.display = 'none';
    container.innerHTML = filtered.map(item => `
        <article class="news-card">
            <img src="${item.image}" alt="${getTitle(item)}" class="news-image" loading="lazy">
            <div class="news-content">
                <span class="news-category">${item.category}</span>
                <h2 class="news-title">${getTitle(item)}</h2>
                <p class="news-excerpt">${getExcerpt(item)}</p>
                <div class="news-meta">
                    <time>${formatDate(item.date)}</time>
                </div>
                <a href="news-detail.html?id=${item.id}" class="btn btn-primary" data-i18n="btn_read_more">Читать далее</a>
            </div>
        </article>
    `).join('');
}

function setupNewsFilters() {
    // Filter buttons
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            const filter = this.getAttribute('data-filter');
            const searchTerm = document.getElementById('newsSearch')?.value || '';
            renderNewsList(filter, searchTerm);
        });
    });

    // Search
    const searchInput = document.getElementById('newsSearch');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            const activeFilter = document.querySelector('.filter-btn.active')?.getAttribute('data-filter') || 'all';
            renderNewsList(activeFilter, this.value);
        });
    }
}

// =====================================================
// NEWS DETAIL PAGE (news-detail.html)
// =====================================================

function initNewsDetailPage() {
    const params = new URLSearchParams(window.location.search);
    const id = parseInt(params.get('id'));

    const article = newsData.find(item => item.id === id);
    if (!article) {
        document.getElementById('articleDetail').innerHTML = '<p>Статья не найдена</p>';
        return;
    }

    // Render article
    const container = document.getElementById('articleDetail');
    container.innerHTML = `
        <h1>${getTitle(article)}</h1>
        <div class="article-meta">
            <time>${formatDate(article.date)}</time>
            <span class="article-category">${article.category}</span>
        </div>
        <img src="${article.image}" alt="${getTitle(article)}" class="article-image" loading="lazy">
        <div class="article-body">
            ${getContent(article)}
        </div>
    `;

    // Update breadcrumb
    document.getElementById('breadcrumbTitle').textContent = getTitle(article);

    // Render related news
    renderRelatedNews(article.category, id);
}

function renderRelatedNews(category, excludeId) {
    const container = document.getElementById('relatedNews');
    if (!container) return;

    const related = newsData
        .filter(item => item.category === category && item.id !== excludeId)
        .slice(0, 3);

    container.innerHTML = related.map(item => `
        <article class="card">
            <img src="${item.image}" alt="${getTitle(item)}" class="card-image" loading="lazy">
            <div class="card-content">
                <h3 class="card-title">${getTitle(item)}</h3>
                <p class="card-excerpt">${getExcerpt(item)}</p>
                <a href="news-detail.html?id=${item.id}" class="card-link" data-i18n="btn_read_more">Читать далее →</a>
            </div>
        </article>
    `).join('');
}

// =====================================================
// GALLERY PAGE (gallery.html)
// =====================================================

function initGalleryPage() {
    renderGalleryFull();
    setupGalleryModal();
}

function renderGalleryFull() {
    const container = document.getElementById('galleryGrid');
    if (!container) return;

    container.innerHTML = galleryData.map((item, index) => `
        <div class="gallery-item" data-index="${index}" data-id="${item.id}">
            <img src="${item.image}" alt="${getTitle(item)}" loading="lazy">
            <div class="gallery-overlay">
                <h4>${getTitle(item)}</h4>
                <button class="btn-open-modal">👁️ Открыть</button>
            </div>
        </div>
    `).join('');

    addGalleryEventListeners();
}

function addGalleryEventListeners() {
    document.querySelectorAll('.gallery-item').forEach(item => {
        item.addEventListener('click', function() {
            const index = parseInt(this.getAttribute('data-index'));
            openGalleryModal(index);
        });
    });
}

function setupGalleryModal() {
    const modal = document.getElementById('galleryModal');
    const closeBtn = document.querySelector('.modal-close');
    const prevBtn = document.querySelector('.modal-prev');
    const nextBtn = document.querySelector('.modal-next');

    if (closeBtn) {
        closeBtn.addEventListener('click', () => modal.classList.remove('active'));
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            const current = parseInt(modal.getAttribute('data-current'));
            const newIndex = current === 0 ? galleryData.length - 1 : current - 1;
            updateGalleryModal(newIndex);
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            const current = parseInt(modal.getAttribute('data-current'));
            const newIndex = current === galleryData.length - 1 ? 0 : current + 1;
            updateGalleryModal(newIndex);
        });
    }

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });
}

function openGalleryModal(index) {
    const modal = document.getElementById('galleryModal');
    modal.setAttribute('data-current', index);
    updateGalleryModal(index);
    modal.classList.add('active');
}

function updateGalleryModal(index) {
    const item = galleryData[index];
    document.getElementById('modalImage').src = item.image;
    document.getElementById('modalImage').alt = getTitle(item);
    document.getElementById('modalTitle').textContent = getTitle(item);
    document.getElementById('modalDescription').textContent = getDescription(item);
}

// =====================================================
// VIDEO PAGE (video.html)
// =====================================================

function initVideoPage() {
    renderVideosGrid();
    setupVideoFilters();
}

function renderVideosGrid(category = 'all') {
    const container = document.getElementById('videosGrid');
    if (!container) return;

    let filtered = videosData;
    if (category !== 'all') {
        filtered = filtered.filter(item => item.category === category);
    }

    container.innerHTML = filtered.map(item => `
        <div class="video-card">
            <div class="video-thumbnail" data-video-id="${item.id}">
                <img src="${item.thumbnail}" alt="${getTitle(item)}" loading="lazy">
                <button class="play-button">▶</button>
            </div>
            <div class="video-info">
                <h3>${getTitle(item)}</h3>
                <div class="video-meta">
                    <span>👁️ ${item.views.toLocaleString()}</span>
                    <span>📅 ${formatDate(item.date)}</span>
                </div>
            </div>
        </div>
    `).join('');

    addVideoEventListeners();
}

function setupVideoFilters() {
    const categoryBtns = document.querySelectorAll('.category-btn');
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            categoryBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            const category = this.getAttribute('data-category');
            renderVideosGrid(category);
        });
    });
}

function addVideoEventListeners() {
    document.querySelectorAll('.video-thumbnail').forEach(thumbnail => {
        thumbnail.addEventListener('click', function() {
            const videoId = this.getAttribute('data-video-id');
            openVideoModal(videoId);
        });
    });
}

function openVideoModal(videoId) {
    const video = videosData.find(v => v.id == videoId);
    if (!video) return;

    const modal = document.createElement('div');
    modal.className = 'video-modal';
    modal.innerHTML = `
        <div class="video-modal-content">
            <button class="modal-close">×</button>
            <video width="100%" height="500" controls preload="metadata">
                <source src="${video.videoFile}" type="video/mp4">
                Ваш браузер не поддерживает воспроизведение видео.
            </video>
            <div style="margin-top: 15px; padding: 0 15px;">
                <h3>${getTitle(video)}</h3>
                <p style="color: #666; margin: 10px 0;">
                    👁️ ${video.views.toLocaleString()} просмотров | 📅 ${formatDate(video.date)}
                </p>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    modal.classList.add('active');

    modal.querySelector('.modal-close').addEventListener('click', () => {
        modal.remove();
    });

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

// =====================================================
// ARTICLES PAGE (articles.html)
// =====================================================

function initArticlesPage() {
    renderArticles();
    setupArticlesFilters();
}

function renderArticles(sortBy = 'newest', searchTerm = '') {
    const container = document.getElementById('articlesGrid');
    if (!container) return;

    let filtered = articlesData;

    // Apply search
    if (searchTerm) {
        const term = searchTerm.toLowerCase();
        filtered = filtered.filter(item =>
            getTitle(item).toLowerCase().includes(term) ||
            getExcerpt(item).toLowerCase().includes(term)
        );
    }

    // Apply sort
    if (sortBy === 'newest') {
        filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
    } else if (sortBy === 'oldest') {
        filtered.sort((a, b) => new Date(a.date) - new Date(b.date));
    } else if (sortBy === 'popular') {
        filtered.sort((a, b) => b.views - a.views);
    }

    const noResults = document.getElementById('noArticlesResults');
    if (filtered.length === 0) {
        container.innerHTML = '';
        noResults.style.display = 'block';
        return;
    }

    noResults.style.display = 'none';
    container.innerHTML = filtered.map(item => `
        <article class="card">
            <img src="${item.image}" alt="${getTitle(item)}" class="card-image" loading="lazy">
            <div class="card-content">
                <div class="card-meta">
                    <span>${getAuthor(item)}</span>
                    <span>${item.readTime} ${t('read_time')}</span>
                </div>
                <h3 class="card-title">${getTitle(item)}</h3>
                <p class="card-excerpt">${getExcerpt(item)}</p>
                <div class="card-footer">
                    <time>${formatDate(item.date)}</time>
                    <span>👁️ ${item.views}</span>
                </div>
                <a href="#" class="card-link" data-i18n="btn_read_more">Читать далее →</a>
            </div>
        </article>
    `).join('');
}

function setupArticlesFilters() {
    const searchInput = document.getElementById('articlesSearch');
    const sortSelect = document.getElementById('articleSort');

    if (searchInput) {
        searchInput.addEventListener('input', function() {
            const sortValue = sortSelect?.value || 'newest';
            renderArticles(sortValue, this.value);
        });
    }

    if (sortSelect) {
        sortSelect.addEventListener('change', function() {
            const searchTerm = searchInput?.value || '';
            renderArticles(this.value, searchTerm);
        });
    }
}

// =====================================================
// EVENTS PAGE (events.html)
// =====================================================

function initEventsPage() {
    renderEventsList();
    setupEventTabs();
}

function renderEventsList(tab = 'upcoming') {
    let filtered = eventsData;

    if (tab === 'upcoming') {
        filtered = filtered.filter(e => !e.isPast).sort((a, b) => new Date(a.date) - new Date(b.date));
    } else {
        filtered = filtered.filter(e => e.isPast).sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    const container = tab === 'upcoming'
        ? document.getElementById('upcomingEventsList')
        : document.getElementById('pastEventsList');

    if (!container) return;

    container.innerHTML = filtered.map(item => `
        <div class="event-card full">
            <div class="event-header">
                <div class="event-date-block">
                    <div class="event-day">${new Date(item.date).getDate()}</div>
                    <div class="event-month">${formatDate(item.date).split(' ')[1]}</div>
                </div>
                <div class="event-details">
                    <h3>${getTitle(item)}</h3>
                    <p class="event-category">${item.category}</p>
                </div>
            </div>
            <div class="event-body">
                <p><strong>🕐 ${t('contact_hours')}:</strong> ${item.time}</p>
                <p><strong>📍 ${t('contact_address')}:</strong> ${getLocation(item)}</p>
                <p>${getDescription(item)}</p>
            </div>
            <img src="${item.image}" alt="${getTitle(item)}" class="event-image" loading="lazy">
        </div>
    `).join('');
}

function setupEventTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            tabBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');

            const tab = this.getAttribute('data-tab');
            document.getElementById('upcomingEventsList')?.classList.toggle('hidden');
            document.getElementById('pastEventsList')?.classList.toggle('hidden');

            renderEventsList(tab);
        });
    });
}

// =====================================================
// CONTACTS PAGE (contacts.html)
// =====================================================

function initContactsPage() {
    setupContactForm();
}

function setupContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    form.addEventListener('submit', function(e) {
        e.preventDefault();

        // Validate form
        if (!validateContactForm()) return;

        // Simulate sending (in real app, this would go to backend)
        const formSuccess = document.getElementById('formSuccess');
        form.style.display = 'none';
        formSuccess.style.display = 'block';

        // Reset after 3 seconds
        setTimeout(() => {
            form.reset();
            form.style.display = 'block';
            formSuccess.style.display = 'none';
        }, 3000);
    });
}

function validateContactForm() {
    const fields = {
        fullName: 'form_error_name',
        email: 'form_error_email',
        subject: 'form_error_subject',
        message: 'form_error_message'
    };

    let isValid = true;

    for (const [fieldId, errorKey] of Object.entries(fields)) {
        const field = document.getElementById(fieldId);
        const errorElement = document.getElementById(fieldId + 'Error');

        if (!field.value.trim()) {
            if (errorElement) {
                errorElement.textContent = t(errorKey);
            }
            field.classList.add('error');
            isValid = false;
        } else {
            if (fieldId === 'email' && !isValidEmail(field.value)) {
                if (errorElement) {
                    errorElement.textContent = t('form_error_email');
                }
                field.classList.add('error');
                isValid = false;
            } else {
                if (errorElement) {
                    errorElement.textContent = '';
                }
                field.classList.remove('error');
            }
        }
    }

    return isValid;
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// =====================================================
// HAMBURGER MENU
// =====================================================

function setupHamburgerMenu() {
    const burgerBtn = document.querySelector('.burger-menu');
    const nav = document.querySelector('.nav');
    const navList = document.querySelector('.nav-list');

    if (burgerBtn && nav && navList) {
        burgerBtn.addEventListener('click', () => {
            // Переключаем оба класса одновременно
            burgerBtn.classList.toggle('active');
            nav.classList.toggle('active');
        });

        // Закрываем меню при клике на ссылку
        navList.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                burgerBtn.classList.remove('active');
                nav.classList.remove('active');
            });
        });
    }
}

// =====================================================
// ACTIVE NAVIGATION LINK
// =====================================================

function setActiveNavLink() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link').forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage || (currentPage === '' && href === 'index.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

// =====================================================
// INITIALIZATION
// =====================================================

document.addEventListener('DOMContentLoaded', function() {
    // Set up common features
    setupHamburgerMenu();
    setActiveNavLink();

    // Detect page and initialize appropriate functions
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';

    switch (currentPage) {
        case 'index.html':
        case '':
            initHomePage();
            break;
        case 'news.html':
            initNewsPage();
            break;
        case 'news-detail.html':
            initNewsDetailPage();
            break;
        case 'gallery.html':
            initGalleryPage();
            break;
        case 'video.html':
            initVideoPage();
            break;
        case 'articles.html':
            initArticlesPage();
            break;
        case 'events.html':
            initEventsPage();
            break;
        case 'contacts.html':
            initContactsPage();
            break;
    }

    // Update UI after all content is loaded
    updateUI();
});

// Re-render content when language changes
const originalSetLanguage = window.setLanguage;
window.setLanguage = function(lang) {
    // Закрываем мобильное меню при смене языка
    const burgerBtn = document.querySelector('.burger-menu');
    const nav = document.querySelector('.nav');
    const navList = document.querySelector('.nav-list');

    if (burgerBtn && nav && navList) {
        burgerBtn.classList.remove('active');
        nav.classList.remove('active');
        navList.classList.remove('active');
    }

    // Вызываем оригинальную функцию setLanguage
    originalSetLanguage(lang);

    // Re-render current page content
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';

    switch (currentPage) {
        case 'index.html':
        case '':
            initHomePage();
            break;
        case 'news.html':
            const activeFilter = document.querySelector('.filter-btn.active')?.getAttribute('data-filter') || 'all';
            const searchTerm = document.getElementById('newsSearch')?.value || '';
            renderNewsList(activeFilter, searchTerm);
            break;
        case 'news-detail.html':
            initNewsDetailPage();
            break;
        case 'gallery.html':
            renderGalleryFull();
            break;
        case 'video.html':
            const activeCategory = document.querySelector('.category-btn.active')?.getAttribute('data-category') || 'all';
            renderVideosGrid(activeCategory);
            break;
        case 'articles.html':
            const sortValue = document.getElementById('articleSort')?.value || 'newest';
            const articleSearch = document.getElementById('articlesSearch')?.value || '';
            renderArticles(sortValue, articleSearch);
            break;
        case 'events.html':
            const activeTab = document.querySelector('.tab-btn.active')?.getAttribute('data-tab') || 'upcoming';
            renderEventsList(activeTab);
            break;
    }

    // Инициализируем scroll-reveal анимации
    setupScrollReveal();
};

// =====================================================
// SCROLL REVEAL ANIMATION
// =====================================================

function setupScrollReveal() {
    const revealElements = document.querySelectorAll('.card, .section, .hero-content');

    const revealOnScroll = () => {
        revealElements.forEach(element => {
            const elementTop = element.getBoundingClientRect().top;
            const elementBottom = element.getBoundingClientRect().bottom;
            const isVisible = elementTop < window.innerHeight && elementBottom > 0;

            if (isVisible && !element.classList.contains('revealed')) {
                element.classList.add('scroll-reveal', 'fade-in-up');
                element.classList.add('revealed');
            }
        });
    };

    // Инициальная проверка
    revealOnScroll();

    // Слушаем событие scroll
    window.addEventListener('scroll', revealOnScroll, { passive: true });
    window.addEventListener('resize', revealOnScroll, { passive: true });
}

