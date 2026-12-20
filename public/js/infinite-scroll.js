// Infinite scroll for the home page using IntersectionObserver and AJAX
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
                // innerHTML += adds the new cards at the end of the grid, like in the "Cargar más" example of the notes
                subjectsGrid.innerHTML += data.html;
            }

            currentPage += 1;
            hasMore = Boolean(data.hasMore);

            if (!hasMore) {
                observer.disconnect();
            } else {
                // the observer only notifies changes: if the end of the grid is still on screen it would not
                // notify again, so we watch it again and it notifies once with its current state
                observer.unobserve(scrollSentinel);
                observer.observe(scrollSentinel);
            }
        } catch {
            showErrorModal('No se pudo conectar con el servidor al cargar más asignaturas.');
            observer.disconnect();
        } finally {
            isLoading = false;
            scrollSpinner.classList.add('d-none');
        }
    }

    // Load the next page shortly before the sentinel reaches the bottom of the screen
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
