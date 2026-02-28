// ========== УПРАВЛЕНИЕ ОТЗЫВАМИ ==========

// Загрузка опубликованных отзывов
async function loadPublishedReviews() {
    try {
        const response = await fetch(`${CONFIG.API_URL}/api/reviews/published`);
        const reviews = await response.json();
        
        const reviewsList = document.querySelector('.reviews-list');
        if (!reviewsList) return;
        
        if (reviews.length === 0) {
            reviewsList.innerHTML = '<p class="no-reviews">Пока нет опубликованных отзывов. Будьте первым!</p>';
            return;
        }
        
        let html = '<h3>Опубликованные отзывы</h3>';
        
        reviews.forEach(review => {
            const stars = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
            const categoryClass = review.category === 'work-review' ? 'work-review' : 'suggestion';
            const categoryText = review.category === 'work-review' ? 'Отзыв о работе' : 'Предложение';
            
            html += `
                <div class="review-item">
                    <div class="review-header">
                        <div class="review-author">${escapeHtml(review.name)}</div>
                        <div class="review-rating">${stars}</div>
                        <div class="review-date">${review.date}</div>
                    </div>
                    <div class="review-category-badge ${categoryClass}">${categoryText}</div>
                    <p class="review-text">${escapeHtml(review.text)}</p>
                </div>
            `;
        });
        
        reviewsList.innerHTML = html;
    } catch (error) {
        console.error('Ошибка загрузки отзывов:', error);
    }
}

// Защита от XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Отправка нового отзыва
async function submitReview(formData) {
    const statusDiv = document.getElementById('reviewFormStatus');
    
    try {
        const response = await fetch(`${CONFIG.API_URL}/api/reviews`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            showStatus(statusDiv, '✅ Спасибо! Отзыв отправлен на модерацию.', 'success');
            return true;
        } else {
            throw new Error(result.error || 'Ошибка отправки');
        }
    } catch (error) {
        showStatus(statusDiv, '❌ Ошибка: ' + error.message, 'error');
        return false;
    }
}

// Вспомогательная функция для показа статуса
function showStatus(element, message, type) {
    if (element) {
        element.textContent = message;
        element.className = 'form-status ' + type;
        element.style.display = 'block';
        
        setTimeout(() => {
            element.style.display = 'none';
        }, 5000);
    }
}

// Инициализация формы отзывов
function initReviewForm() {
    const form = document.getElementById('reviewForm');
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Собираем данные
        const formData = {
            name: document.getElementById('reviewName')?.value || 'Анонимно',
            category: document.getElementById('reviewCategory')?.value,
            rating: document.querySelector('input[name="rating"]:checked')?.value || 0,
            text: document.getElementById('reviewText')?.value,
            date: new Date().toLocaleDateString('ru-RU')
        };
        
        // Валидация
        if (!formData.category) {
            showStatus(document.getElementById('reviewFormStatus'), 
                      'Пожалуйста, выберите тип отзыва', 'error');
            return;
        }
        
        if (!formData.text.trim()) {
            showStatus(document.getElementById('reviewFormStatus'), 
                      'Напишите текст отзыва', 'error');
            return;
        }
        
        // Блокируем кнопку
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Отправка...';
        submitBtn.disabled = true;
        
        // Отправляем
        const success = await submitReview(formData);
        
        if (success) {
            form.reset();
            // Сбрасываем звезды
            document.querySelectorAll('input[name="rating"]').forEach(r => r.checked = false);
        }
        
        // Разблокируем кнопку
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    });
}

// Загружаем отзывы при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    loadPublishedReviews();
    initReviewForm();
});