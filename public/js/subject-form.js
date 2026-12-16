// client-side logic of the subject form, the same logic is used for creating and editing a subject
import { setFieldError } from './ui.js';
import {
    validateSubjectName,
    validateSubjectDescription,
    validateCourseYear,
    validateSemester,
    validateImageFile
} from './validation.js';

const form = document.getElementById('subject-form');

//the subject id is empty when we are creating, so if it's not empty we are editing
const isEdit = form.dataset.subjectId !== '';

// each field with the function that returns its error message ('' if valid)
const fields = [
    {
        input: document.getElementById('name'),
        getError: (input) => validateSubjectName(input.value)
    },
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

// we check one field and show its error below it
function validateField(field) {
    setFieldError(field.input, field.getError(field.input));
}

// we check all the fields and return true if the form is valid
function validateForm() {
    for (const field of fields) {
        validateField(field);
    }
    return form.checkValidity();
}

form.addEventListener('submit', (event) => {
    // we mark the form so bootstrap shows the validation styles
    form.classList.add('was-validated');

    // if there are errors we stop the sending and the user fixes them
    if (!validateForm()) {
        event.preventDefault();
    }
});

// after the first try to save, we update the error of each field while the user fixes it
for (const field of fields) {
    for (const eventName of ['input', 'change']) {
        field.input.addEventListener(eventName, () => {
            if (form.classList.contains('was-validated')) {
                validateField(field);
            }
        });
    }
}
