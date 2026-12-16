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
    if (form.dataset.validationAttached === 'true') {
        return;
    }
    form.dataset.validationAttached = 'true';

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
 * Shared AJAX submission helper for both creating and editing a test form.
 * Runs client + AJAX validations, shows the button spinner, sends URL-encoded data,
 * and shows the error modal on failure without clearing user input.
 *
 * @param {HTMLFormElement} form - Submitted create or inline-edit test form.
 * @param {Object} options - Submission options.
 * @param {string} options.subjectId - Parent subject ID.
 * @param {string|null} [options.excludeId=null] - Test ID to exclude from title check when editing.
 * @param {Function} options.onSuccess - Callback executed with the JSON response data on success.
 */
async function submitTestForm(form, { subjectId, excludeId = null, onSuccess }) {
    if (form.dataset.submitting === 'true') {
        return;
    }

    const submitButton = form.querySelector('button[type="submit"]');
    form.dataset.submitting = 'true';
    if (submitButton) {
        setLoading(submitButton, true);
    }

    try {
        const isValid = await validateTestForm(form, subjectId, excludeId);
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

        onSuccess(data);
    } finally {
        if (submitButton) {
            setLoading(submitButton, false);
        }
        form.dataset.submitting = 'false';
    }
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
    await submitTestForm(form, {
        subjectId: form.dataset.subjectId,
        onSuccess: (data) => {
            testsAccordion.insertAdjacentHTML('beforeend', data.html);
            updateEmptyState(testsAccordion, noTestsMessage);
            form.reset();
            clearFieldErrors(form);
        }
    });
}

/**
 * Switches a test item between read-only view and inline edit form.
 *
 * @param {HTMLElement} testItem - Accordion item representing the test.
 * @param {boolean} isEditing - True to open the inline form, false to restore the view.
 */
function toggleInlineEdit(testItem, isEditing) {
    const viewContainer = testItem.querySelector('.test-view');
    const editForm = testItem.querySelector('.test-edit-form');
    if (!viewContainer || !editForm) {
        return;
    }

    if (isEditing) {
        attachLiveValidation(editForm, editForm.dataset.subjectId, editForm.dataset.testId);
        viewContainer.classList.add('d-none');
        editForm.classList.remove('d-none');
        editForm.elements.namedItem('title')?.focus();
    } else {
        editForm.reset();
        clearFieldErrors(editForm);
        editForm.classList.add('d-none');
        viewContainer.classList.remove('d-none');
    }
}

/**
 * Replaces a test accordion item in the DOM with the freshly server-rendered HTML fragment.
 *
 * @param {HTMLElement} testItem - Existing test item element.
 * @param {string} html - Updated HTML string returned by the server.
 */
function replaceTestItemHtml(testItem, html) {
    const template = document.createElement('template');
    template.innerHTML = html.trim();
    const updatedItem = template.content.firstElementChild;

    if (updatedItem) {
        testItem.replaceWith(updatedItem);
    }
}

/**
 * Handles delegated click events inside the tests list (inline edit and cancel buttons).
 *
 * @param {MouseEvent} event - Click event captured on the tests container.
 */
function handleTestListClick(event) {
    const editButton = event.target.closest('.btn-edit-test');
    if (editButton) {
        const testItem = editButton.closest('.test-item');
        if (testItem) {
            toggleInlineEdit(testItem, true);
        }
        return;
    }

    const cancelButton = event.target.closest('.btn-cancel-edit');
    if (cancelButton) {
        const testItem = cancelButton.closest('.test-item');
        if (testItem) {
            toggleInlineEdit(testItem, false);
        }
    }
}

/**
 * Handles AJAX deletion of a test item, removing it from the DOM without reloading.
 *
 * @param {HTMLFormElement} deleteForm - Submitted delete form inside a test item.
 * @param {HTMLElement} testsAccordion - Container holding all test items.
 * @param {HTMLElement|null} noTestsMessage - Empty-state message element.
 */
async function handleDeleteTestSubmit(deleteForm, testsAccordion, noTestsMessage) {
    if (deleteForm.dataset.submitting === 'true') {
        return;
    }

    const testItem = deleteForm.closest('.test-item');
    const submitButton = deleteForm.querySelector('button[type="submit"]');

    deleteForm.dataset.submitting = 'true';
    if (submitButton) {
        setLoading(submitButton, true);
    }

    try {
        const { ok, data } = await sendForm(deleteForm.action, null, 'POST');
        if (!ok) {
            showErrorModal(data.errors);
            return;
        }

        if (testItem) {
            testItem.remove();
        }
        updateEmptyState(testsAccordion, noTestsMessage);
    } finally {
        if (submitButton && submitButton.isConnected) {
            setLoading(submitButton, false);
        }
        deleteForm.dataset.submitting = 'false';
    }
}

/**
 * Handles delegated form submissions inside the tests list (inline edit and delete forms).
 *
 * @param {SubmitEvent} event - Submit event captured on the tests container.
 * @param {HTMLElement} testsAccordion - Container holding all test items.
 * @param {HTMLElement|null} noTestsMessage - Empty-state message element.
 */
async function handleTestListSubmit(event, testsAccordion, noTestsMessage) {
    const editForm = event.target.closest('.test-edit-form');
    if (editForm) {
        event.preventDefault();
        const testItem = editForm.closest('.test-item');

        await submitTestForm(editForm, {
            subjectId: editForm.dataset.subjectId,
            excludeId: editForm.dataset.testId,
            onSuccess: (data) => {
                if (testItem) {
                    replaceTestItemHtml(testItem, data.html);
                }
            }
        });
        return;
    }

    const deleteForm = event.target.closest('.test-delete-form');
    if (deleteForm) {
        event.preventDefault();
        await handleDeleteTestSubmit(deleteForm, testsAccordion, noTestsMessage);
    }
}

/**
 * Initializes client-side validation and AJAX handlers on the subject detail page.
 */
function initDetailTests() {
    const testsAccordion = document.getElementById('testsAccordion');
    const noTestsMessage = document.getElementById('noTestsMessage');
    const createForm = document.getElementById('createTestForm');

    if (testsAccordion) {
        testsAccordion.addEventListener('click', handleTestListClick);
        testsAccordion.addEventListener('submit', (event) => {
            handleTestListSubmit(event, testsAccordion, noTestsMessage);
        });
    }

    if (testsAccordion && createForm) {
        attachLiveValidation(createForm, createForm.dataset.subjectId);
        createForm.addEventListener('submit', (event) => {
            handleCreateTestSubmit(event, testsAccordion, noTestsMessage);
        });
    }
}

initDetailTests();
