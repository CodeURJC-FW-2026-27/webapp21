// Client-side interactivity and AJAX operations for practice exams (tests) on the subject detail page.

import {
    showErrorModal,
    setLoading,
    sendForm,
    setFieldError,
    clearFieldErrors,
    debounce
} from './ui.js';
import {
    validateTestTitle,
    validateTestDescription,
    validateTestDifficulty,
    validateTestDuration
} from './validation.js';

const DUPLICATE_TITLE_ERROR = 'Ya existe un simulacro con ese título en esta asignatura.';
const TITLE_CHECK_DELAY_MS = 300;

const FIELD_VALIDATORS = {
    title: validateTestTitle,
    description: validateTestDescription,
    duration: validateTestDuration,
    difficulty: validateTestDifficulty
};

/**
 * Validates a single test form field using the shared client validation rules
 * and updates its Bootstrap validation feedback.
 *
 * @param {HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement} input - Form field to validate.
 * @returns {boolean} True if the field is valid, false otherwise.
 */
function validateTestField(input) {
    const validator = FIELD_VALIDATORS[input.name];
    if (!validator) {
        return true;
    }

    const errorMessage = validator(input.value);
    setFieldError(input, errorMessage);
    return errorMessage === '';
}

/**
 * Queries the server via AJAX to verify whether a test title is still available in the subject.
 *
 * @param {string} subjectId - Parent subject ID.
 * @param {string} title - Proposed test title.
 * @param {string|null} [excludeId=null] - Test ID to exclude from duplicate check during edits.
 * @returns {Promise<{ available: boolean, skipped: boolean }>} Availability result.
 */
async function checkTitleAvailability(subjectId, title, excludeId = null) {
    const params = new URLSearchParams({ title });
    if (excludeId) {
        params.set('excludeId', excludeId);
    }

    const url = `/subjects/${encodeURIComponent(subjectId)}/tests/available-title?${params.toString()}`;

    try {
        const response = await fetch(url);
        if (!response.ok) {
            return { available: true, skipped: true };
        }

        const data = await response.json();
        return { available: Boolean(data.available), skipped: false };
    } catch {
        // If the live check cannot reach the server, let form submission handle network errors via modal.
        return { available: true, skipped: true };
    }
}

/**
 * Validates title uniqueness via AJAX and displays the Bootstrap error beneath the title input when duplicated.
 * Ignores stale responses if the user continued typing while the request was in flight.
 *
 * @param {HTMLInputElement} titleInput - Title input element.
 * @param {string} subjectId - Parent subject ID.
 * @param {string|null} [excludeId=null] - Test ID to exclude when editing an existing test.
 * @returns {Promise<boolean>} True if available (or check skipped), false if duplicated.
 */
async function validateTitleUniqueness(titleInput, subjectId, excludeId = null) {
    const requestedTitle = titleInput.value.trim();
    if (!requestedTitle || validateTestTitle(requestedTitle) !== '') {
        return false;
    }

    const result = await checkTitleAvailability(subjectId, requestedTitle, excludeId);

    // Discard outdated response if the user modified the title while waiting.
    if (titleInput.value.trim() !== requestedTitle) {
        return true;
    }

    if (!result.skipped && !result.available) {
        setFieldError(titleInput, DUPLICATE_TITLE_ERROR);
        return false;
    }

    if (!result.skipped) {
        setFieldError(titleInput, '');
    }

    return true;
}

/**
 * Attaches real-time Bootstrap validation listeners to a test form,
 * including debounced AJAX duplicate title checking.
 *
 * @param {HTMLFormElement} form - Create or edit test form.
 * @param {string} subjectId - Parent subject ID.
 * @param {string|null} [excludeId=null] - Optional test ID to exclude when editing.
 */
