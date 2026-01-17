// Achievements Page Logic

// =====================================================
// UTILITY FUNCTIONS
// =====================================================

// Get achievement name based on language
function getAchievementName(achievement) {
    return currentLanguage === 'ru' ? achievement.name_ru : achievement.name_tj;
}

// Get achievement type based on language
function getAchievementType(achievement) {
    return currentLanguage === 'ru' ? achievement.type_ru : achievement.type_tj;
}

// Get achievement region based on language
function getAchievementRegion(achievement) {
    return currentLanguage === 'ru' ? achievement.region_ru : achievement.region_tj;
}

// Get achievement title based on language
function getAchievementTitle(achievement) {
    return currentLanguage === 'ru' ? achievement.achievement_ru : achievement.achievement_tj;
}

// Get achievement description based on language
function getAchievementDescription(achievement) {
    return currentLanguage === 'ru' ? achievement.description_ru : achievement.description_tj;
}

// =====================================================
// RENDER ACHIEVEMENTS
// =====================================================

function renderAchievements() {
    const container = document.getElementById('achievementsGrid');
    if (!container) return;

    if (!achievementsData || achievementsData.length === 0) {
        container.innerHTML = `<p class="no-results" data-i18n="no_achievements">${t('no_achievements')}</p>`;
        return;
    }

    container.innerHTML = achievementsData.map((achievement, index) => `
        <article class="achievement-card" style="animation-delay: ${index * 0.1}s">
            <div class="achievement-image-wrapper">
                <img 
                    src="${achievement.image}" 
                    alt="${getAchievementName(achievement)}" 
                    class="achievement-image" 
                    loading="lazy"
                >
                <div class="achievement-badge">${achievement.year}</div>
            </div>
            <div class="achievement-content">
                <div class="achievement-meta">
                    <span class="achievement-type">${getAchievementType(achievement)}</span>
                    <span class="achievement-year-text" data-i18n="achievement_year">${t('achievement_year')}: ${achievement.year}</span>
                </div>
                <h3 class="achievement-name">${getAchievementName(achievement)}</h3>
                <p class="achievement-title">${getAchievementTitle(achievement)}</p>
                <div class="achievement-location">
                    <span class="location-icon">📍</span>
                    <span class="location-text" data-i18n="achievement_region">${t('achievement_region')}: ${getAchievementRegion(achievement)}</span>
                </div>
                <p class="achievement-description">${getAchievementDescription(achievement)}</p>
            </div>
        </article>
    `).join('');
}

// =====================================================
// PAGE INITIALIZATION
// =====================================================

document.addEventListener('DOMContentLoaded', function() {
    renderAchievements();
});

// Re-render when language changes
// Monkey-patch the original setLanguage function to include our update
const originalSetLanguage = window.setLanguage;
window.setLanguage = function(lang) {
    originalSetLanguage.call(this, lang);
    renderAchievements();
};

