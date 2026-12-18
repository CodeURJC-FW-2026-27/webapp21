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

const testsList = document.getElementById('testsAccordion');
const noTestsMessage = document.getElementById('noTestsMessage');
const createForm = document.getElementById('createTestForm');

// each field name with the function that returns its error message ('' if valid)
const validators = {
    title: validateTestTitle,
    description: validateTestDescription,
    duration: validateTestDuration,
    difficulty: validateTestDifficulty
};

// we check one field and show its error below it
function checkField(input) {
    setFieldError(input, validators[input.name](input.value));
}

// we ask the server if the title is already used by another test of this subject
async function checkTitle(input) {
    // we only ask the server if the title is correct
    if (validateTestTitle(input.value)) {
        return;
    }

    // input.form is the form of this input, dataset reads its data-subject-id and data-test-id attributes
    // the create form has no testId, the edit form uses it so the test is not a duplicate of itself
    const { subjectId, testId = '' } = input.form.dataset;
    // encodeURIComponent keeps characters like & or # from breaking the url
    const title = encodeURIComponent(input.value.trim());
    const url = `/subjects/${subjectId}/tests/available-title?title=${title}&excludeId=${testId}`;
    const { ok, data } = await sendForm(url, null, 'GET');

    // if this check fails we do not block the user, the server checks the title again when saving
    if (ok && !data.available) {
        setFieldError(input, 'Ya existe un simulacro con ese título en esta asignatura.');
    }
}

const checkTitleLater = debounce(checkTitle, 300);

// the fields are checked while the user types, one listener is enough for all of them
function handleInput(event) {
    checkField(event.target);
    if (event.target.name === 'title') {
        checkTitleLater(event.target);
    }
}

// we check all the fields and return true if the form is valid
async function validateForm(form) {
    // querySelectorAll finds every field inside this form and we check them one by one
    //with this line we check all the fields and show their errors in just one line
    form.querySelectorAll('input, textarea, select').forEach(checkField);

    // form.elements.title is the field of this form with name="title"
    await checkTitle(form.elements.title);
    // checkValidity returns false if any field has an error
    return form.checkValidity();
}

// we send the create or edit form and return the html of the saved test (null if it was not saved)
async function saveTest(form) {
    // querySelector returns the first element inside the form that matches the css selector
    const button = form.querySelector('button[type="submit"]');
    let html = null;

    // the spinner also disables the button, so the user cannot send the form twice
    setLoading(button, true);
    // was-validated is the bootstrap class that shows the validation styles
    form.classList.add('was-validated');

    if (await validateForm(form)) {
        // URLSearchParams because there is no file, these routes do not use multer
        const { ok, data } = await sendForm(form.action, new URLSearchParams(new FormData(form)));

        if (ok) {
            html = data.html;
        } else {
            showErrorModal(data.errors);
        }
    }

    setLoading(button, false);
    return html;
}

// we delete the test in the server and then we remove it from the page
async function deleteTest(form) {
    const button = form.querySelector('button[type="submit"]');
    setLoading(button, true);

    const { ok, data } = await sendForm(form.action);

    if (ok) {
        // closest goes up from the form to the test that contains it 
        form.closest('.test-item').remove(); //remove allows as to quit the element from the page without reloading it
        // if there are no tests left we show the message again
        // with a second value, toggle adds d-none when it is true and removes it when it is false
        noTestsMessage.classList.toggle('d-none', testsList.querySelector('.test-item') !== null);
    } else {
        showErrorModal(data.errors);
        setLoading(button, false);
    }
}

createForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const html = await saveTest(createForm);

    if (html) {
        // the server sends the html of the new test, innerHTML += adds it at the end of the list
        testsList.innerHTML += html;

        noTestsMessage.classList.add('d-none');
        createForm.reset();
        clearFieldErrors(createForm);
    }
});

createForm.addEventListener('input', handleInput);

// the listeners of the tests are on the list, so they also work with the tests added later
testsList.addEventListener('input', handleInput);

testsList.addEventListener('submit', async (event) => {
    event.preventDefault();
    // event.target is the form that was sent, contains tells us if it is a delete or an edit form
    const form = event.target;

    if (form.classList.contains('test-delete-form')) {
        await deleteTest(form);
    } else {
        const testItem = form.closest('.test-item');
        const html = await saveTest(form);
        if (html) {
            // outerHTML replaces the whole test, including its own tag
            testItem.outerHTML = html;
        }
    }
});

// "Editar" and "Cancelar" change between the test and its edit form
testsList.addEventListener('click', (event) => {
    // the click can be on the icon inside the button, closest finds the button (edit or cancel)
    const button = event.target.closest('.btn-edit-test, .btn-cancel-edit');
    if (!button) {
        return;
    }

    const testItem = button.closest('.test-item');
    const editForm = testItem.querySelector('.test-edit-form');

    // when cancelling we undo the changes and clear the errors
    if (button.classList.contains('btn-cancel-edit')) {
        editForm.reset();
        clearFieldErrors(editForm);
    }

    testItem.querySelector('.test-view').classList.toggle('d-none');
    editForm.classList.toggle('d-none');
});