function attachLiveValidation(form, subjectId, excludeId = null) {
    const titleInput = form.elements.namedItem('title');
    const descriptionInput = form.elements.namedItem('description');
    const durationInput = form.elements.namedItem('duration');
    const difficultyInput = form.elements.namedItem('difficulty');

    if (titleInput) {
        const debouncedTitleCheck = debounce(() => {
            validateTitleUniqueness(titleInput, subjectId, excludeId);
        }, TITLE_CHECK_DELAY_MS);

        titleInput.addEventListener('input', () => {
            const isLocallyValid = validateTestField(titleInput);
            if (isLocallyValid) {
                debouncedTitleCheck();
            }
        });
    }

    if (descriptionInput) {
        descriptionInput.addEventListener('input', () => validateTestField(descriptionInput));
    }

    if (durationInput) {
        durationInput.addEventListener('input', () => validateTestField(durationInput));
    }

    if (difficultyInput) {
        difficultyInput.addEventListener('change', () => validateTestField(difficultyInput));
    }
}

/**
 * Runs all client-side validations and awaits the AJAX duplicate title check before submitting a test form.
 *
 * @param {HTMLFormElement} form - Test form to validate.
 * @param {string} subjectId - Parent subject ID.
 * @param {string|null} [excludeId=null] - Optional test ID to exclude during edits.
 * @returns {Promise<boolean>} True if all fields and server title check pass.
 */
async function validateTestForm(form, subjectId, excludeId = null) {
    const fieldNames = ['title', 'description', 'duration', 'difficulty'];
    let allLocallyValid = true;

    for (const fieldName of fieldNames) {
        const field = form.elements.namedItem(fieldName);
        if (field && !validateTestField(field)) {
            allLocallyValid = false;
        }
    }

    const titleInput = form.elements.namedItem('title');
    let titleAvailable = true;
    if (titleInput && validateTestTitle(titleInput.value) === '') {
        titleAvailable = await validateTitleUniqueness(titleInput, subjectId, excludeId);
    }

    form.classList.add('was-validated');
    return allLocallyValid && titleAvailable && form.checkValidity();
}

/**
 * Toggles the visibility of the empty-state message based on the current number of tests in the list.
 *
 * @param {HTMLElement} testsAccordion - Container holding the test items.
 * @param {HTMLElement|null} noTestsMessage - Paragraph shown when there are no tests.
 */
function updateEmptyState(testsAccordion, noTestsMessage) {
    if (!noTestsMessage) {
        return;
    }

    const hasTests = testsAccordion.querySelectorAll('.test-item').length > 0;
    noTestsMessage.classList.toggle('d-none', hasTests);
}

/**
 * Handles AJAX submission of the create-test form without reloading the detail page.
 *
 * @param {SubmitEvent} event - Form submit event.
 * @param {HTMLElement} testsAccordion - Container where the rendered test item will be appended.
 * @param {HTMLElement|null} noTestsMessage - Empty-state message element.
 */
async function handleCreateTestSubmit(event, testsAccordion, noTestsMessage) {
    event.preventDefault();

    const form = event.currentTarget;
    if (form.dataset.submitting === 'true') {
        return;
    }

    const subjectId = form.dataset.subjectId;
    const submitButton = form.querySelector('button[type="submit"]');

    form.dataset.submitting = 'true';
    if (submitButton) {
        setLoading(submitButton, true);
    }

    try {
        const isValid = await validateTestForm(form, subjectId);
        if (!isValid) {
            form.querySelector(':invalid')?.focus();
            return;
        }

        // Send URL-encoded form data because test routes do not handle file uploads (no Multer).
        const body = new URLSearchParams(new FormData(form));
        const { ok, data } = await sendForm(form.action, body, 'POST');

        if (!ok) {
            showErrorModal(data.errors);
            return;
        }

        testsAccordion.insertAdjacentHTML('beforeend', data.html);
        updateEmptyState(testsAccordion, noTestsMessage);
        form.reset();
        clearFieldErrors(form);
    } finally {
        if (submitButton) {
            setLoading(submitButton, false);
        }
        form.dataset.submitting = 'false';
    }
}

/**
 * Initializes client-side validation and AJAX handlers on the subject detail page.
 */
function initDetailTests() {
    const testsAccordion = document.getElementById('testsAccordion');
    const noTestsMessage = document.getElementById('noTestsMessage');
    const createForm = document.getElementById('createTestForm');

    if (!testsAccordion || !createForm) {
        return;
    }

    attachLiveValidation(createForm, createForm.dataset.subjectId);
    createForm.addEventListener('submit', (event) => {
        handleCreateTestSubmit(event, testsAccordion, noTestsMessage);
    });
}

initDetailTests();
