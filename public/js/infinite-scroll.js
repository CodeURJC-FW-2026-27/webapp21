// Infinite scroll for the home page subjects catalog using IntersectionObserver and AJAX
import { showErrorModal } from './ui.js';

const subjectsGrid = document.getElementById('subjectsGrid');
const scrollSpinner = document.getElementById('scrollSpinner');
const scrollSentinel = document.getElementById('scrollSentinel');

if (subjectsGrid && scrollSpinner && scrollSentinel) {
    let currentPage = Number(subjectsGrid.dataset.currentPage) || 1;
    let hasMore = subjectsGrid.dataset.hasMore === 'true';
    let isLoading = false;

    const activeSearch = subjectsGrid.dataset.search || '';
    const activeCourse = subjectsGrid.dataset.course || '';

    async function loadMoreSubjects() {
        // Avoid launching duplicate requests while one is already in flight or when no pages remain
        if (isLoading || !hasMore) {
            return;
        }

        isLoading = true;
        scrollSpinner.classList.remove('d-none');

        try {
            const params = new URLSearchParams({
                page: currentPage + 1
            });
            if (activeSearch) {
                params.set('search', activeSearch);
            }
            if (activeCourse) {
                params.set('courseYear', activeCourse);
            }

            const response = await fetch(`/subjects/page?${params.toString()}`);
            const data = await response.json();

            if (!response.ok) {
                showErrorModal(data.errors || ['No se pudieron cargar más asignaturas.']);
                observer.disconnect();
                return;
            }

            if (data.html) {
                subjectsGrid.insertAdjacentHTML('beforeend', data.html);
            }

            currentPage += 1;
            hasMore = Boolean(data.hasMore);

            if (!hasMore) {
                observer.disconnect();
            }
        } catch {
            showErrorModal('No se pudo conectar con el servidor al cargar más asignaturas.');
            observer.disconnect();
        } finally {
            isLoading = false;
            scrollSpinner.classList.add('d-none');
        }
    }

    // Trigger loading slightly before the sentinel enters the viewport
    const observer = new IntersectionObserver(
        (entries) => {
            if (entries[0].isIntersecting) {
                loadMoreSubjects();
            }
        },
        { rootMargin: '200px' }
    );

    if (hasMore) {
        observer.observe(scrollSentinel);
    }
}
