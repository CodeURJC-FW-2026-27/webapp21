// client-side logic of the subject form, the same logic is used for creating and editing a subject
import { setFieldError, sendForm, debounce, setLoading, showErrorModal } from './ui.js';
import { initImagePicker } from './image-picker.js';
import {
    validateSubjectName,
    validateSubjectDescription,
    validateCourseYear,
    validateSemester,
    validateImageFile
} from './validation.js';

const form = document.getElementById('subject-form');

//the subject id is empty when we are creating, so if it's not empty we are editing
const subjectId = form.dataset.subjectId;
const isEdit = subjectId !== '';

// enable image preview, remove button and drag-and-drop on the cover image field
initImagePicker(form, {isEdit});

const nameInput = document.getElementById('name');
const submitButton = form.querySelector('button[type="submit"]');

// the other fields, each one with the function that returns its error message ('' if valid)
const fields = [
    {
        input: document.getElementById('description'),
        getError: (input) => validateSubjectDescription(input.value)
    },
    {
        input: document.getElementById('courseYear'),
        getError: (input) => validateCourseYear(input.value)
    },
    {
        input: document.getElementById('semester'),
        getError: (input) => validateSemester(input.value)
    },
    {
        // the image is only required when creating
        input: document.getElementById('image'),
        getError: (input) => validateImageFile(input.files[0], !isEdit)
    }
];

// with this function we check the name (if is valid and if is available)
async function checkName() {
    let message = validateSubjectName(nameInput.value);

    if (!message) {
        const name = encodeURIComponent(nameInput.value.trim());// encodeURIComponent keeps characters like & or # from breaking the url
        // excludeId makes the subject we are editing not count as a duplicate of itself
        const { ok, data } = await sendForm(`/subjects/available-name?name=${name}&excludeId=${subjectId}`, null, 'GET');

        // if this check fails we do not block the user, the server checks the name again when saving
        if (ok && !data.available) {
            message = 'Ya existe una asignatura con ese nombre.';
        }
    }

    setFieldError(nameInput, message);
}

// we check one field and show its error below it
function checkField(field) {
    setFieldError(field.input, field.getError(field.input));
}

// we check all the fields and return true if the form is valid
async function validateForm() {
    await checkName();
    fields.forEach(checkField);
    return form.checkValidity();
}

// we send the form with fetch, so the page does not reload and the user does not lose the data
async function saveSubject() {
    // FormData directly because the form has a file
    const formData = new FormData(form);
    const { ok, data } = await sendForm(form.action, formData);

    if (ok) { //error control 
        window.location = data.redirectUrl;
    } else {
        showErrorModal(data.errors);
        setLoading(submitButton, false);
    }
}

form.addEventListener('submit', async (event) => {
    // we always stop the classic sending, the form is sent with fetch
    event.preventDefault();

    // we mark the form so bootstrap shows the validation styles
    form.classList.add('was-validated');

    // the spinner also disables the button, so the user cannot send the form twice
    setLoading(submitButton, true);

    if (await validateForm()) {
        await saveSubject();
    } else {
        setLoading(submitButton, false);
    }
});

// the name is checked while the user types, waiting a bit so we do not ask the server on every key
nameInput.addEventListener('input', debounce(checkName, 300));

// the other fields are checked after the first try to save, while the user fixes them
for (const field of fields) {
    for (const eventName of ['input', 'change']) {
        field.input.addEventListener(eventName, () => {
            if (form.classList.contains('was-validated')) {
                checkField(field);
            }
        });
    }
}
