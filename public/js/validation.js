// shared client-side validation rules used across all forms of the web
// every function returns an error message string if invalid, or '' if the field is valid
// this matches the exact same rules we check on the server in src/validation.js

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB, same limit as multer in src/imageStorage.js

// ===================================================
// SUBJECT / ASIGNATURA VALIDATION RULES (PRIMARY ENTITY)
// ===================================================

/**
 * we use this function to validate the subject name before sending or while typing
 * @param {string} value  text from the subject name input
 * @returns {string} error message or empty string if valid
 */
export function validateSubjectName(value) {
    const name = String(value || '').trim();

    // name cannot be empty
    if (!name) {
        return 'El nombre de la asignatura es obligatorio.';
    }

    // first character must be an uppercase letter (works with Spanish accents like Á, É, Ñ)
    if (!/^\p{Lu}/u.test(name)) {
        return 'El nombre de la asignatura debe comenzar con una letra mayúscula.';
    }

    // max 100 characters
    if (name.length > 100) {
        return 'El nombre de la asignatura no puede superar los 100 caracteres.';
    }

    return ''; //we return an empty string when the field is valid, so we can use it directly in setFieldError
}

/**
 * we use this function to validate the subject description length
 * @param {string} value text from the subject description textarea
 * @returns {string} error message or empty string if valid
 */
export function validateSubjectDescription(value) {
    const description = String(value || '').trim();

    if (!description) {
        return 'La descripción de la asignatura es obligatoria.';
    }

    // description must be between 20 and 1000 characters
    if (description.length < 20 || description.length > 1000) {
        return 'La descripción debe tener entre 20 y 1000 caracteres.';
    }

    return '';
}

/**
 * we use this function to validate the selected course year (1 to 4)
 * @param {string} value selected value from the courseYear select
 * @returns {string} error message or empty string if valid
 */
export function validateCourseYear(value) {
    const courseYear = String(value || '').trim();
    const validCourses = ['1', '2', '3', '4'];

    if (!validCourses.includes(courseYear)) {
        return 'El curso académico debe ser 1, 2, 3 o 4.';
    }

    return '';
}

/**
 * we use this function to validate the selected semester (1 or 2)
 * @param {string} value selected value from the semester select
 * @returns {string} error message or empty string if valid
 */
export function validateSemester(value) {
    const semester = String(value || '').trim();
    const validSemesters = ['1', '2'];

    if (!validSemesters.includes(semester)) {
        return 'El cuatrimestre debe ser 1 o 2.';
    }

    return '';
}

/**
 * we use this function to validate the cover image file (needed especially for drag and drop,
 * because the html accept attribute is ignored when dropping a file)
 * @param {File|null|undefined} file selected or dropped file
 * @param {boolean} [isRequired=false] true when creating a new subject, false when editing
 * @returns {string} error message or empty string if valid
 */
export function validateImageFile(file, isRequired = false) {
    // if no file was selected, it is only an error when the image is required
    if (!file) {
        if (isRequired) {
            return 'La imagen de portada es obligatoria.';
        }
        return '';
    }

    // check that the file mime type is one of the allowed image formats
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        return 'Solo se permiten archivos de imagen (PNG, JPG, JPEG, GIF, WEBP).';
    }

    // check that the file does not exceed 5 MB
    if (file.size > MAX_IMAGE_SIZE) {
        return 'El archivo supera el tamaño máximo permitido de 5 MB.';
    }

    return '';
}

// ===================================================
// TEST/ SIMULACRO VALIDATION RULES (SECONDARY ENTITY)
// ===================================================

/**
 * we use this function to validate the test title length
 * @param {string} value text from the test title input
 * @returns {string} error message or empty string if valid
 */
export function validateTestTitle(value) {
    const title = String(value || '').trim();

    if (!title) {
        return 'El título del simulacro es obligatorio.';
    }

    if (title.length < 3 || title.length > 100) {
        return 'El título del simulacro debe tener entre 3 y 100 caracteres.';
    }

    return '';
}

/**
 * we use this function to validate the test description length
 * @param {string} value text from the test description textarea
 * @returns {string} error message or empty string if valid
 */
export function validateTestDescription(value) {
    const description = String(value || '').trim();

    if (!description) {
        return 'La descripción del simulacro es obligatoria.';
    }

    if (description.length < 20 || description.length > 500) {
        return 'La descripción debe tener entre 20 y 500 caracteres.';
    }

    return '';
}

/**
 * we use this function to validate the test difficulty option
 * @param {string} value selected difficulty (easy, medium or hard)
 * @returns {string} error message or empty string if valid
 */
export function validateTestDifficulty(value) {
    const difficulty = String(value || '').trim().toLowerCase();
    const validDifficulties = ['easy', 'medium', 'hard'];

    if (!validDifficulties.includes(difficulty)) {
        return 'La dificultad debe ser Fácil, Intermedio o Difícil.';
    }

    return '';
}

/**
 * we use this function to validate that test duration is an integer between 15 and 240 minutes
 * @param {string|number} value value from the duration input
 * @returns {string} error message or empty string if valid
 */
export function validateTestDuration(value) {
    const raw = String(value ?? '').trim();
    const duration = Number(raw);

    if (raw === '' || !Number.isInteger(duration) || duration < 15 || duration > 240) {
        return 'La duración debe ser un número entero entre 15 y 240 minutos.';
    }

    return '';
}
