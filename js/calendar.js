// Events Calendar CRM System

class EventsCalendar {
    constructor() {
        this.currentDate = new Date();
        this.currentMonth = this.currentDate.getMonth();
        this.currentYear = this.currentDate.getFullYear();
        this.selectedEvent = null;
        this.filterCategory = 'all';
        this.filterStatus = 'upcoming';
        this.view = 'month'; // month, week, list
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.render();
    }

    setupEventListeners() {
        // Navigation
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-action="prev-month"]')) this.previousMonth();
            if (e.target.matches('[data-action="next-month"]')) this.nextMonth();
            if (e.target.matches('[data-action="prev-week"]')) this.previousWeek();
            if (e.target.matches('[data-action="next-week"]')) this.nextWeek();
            if (e.target.matches('[data-action="prev-day"]')) this.previousDay();
            if (e.target.matches('[data-action="next-day"]')) this.nextDay();
            if (e.target.matches('[data-action="today"]')) this.goToToday();
            if (e.target.matches('[data-action="change-view"]')) this.changeView(e.target.dataset.view);
            if (e.target.matches('[data-action="filter-category"]')) this.filterByCategory(e.target.dataset.category);
            if (e.target.matches('[data-action="filter-status"]')) this.filterByStatus(e.target.dataset.status);
            if (e.target.matches('[data-action="create-event"]')) this.openCreateEventModal();
            if (e.target.matches('[data-action="show-day-events"]')) this.showDayEventsModal(e.target.dataset.date);
            if (e.target.matches('[data-event-id]')) this.showEventDetails(parseInt(e.target.dataset.eventId));
            if (e.target.matches('[data-action="close-modal"]')) this.closeModal();
            if (e.target.matches('[data-action="register-event"]')) this.registerForEvent();
        });

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') this.closeModal();
            if (e.key === 'ArrowLeft') {
                if (this.view === 'month') this.previousMonth();
                else if (this.view === 'week') this.previousWeek();
                else if (this.view === 'day') this.previousDay();
            }
            if (e.key === 'ArrowRight') {
                if (this.view === 'month') this.nextMonth();
                else if (this.view === 'week') this.nextWeek();
                else if (this.view === 'day') this.nextDay();
            }
        });

        // Language change
        document.addEventListener('languageChanged', () => this.render());
    }

    previousMonth() {
        this.currentMonth--;
        if (this.currentMonth < 0) {
            this.currentMonth = 11;
            this.currentYear--;
        }
        this.render();
    }

    nextMonth() {
        this.currentMonth++;
        if (this.currentMonth > 11) {
            this.currentMonth = 0;
            this.currentYear++;
        }
        this.render();
    }

    goToToday() {
        const today = new Date();
        this.currentDate = today;
        this.currentMonth = today.getMonth();
        this.currentYear = today.getFullYear();
        this.render();
    }

    previousWeek() {
        this.currentDate.setDate(this.currentDate.getDate() - 7);
        this.render();
    }

    nextWeek() {
        this.currentDate.setDate(this.currentDate.getDate() + 7);
        this.render();
    }

    previousDay() {
        this.currentDate.setDate(this.currentDate.getDate() - 1);
        this.render();
    }

    nextDay() {
        this.currentDate.setDate(this.currentDate.getDate() + 1);
        this.render();
    }

    changeView(viewType) {
        this.view = viewType;
        this.render();
    }

    filterByCategory(category) {
        this.filterCategory = category;
        this.render();
    }

    filterByStatus(status) {
        this.filterStatus = status;
        this.render();
    }

    getFilteredEvents() {
        return eventsData.filter(event => {
            const categoryMatch = this.filterCategory === 'all' || event.category === this.filterCategory;
            const statusMatch =
                (this.filterStatus === 'upcoming' && !event.isPast) ||
                (this.filterStatus === 'past' && event.isPast) ||
                this.filterStatus === 'all';
            return categoryMatch && statusMatch;
        });
    }

    getEventsForMonth(month, year) {
        return this.getFilteredEvents().filter(event => {
            return event.dateObj.getMonth() === month && event.dateObj.getFullYear() === year;
        });
    }

    getEventsForDate(date) {
        return this.getFilteredEvents().filter(event => {
            const eventDate = event.dateObj;
            return eventDate.getDate() === date.getDate() &&
                   eventDate.getMonth() === date.getMonth() &&
                   eventDate.getFullYear() === date.getFullYear();
        });
    }

    getDaysInMonth(month, year) {
        return new Date(year, month + 1, 0).getDate();
    }

    getFirstDayOfMonth(month, year) {
        return new Date(year, month, 1).getDay();
    }

    showEventDetails(eventId) {
        // ...existing code...
        const event = eventsData.find(e => e.id === eventId);
        if (!event) return;

        this.selectedEvent = event;
        const modal = document.getElementById('eventModal');
        if (!modal) return;

        const isRu = currentLanguage === 'ru';
        const title = isRu ? event.title_ru : event.title_tj;
        const description = isRu ? event.description_ru : event.description_tj;
        const location = isRu ? event.location_ru : event.location_tj;
        const organizer = isRu ? event.organizer_ru : event.organizer_tj;

        const registeredPercent = Math.round((event.registered / event.capacity) * 100);

        modal.innerHTML = `
            <div class="modal-content event-modal-content">
                <button class="modal-close" data-action="close-modal" aria-label="Закрыть">&times;</button>
                
                <div class="event-modal-header">
                    <img src="${event.image}" alt="${title}" class="event-modal-image">
                    <span class="event-category-badge" style="background-color: ${event.color}">
                        ${this.getCategoryName(event.category)}
                    </span>
                </div>

                <div class="event-modal-body">
                    <h2>${title}</h2>
                    
                    <div class="event-info-grid">
                        <div class="info-item">
                            <span class="info-icon">📅</span>
                            <span>${this.formatDate(event.dateObj)}</span>
                        </div>
                        <div class="info-item">
                            <span class="info-icon">🕐</span>
                            <span>${event.startTime} - ${event.endTime}</span>
                        </div>
                        <div class="info-item">
                            <span class="info-icon">📍</span>
                            <span>${location}</span>
                        </div>
                        <div class="info-item">
                            <span class="info-icon">👤</span>
                            <span>${organizer}</span>
                        </div>
                    </div>

                    <div class="event-description">
                        <h3>${t('event_description')}</h3>
                        <p>${description}</p>
                    </div>

                    ${!event.isPast ? `
                        <div class="event-registration">
                            <h3>${t('event_registration')}</h3>
                            <div class="registration-bar">
                                <div class="registration-progress" style="width: ${registeredPercent}%"></div>
                            </div>
                            <p class="registration-text">
                                ${t('event_registered')}: ${event.registered} / ${event.capacity}
                                (${registeredPercent}%)
                            </p>
                            <button class="btn btn-primary" data-action="register-event">
                                ${t('event_register')}
                            </button>
                        </div>
                    ` : `
                        <div class="event-completed">
                            <p class="event-status-completed">✓ ${t('event_completed')}</p>
                        </div>
                    `}
                </div>
            </div>
        `;

        modal.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    // Show all events for a specific day
    showDayEventsModal(dateStr) {
        const [year, month, day] = dateStr.split('-').map(Number);
        const date = new Date(year, month - 1, day);
        const eventsOnDay = this.getEventsForDate(date);

        const modal = document.getElementById('eventModal');
        if (!modal) return;

        const dayName = date.toLocaleDateString(currentLanguage === 'ru' ? 'ru-RU' : 'tg-TJ', { weekday: 'long' });
        const dayFull = this.formatDate(date);

        if (eventsOnDay.length === 0) {
            modal.innerHTML = `
                <div class="modal-content">
                    <button class="modal-close" data-action="close-modal" aria-label="Закрыть">&times;</button>
                    <div class="modal-body-simple">
                        <h2>${dayFull}</h2>
                        <div class="empty-day-modal">
                            <p>📅 ${t('no_events')}</p>
                        </div>
                    </div>
                </div>
            `;
            modal.classList.add('open');
            document.body.style.overflow = 'hidden';
            return;
        }

        // Sort events by time
        const sortedEvents = eventsOnDay.sort((a, b) => {
            const timeA = a.startTime.split(':').map(Number);
            const timeB = b.startTime.split(':').map(Number);
            return (timeA[0] * 60 + timeA[1]) - (timeB[0] * 60 + timeB[1]);
        });

        let html = `
            <div class="modal-content day-events-modal">
                <button class="modal-close" data-action="close-modal" aria-label="Закрыть">&times;</button>
                <div class="modal-body-simple">
                    <h2>${dayFull}</h2>
                    <div class="day-events-list">
        `;

        sortedEvents.forEach(event => {
            const isRu = currentLanguage === 'ru';
            const title = isRu ? event.title_ru : event.title_tj;
            const location = isRu ? event.location_ru : event.location_tj;
            const description = isRu ? event.description_ru : event.description_tj;

            html += `
                <div class="day-event-card" data-event-id="${event.id}">
                    <div class="event-card-header">
                        <div class="event-time-badge">
                            <span class="time">${event.startTime}</span>
                            <span class="time-end">- ${event.endTime}</span>
                        </div>
                        <span class="event-category-badge" style="background-color: ${event.color}">
                            ${this.getCategoryName(event.category)}
                        </span>
                    </div>
                    <div class="event-card-body">
                        <h3>${title}</h3>
                        <p class="event-location">📍 ${location}</p>
                        <p class="event-desc">${description.substring(0, 100)}...</p>
                        <button class="btn btn-small" onclick="calendar.showEventDetails(${event.id})" style="margin-top: 8px;">
                            ${t('event_details') || 'Подробнее'}
                        </button>
                    </div>
                </div>
            `;
        });

        html += `
                    </div>
                </div>
            </div>
        `;

        modal.innerHTML = html;
        modal.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    registerForEvent() {
        if (!this.selectedEvent) return;

        if (this.selectedEvent.registered < this.selectedEvent.capacity) {
            this.selectedEvent.registered++;

            // Show confirmation
            const btn = document.querySelector('[data-action="register-event"]');
            const originalText = btn.textContent;
            btn.textContent = t('event_registered_success');
            btn.disabled = true;

            setTimeout(() => {
                this.showEventDetails(this.selectedEvent.id);
            }, 1000);
        }
    }

    closeModal() {
        const modal = document.getElementById('eventModal');
        if (modal) {
            modal.classList.remove('open');
        }
        document.body.style.overflow = '';
    }

    openCreateEventModal() {
        alert(t('event_create_soon')); // Placeholder for now
    }

    getCategoryName(category) {
        const categories = {
            'conference': t('event_cat_conference') || 'Конференция',
            'exhibition': t('event_cat_exhibition') || 'Выставка',
            'webinar': t('event_cat_webinar') || 'Вебинар',
            'workshop': t('event_cat_workshop') || 'Мастер-класс',
            'excursion': t('event_cat_excursion') || 'Экскурсия',
            'forum': t('event_cat_forum') || 'Форум',
            'meetup': t('event_cat_meetup') || 'Встреча'
        };
        return categories[category] || category;
    }

    formatDate(date) {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        return date.toLocaleDateString(currentLanguage === 'ru' ? 'ru-RU' : 'tg-TJ', options);
    }

    formatDateShort(date) {
        const options = { month: '2-digit', day: '2-digit' };
        return date.toLocaleDateString('en-US', options);
    }

    getMonthName(month) {
        const months = {
            ru: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
                 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'],
            tj: ['Январ', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
                 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь']
        };
        const lang = currentLanguage === 'ru' ? 'ru' : 'tj';
        return months[lang][month];
    }

    renderCalendarView() {
        const monthName = this.getMonthName(this.currentMonth);
        const daysInMonth = this.getDaysInMonth(this.currentMonth, this.currentYear);
        const firstDay = this.getFirstDayOfMonth(this.currentMonth, this.currentYear);
        const eventsThisMonth = this.getEventsForMonth(this.currentMonth, this.currentYear);

        let html = `
            <div class="calendar-header">
                <button class="nav-btn" data-action="prev-month" aria-label="Предыдущий месяц">←</button>
                <h2 class="calendar-month">${monthName} ${this.currentYear}</h2>
                <button class="nav-btn" data-action="next-month" aria-label="Следующий месяц">→</button>
                <button class="btn btn-small" data-action="today">${t('event_today')}</button>
            </div>

            <div class="calendar-weekdays">
                <div class="weekday">${t('cal_mon')}</div>
                <div class="weekday">${t('cal_tue')}</div>
                <div class="weekday">${t('cal_wed')}</div>
                <div class="weekday">${t('cal_thu')}</div>
                <div class="weekday">${t('cal_fri')}</div>
                <div class="weekday">${t('cal_sat')}</div>
                <div class="weekday">${t('cal_sun')}</div>
            </div>

            <div class="calendar-grid">
        `;

        // Empty cells before first day
        for (let i = 0; i < firstDay; i++) {
            html += '<div class="calendar-day empty"></div>';
        }

        // Days of month
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(this.currentYear, this.currentMonth, day);
            const eventsOnDay = this.getEventsForDate(date);
            const isToday = this.isToday(date);
            const dateStr = `${this.currentYear}-${String(this.currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

            html += `
                <div class="calendar-day ${isToday ? 'today' : ''} ${eventsOnDay.length > 0 ? 'has-events' : ''}" 
                     data-date="${dateStr}"
                     data-action="show-day-events">
                    <div class="day-number">${day}</div>
                    <div class="day-events">
            `;

            // Show max 3 events
            eventsOnDay.slice(0, 3).forEach(event => {
                const eventTitle = currentLanguage === 'ru' ? event.title_ru : event.title_tj;
                html += `
                    <div class="event-dot" 
                         style="background-color: ${event.color}" 
                         data-event-id="${event.id}"
                         title="${eventTitle}"
                    ></div>
                `;
            });

            if (eventsOnDay.length > 3) {
                html += `<span class="more-events">+${eventsOnDay.length - 3}</span>`;
            }

            html += `
                    </div>
                </div>
            `;
        }

        html += '</div>';

        return html;
    }

    renderListView() {
        const filteredEvents = this.getFilteredEvents();

        if (filteredEvents.length === 0) {
            return `
                <div class="empty-state">
                    <p>${t('no_events')}</p>
                </div>
            `;
        }

        let html = '<div class="events-list-view">';

        // Group by date
        const grouped = {};
        filteredEvents.forEach(event => {
            const dateStr = this.formatDate(event.dateObj);
            if (!grouped[dateStr]) {
                grouped[dateStr] = [];
            }
            grouped[dateStr].push(event);
        });

        Object.entries(grouped).forEach(([dateStr, events]) => {
            html += `<div class="events-date-group"><h3 class="date-group-title">${dateStr}</h3>`;

            events.forEach(event => {
                const title = currentLanguage === 'ru' ? event.title_ru : event.title_tj;
                const location = currentLanguage === 'ru' ? event.location_ru : event.location_tj;

                html += `
                    <div class="event-list-item" data-event-id="${event.id}">
                        <div class="event-item-time">
                            <span class="event-time">${event.startTime}</span>
                        </div>
                        <div class="event-item-content">
                            <h4 class="event-item-title">${title}</h4>
                            <p class="event-item-location">📍 ${location}</p>
                            <span class="event-item-category" style="background-color: ${event.color}">
                                ${this.getCategoryName(event.category)}
                            </span>
                        </div>
                    </div>
                `;
            });

            html += '</div>';
        });

        html += '</div>';
        return html;
    }

    isToday(date) {
        const today = new Date();
        return date.getDate() === today.getDate() &&
               date.getMonth() === today.getMonth() &&
               date.getFullYear() === today.getFullYear();
    }

    // Additional event filtering and utility methods
    getEventsForWeek(date) {
        const startOfWeek = new Date(date);
        startOfWeek.setDate(date.getDate() - date.getDay() + 1);
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        return this.getFilteredEvents().filter(event => {
            return event.dateObj >= startOfWeek && event.dateObj <= endOfWeek;
        });
    }

    getWeekDays(date) {
        const days = [];
        const startOfWeek = new Date(date);
        startOfWeek.setDate(date.getDate() - date.getDay() + 1);
        for (let i = 0; i < 7; i++) {
            const day = new Date(startOfWeek);
            day.setDate(startOfWeek.getDate() + i);
            days.push(day);
        }
        return days;
    }

    renderWeekView() {
        const weekDays = this.getWeekDays(this.currentDate);
        const startDay = weekDays[0];
        const weekStart = this.formatDate(startDay);
        const weekEnd = this.formatDate(weekDays[6]);

        let html = `
            <div class="calendar-header">
                <button class="nav-btn" data-action="prev-week" aria-label="Предыдущая неделя">←</button>
                <h2 class="calendar-month">${weekStart} - ${weekEnd}</h2>
                <button class="nav-btn" data-action="next-week" aria-label="Следующая неделя">→</button>
                <button class="btn btn-small" data-action="today">${t('event_today')}</button>
            </div>

            <div class="week-view">
        `;

        weekDays.forEach(day => {
            const dayName = day.toLocaleDateString(currentLanguage === 'ru' ? 'ru-RU' : 'tg-TJ', { weekday: 'short' });
            const dayNum = day.getDate();
            const eventsOnDay = this.getEventsForDate(day);
            const isToday = this.isToday(day);

            html += `
                <div class="week-day ${isToday ? 'today' : ''}">
                    <div class="week-day-header">
                        <div class="week-day-name">${dayName}</div>
                        <div class="week-day-number">${dayNum}</div>
                    </div>
                    <div class="week-day-events">
            `;

            eventsOnDay.forEach(event => {
                const title = currentLanguage === 'ru' ? event.title_ru : event.title_tj;
                html += `
                    <div class="week-event" style="background-color: ${event.color}" data-event-id="${event.id}" title="${title}">
                        <div class="week-event-time">${event.startTime}</div>
                        <div class="week-event-title">${title.substring(0, 20)}...</div>
                    </div>
                `;
            });

            html += `
                    </div>
                </div>
            `;
        });

        html += '</div>';
        return html;
    }

    renderDayView() {
        const dayName = this.currentDate.toLocaleDateString(currentLanguage === 'ru' ? 'ru-RU' : 'tg-TJ', { weekday: 'long' });
        const dayNum = this.currentDate.getDate();
        const monthYear = this.currentDate.toLocaleDateString(currentLanguage === 'ru' ? 'ru-RU' : 'tg-TJ', { month: 'long', year: 'numeric' });
        const eventsOnDay = this.getEventsForDate(this.currentDate);

        let html = `
            <div class="calendar-header">
                <button class="nav-btn" data-action="prev-day" aria-label="Предыдущий день">←</button>
                <h2 class="calendar-month">${dayName}, ${dayNum} ${monthYear}</h2>
                <button class="nav-btn" data-action="next-day" aria-label="Следующий день">→</button>
                <button class="btn btn-small" data-action="today">${t('event_today')}</button>
            </div>

            <div class="day-view">
        `;

        if (eventsOnDay.length === 0) {
            html += `<div class="empty-day"><p>${t('no_events')}</p></div>`;
        } else {
            eventsOnDay.sort((a, b) => {
                const timeA = a.startTime.split(':').map(Number);
                const timeB = b.startTime.split(':').map(Number);
                return (timeA[0] * 60 + timeA[1]) - (timeB[0] * 60 + timeB[1]);
            });

            eventsOnDay.forEach(event => {
                const title = currentLanguage === 'ru' ? event.title_ru : event.title_tj;
                const location = currentLanguage === 'ru' ? event.location_ru : event.location_tj;

                html += `
                    <div class="day-event-item" data-event-id="${event.id}">
                        <div class="day-event-time">${event.startTime} - ${event.endTime}</div>
                        <div class="day-event-content">
                            <h4>${title}</h4>
                            <p>📍 ${location}</p>
                            <span class="event-category-badge" style="background-color: ${event.color}">
                                ${this.getCategoryName(event.category)}
                            </span>
                        </div>
                    </div>
                `;
            });
        }

        html += '</div>';
        return html;
    }

    render() {
        const container = document.getElementById('eventsContainer');
        if (!container) return;

        let html = `
            <div class="calendar-controls">
                <div class="view-switcher">
                    <button class="view-btn ${this.view === 'month' ? 'active' : ''}" data-action="change-view" data-view="month">
                        📅 ${t('view_month')}
                    </button>
                    <button class="view-btn ${this.view === 'week' ? 'active' : ''}" data-action="change-view" data-view="week">
                        🗓 ${t('view_week')}
                    </button>
                    <button class="view-btn ${this.view === 'day' ? 'active' : ''}" data-action="change-view" data-view="day">
                        📄 ${t('view_day')}
                    </button>
                    <button class="view-btn ${this.view === 'list' ? 'active' : ''}" data-action="change-view" data-view="list">
                        📋 ${t('view_list')}
                    </button>
                </div>

                <div class="filters">
                    <select class="filter-select" data-filter="category">
                        <option value="all">${t('filter_all_categories')}</option>
                        <option value="conference">${t('event_cat_conference')}</option>
                        <option value="exhibition">${t('event_cat_exhibition')}</option>
                        <option value="webinar">${t('event_cat_webinar')}</option>
                        <option value="workshop">${t('event_cat_workshop')}</option>
                        <option value="forum">${t('event_cat_forum')}</option>
                        <option value="excursion">${t('event_cat_excursion')}</option>
                        <option value="meetup">${t('event_cat_meetup')}</option>
                    </select>

                    <select class="filter-select" data-filter="status">
                        <option value="upcoming">${t('events_upcoming')}</option>
                        <option value="past">${t('events_past')}</option>
                        <option value="all">${t('filter_all')}</option>
                    </select>
                </div>

                <button class="btn btn-primary" data-action="create-event">+ ${t('event_create')}</button>
            </div>
        `;

        // Add view content
        if (this.view === 'month') {
            html += this.renderCalendarView();
        } else if (this.view === 'list') {
            html += this.renderListView();
        } else if (this.view === 'week') {
            html += this.renderWeekView();
        } else if (this.view === 'day') {
            html += this.renderDayView();
        }

        container.innerHTML = html;

        // Update select values
        const categorySelect = container.querySelector('[data-filter="category"]');
        const statusSelect = container.querySelector('[data-filter="status"]');
        if (categorySelect) categorySelect.value = this.filterCategory;
        if (statusSelect) statusSelect.value = this.filterStatus;

        // Add filter listeners
        container.querySelectorAll('[data-filter]').forEach(select => {
            select.addEventListener('change', (e) => {
                if (e.target.dataset.filter === 'category') {
                    this.filterByCategory(e.target.value);
                } else if (e.target.dataset.filter === 'status') {
                    this.filterByStatus(e.target.value);
                }
            });
        });
    }
}

// Initialize calendar on page load
let calendar = null;

document.addEventListener('DOMContentLoaded', function() {
    const container = document.getElementById('eventsContainer');
    if (container) {
        calendar = new EventsCalendar();
    }
});
