import express from 'express';
import * as db from './database.js';
import { parseObjectId } from './database.js';
import { renderError } from './renderHelpers.js';
import { uploadSingleImage, deleteImage } from './imageStorage.js';
import { COURSE_YEARS, SEMESTERS, validateSubject, validateTest } from './validation.js';

const router = express.Router();

const SUBJECT_NOT_FOUND_MESSAGE = 'La asignatura solicitada no existe o ya ha sido eliminada.';
const TEST_NOT_FOUND_MESSAGE = 'El simulacro solicitado no existe o ya ha sido eliminado.';
const INTERNAL_SERVER_ERROR_MESSAGE = 'Se ha producido un error interno en el servidor. Por favor, inténtalo de nuevo más tarde.';

/**
 * Sends a standardized JSON error response for AJAX endpoints.
 *
 * @param {import('express').Response} res - Express response object.
 * @param {number} status - HTTP status code.
 * @param {string} message - User-facing error message.
 */
function sendJsonError(res, status, message) {
    return res.status(status).json({ errors: [message] });
}

/**
 * Logs an unexpected server error and sends a standardized 500 JSON response for AJAX endpoints.
 *
 * @param {import('express').Response} res - Express response object.
 * @param {Error} error - Caught error to log.
 * @param {string} [message=INTERNAL_SERVER_ERROR_MESSAGE] - User-facing error message.
 */
function sendJsonServerError(res, error, message = INTERNAL_SERVER_ERROR_MESSAGE) {
    console.error(error);
    return sendJsonError(res, 500, message);
}

/**
 * Renders the 404 error page shown when the requested subject does not exist.
 *
 * @param {import('express').Response} res - Express response object.
 */
function renderSubjectNotFound(res) {
    return renderError(res, {
        pageTitle: 'Asignatura no encontrada',
        title: 'No se encontró la asignatura',
        messages: [SUBJECT_NOT_FOUND_MESSAGE],
        buttonUrl: '/',
        buttonText: 'Volver al inicio'
    }, 404);
}

/**
 * Loads the requested subject from MongoDB and attaches it to the request object.
 *
 * @param {import('express').Request} req - Express request object.
 * @returns {Promise<Object|null>} The found subject document, or null when missing/invalid.
 */
async function loadSubject(req) {
    const parsedId = parseObjectId(req.params.id);
    const subject = parsedId ? await db.getSubject(parsedId) : null;

    if (!subject) {
        return null;
    }

    req.subjectId = parsedId;
    req.subject = subject;
    return subject;
}

/**
 * Loads the requested test from MongoDB, verifies it belongs to the given subject,
 * and attaches it to the request object.
 *
 * @param {import('express').Request} req - Express request object.
 * @param {Object} subject - Loaded parent subject document.
 * @returns {Promise<Object|null>} The found test document, or null when missing/mismatched.
 */
async function loadTest(req, subject) {
    const parsedTestId = parseObjectId(req.params.testId);
    const test = parsedTestId ? await db.getTest(parsedTestId) : null;

    if (!test || test.subjectId?.toString() !== subject._id.toString()) {
        return null;
    }

    req.testId = parsedTestId;
    req.test = test;
    return test;
}

/**
 * Creates middleware to ensure the requested subject exists before proceeding.
 * Supports both HTML page responses and JSON responses for AJAX endpoints.
 *
 * @param {{ json?: boolean }} [options] - Response format options.
 * @returns {import('express').RequestHandler} Express middleware.
 */
function createRequireSubject({ json = false } = {}) {
    return async function (req, res, next) {
        try {
            const subject = await loadSubject(req);

            if (!subject) {
                // AJAX routes answer with a JSON error for the modal, normal pages show the 404 page
                if (json) {
                    return sendJsonError(res, 404, SUBJECT_NOT_FOUND_MESSAGE);
                } else {
                    return renderSubjectNotFound(res);
                }
            }

            return next();
        } catch (error) {
            if (json) {
                return sendJsonServerError(res, error);
            } else {
                return next(error);
            }
        }
    };
}

const requireSubject = createRequireSubject();
const requireSubjectJson = createRequireSubject({ json: true });

/**
 * Renders a Mustache view or partial into an HTML string so it can be sent inside a JSON payload.
 *
 * @param {import('express').Response} res - Express response object.
 * @param {string} view - View or partial path relative to the views directory.
 * @param {Object} data - Template context object.
 * @returns {Promise<string>} The rendered HTML fragment.
 */
function renderViewHtml(res, view, data) {
    return new Promise((resolve, reject) => {
        res.render(view, data, (error, html) => {
            if (error) {
                return reject(error);
            }
            return resolve(html);
        });
    });
}

/**
 * Ensures both the parent subject and the test exist (and match) for AJAX endpoints,
 * reusing loadSubject and loadTest to avoid duplicating lookup logic.
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 */
async function requireTestJson(req, res, next) {
    try {
        const subject = await loadSubject(req);
        if (!subject) {
            return sendJsonError(res, 404, SUBJECT_NOT_FOUND_MESSAGE);
        }

        const test = await loadTest(req, subject);
        if (!test) {
            return sendJsonError(res, 404, TEST_NOT_FOUND_MESSAGE);
        }

        return next();
    } catch (error) {
        return sendJsonServerError(res, error);
    }
}

// Reads and cleans the subject filter params from req.query (used in GET / and GET /subjects/page)
function parseSubjectFilters(query) {
    const search = typeof query.search === 'string' ? query.search.trim() : '';
    const rawCourse = query.courseYear || query.course || '';
    const requestedCourse = typeof rawCourse === 'string' ? rawCourse.trim() : '';
    const courseYear = COURSE_YEARS.includes(requestedCourse) ? requestedCourse : '';
    const requestedSemester = typeof query.semester === 'string' ? query.semester.trim() : '';
    const semester = SEMESTERS.includes(requestedSemester) ? requestedSemester : '';

    return { search, courseYear, semester };
}

/**
 * Builds the course filter links used by the home page buttons and the navbar dropdown.
 * Every link keeps the current search text and the selected course is marked as active.
 *
 * @param {string} [search=''] - Current search text.
 * @param {string} [activeCourse=''] - Selected course year ('' means all courses).
 * @returns {Array<{ courseYear: string, label: string, url: string, isActive: boolean }>}
 */
function buildCourseLinks(search = '', activeCourse = '') {
    return ['', ...COURSE_YEARS].map((courseYear) => {
        const params = new URLSearchParams();
        if (courseYear) params.set('course', courseYear);
        if (search) params.set('search', search);
        const queryString = params.toString();

        return {
            courseYear,
            label: courseYear ? `${courseYear}º` : 'Todos los cursos',
            url: queryString ? `/?${queryString}` : '/',
            isActive: courseYear === activeCourse
        };
    });
}

// The navbar of every page shows the course links; the home page replaces them to keep the search text
const defaultCourseLinks = buildCourseLinks();
router.use((req, res, next) => {
    res.locals.courseLinks = defaultCourseLinks;
    next();
});

// Main route (Home)
/**
 * GET /
 * Renders the index page with optional filtering by course year and search term.
 */
router.get('/', async (req, res, next) => {
    try {
        const { page = 1 } = req.query;
        const { search: cleanSearch, courseYear: cleanCourse } = parseSubjectFilters(req.query);

        const { items, totalItems, totalPages, currentPage } = await db.getSubjects({
            page,
            search: cleanSearch,
            courseYear: cleanCourse
        });

        const hasMore = currentPage < totalPages;

        let emptyMessage = 'No se han encontrado asignaturas';
        if (cleanSearch) {
            emptyMessage = `No hay asignaturas que coincidan con '${cleanSearch}'`;
        } else if (cleanCourse) {
            emptyMessage = `No hay asignaturas que coincidan con el curso ${cleanCourse}º`;
        }

        res.render('index', {
            subjects: items,
            hasSubjects: items.length > 0,
            search: cleanSearch,
            course: cleanCourse,
            courseLinks: buildCourseLinks(cleanSearch, cleanCourse),
            hasFilters: Boolean(cleanSearch || cleanCourse),
            emptyMessage,
            totalItems,
            totalPages,
            currentPage,
            hasMore
        });
    } catch (error) {
        next(error);
    }
});


// Redirect explicit /index.html
router.get('/index.html', (req, res) => {
    res.redirect('/');
});

// Options of the form selects; DIFFICULTY_OPTIONS also gives the label and badge of each test
const COURSE_OPTIONS = COURSE_YEARS.map((value) => ({ value, label: `${value}º Curso` }));
const SEMESTER_OPTIONS = [
    { value: '1', label: 'Primer cuatrimestre' },
    { value: '2', label: 'Segundo cuatrimestre' }
];
const DIFFICULTY_OPTIONS = [
    { value: 'easy', label: 'Fácil', badgeClass: 'bg-success' },
    { value: 'medium', label: 'Intermedio', badgeClass: 'bg-warning text-dark' },
    { value: 'hard', label: 'Difícil', badgeClass: 'bg-danger' }
];

/**
 * Marks which option is selected so Mustache can render a <select> with a loop.
 *
 * @param {Array<{ value: string, label: string }>} options - Options of the select.
 * @param {string|number|undefined} selectedValue - Value currently stored in MongoDB.
 * @returns {Array<Object>} The same options with an isSelected flag.
 */
function buildOptions(options, selectedValue) {
    return options.map((option) => ({ ...option, isSelected: option.value === String(selectedValue) }));
}

/**
 * Renders the shared subject form for creating or editing a subject.
 *
 * @param {import('express').Response} res - Express response object.
 * @param {Object} [subject={}] - Subject values to display in the form.
 * @param {boolean} [isEdit=false] - Whether the form is editing an existing subject.
 */
function renderSubjectForm(res, subject = {}, isEdit = false) {
    return res.render('subject-form', {
        pageTitle: isEdit ? 'Editar asignatura' : 'Nueva asignatura',
        formAction: isEdit ? `/subjects/${subject._id}/edit` : '/subjects/new',
        isEdit,
        subject,
        courseOptions: buildOptions(COURSE_OPTIONS, subject.courseYear),
        semesterOptions: buildOptions(SEMESTER_OPTIONS, subject.semester)
    });
}

/** Render the form used to create a subject. */
router.get(['/subject-form', '/subject-form.html'], (req, res) => {
    return renderSubjectForm(res);
});

/**
 * GET /subjects/available-name?name=...&excludeId=...
 * Tells if a subject name is free, used by the form to check it while the user types.
 * It must be declared before /subjects/:id, otherwise Express takes "available-name" as an id.
 */
router.get('/subjects/available-name', async (req, res) => {
    try {
        const { name = '', excludeId = '' } = req.query; //we get the name and excludeId from the query parameters
        const existingSubject = await db.getSubjectByName(String(name), excludeId || null); //consult the db to see if the name is already used, excluding the subject we are editing if any
        return res.json({ available: !existingSubject });//return true if the name is available, false if it's already used
    } catch (error) {
        return sendJsonServerError(res, error, 'No se pudo comprobar el nombre de la asignatura.');
    }
});

// GET /subjects/page: returns the next page of subject cards as HTML inside JSON for infinite scroll
// Declared before /subjects/:id so Express does not treat "page" as an id
router.get('/subjects/page', async (req, res) => {
    try {
        const requestedPage = Number(req.query.page) || 1;
        const { search, courseYear, semester } = parseSubjectFilters(req.query);

        const { items, totalItems, totalPages, currentPage } = await db.getSubjects({
            page: requestedPage,
            search,
            courseYear,
            semester
        });

        // If there are no results or we passed the last page, stop loading
        if (totalItems === 0 || requestedPage > totalPages) {
            return res.json({ html: '', hasMore: false });
        }

        const html = await renderViewHtml(res, 'subject-cards-fragment', { subjects: items });
        return res.json({ html, hasMore: currentPage < totalPages });
    } catch (error) {
        return sendJsonServerError(res, error, 'No se pudieron cargar más asignaturas.');
    }
});

/** Render the shared subject form with the existing values for editing. */
router.get('/subjects/:id/edit', requireSubject, (req, res) => {
    return renderSubjectForm(res, req.subject, true);
});


/**
 * Handles both creating and updating a subject.
 * Validates the submitted form data, saves the subject to the database,
 * and answers with json: { redirectUrl } if it was saved or { errors } if not.
 * @param {*} req 
 * @param {*} res 
 * @returns 
 */
async function saveSubject(req, res) {
    const subjectId = req.params.id || null;
    const isEdit = Boolean(subjectId);
    const uploadedFilename = req.file?.filename;
    let saved = false;

    try {
        const currentSubject = isEdit ? await db.getSubject(subjectId) : null;
        if (isEdit && !currentSubject) {
            await deleteImage(uploadedFilename);
            return sendJsonError(res, 404, SUBJECT_NOT_FOUND_MESSAGE);
        }

        const { isValid, errors } = await validateSubject(req.body, req.file, {//we use the function validateSubject to check
            isEdit,
            subjectId
        });
        if (!isValid) {
            await deleteImage(uploadedFilename);
            return res.status(400).json({ errors }); //status 400: return a json with the error messages if the validation fails
        }

        const shouldRemoveImage = isEdit && !uploadedFilename && req.body.removeImage === 'true';

        const subjectFields = {
            name: req.body.name.trim(),
            description: req.body.description.trim(),
            courseYear: String(req.body.courseYear),
            semester: String(req.body.semester)
        };

        if (uploadedFilename) {
            subjectFields.image = uploadedFilename;
        } else if (shouldRemoveImage) {
            subjectFields.image = '';
        }

        let savedSubjectId = subjectId;
        if (isEdit) {
            await db.updateSubject(subjectId, subjectFields);
            saved = true;

            const replacedImage = uploadedFilename && currentSubject.image && currentSubject.image !== uploadedFilename;
            if (replacedImage || (shouldRemoveImage && currentSubject.image)) {
                await deleteImage(currentSubject.image);
            }
        } else {
            savedSubjectId = (await db.addSubject(subjectFields)).toString();
            saved = true;
        }

        return res.json({ redirectUrl: `/subjects/${savedSubjectId}` });
    } catch (error) {
        if (!saved) {
            await deleteImage(uploadedFilename);
        }
        return sendJsonServerError(res, error);
    }
}

// Save a new subject after validating all submitted fields on the server.
router.post('/subjects/new', uploadSingleImage('image'), saveSubject);

// Save an edited subject through the same validation and response flow as creation. 
router.post(
    '/subjects/:id/edit',
    uploadSingleImage('image'),
    saveSubject
);


/**
 * Adds the labels, badge style and form options that the test-item partial needs.
 *
 * @param {Object} test - The test document from MongoDB.
 * @param {string} subjectId - The parent subject's ID string.
 * @returns {Object} The formatted test object for rendering.
 */
function formatTest(test, subjectId) {
    const testId = test._id.toString();
    const difficulty = DIFFICULTY_OPTIONS.find((option) => option.value === test.difficulty)
        ?? { label: test.difficulty, badgeClass: 'bg-secondary' };

    return {
        ...test,
        _id: testId,
        subjectId,
        difficultyLabel: difficulty.label,
        difficultyBadgeClass: difficulty.badgeClass,
        durationText: `${test.duration} min`,
        difficultyOptions: buildOptions(DIFFICULTY_OPTIONS, test.difficulty),
        fieldPrefix: `edit-${testId}-`
    };
}

/**
 * GET /subjects/:id
 * Renders the detail page for a specific subject by its ID.
 * If the subject is not found, renders an error page with a 404 status.
 */
router.get('/subjects/:id', requireSubject, async (req, res, next) => {
    try {
        const rawTests = await db.getTestsBySubjectId(req.subject._id);
        const tests = (rawTests || []).map((test) => formatTest(test, req.subject._id.toString()));
        res.render('detail', {
            pageTitle: req.subject.name,
            subject: req.subject,
            tests,
            hasTests: tests.length > 0,
            difficultyOptions: buildOptions(DIFFICULTY_OPTIONS, 'medium'),
            fieldPrefix: 'create-'
        });
    } catch (error) {
        next(error);
    }
});

/**
 * GET /subjects/:id/tests/available-title
 * Checks whether a test title is available within a subject (used by live AJAX validation).
 * Query parameters:
 * - title: Proposed test title to check.
 * - excludeId: Optional test ID to exclude from duplicate check during inline edits.
 */
router.get('/subjects/:id/tests/available-title', requireSubjectJson, async (req, res) => {
    try {
        const cleanTitle = typeof req.query.title === 'string' ? req.query.title.trim() : '';
        const excludeId = typeof req.query.excludeId === 'string' ? req.query.excludeId.trim() : null;

        if (!cleanTitle) {
            return res.json({ available: false });
        }

        const existingTest = await db.getTestByTitle(cleanTitle, req.subjectId, excludeId || null);
        return res.json({ available: !existingTest });
    } catch (error) {
        return sendJsonServerError(res, error, 'No se pudo comprobar la disponibilidad del título del simulacro.');
    }
});

/**
 * Shared AJAX handler for creating and updating a test.
 * Validates the submitted form data, persists the test in MongoDB,
 * and returns a JSON payload containing the rendered test-item partial or validation errors.
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 */
async function saveTest(req, res) {
    const isEdit = Boolean(req.test);

    try {
        const testData = {
            title: req.body.title,
            description: req.body.description,
            difficulty: req.body.difficulty,
            duration: req.body.duration
        };

        const { isValid, errors } = await validateTest(testData, req.subjectId, {
            isEdit,
            testId: req.testId || null
        });

        if (!isValid) {
            return res.status(400).json({ errors });
        }

        let savedTest;
        if (isEdit) {
            savedTest = await db.updateTest(req.testId, testData);
            if (!savedTest) {
                return sendJsonError(res, 404, TEST_NOT_FOUND_MESSAGE);
            }
        } else {
            const insertedId = await db.addTest(req.subjectId, testData);
            savedTest = await db.getTest(insertedId);
        }

        const formattedTest = formatTest(savedTest, req.subjectId.toString());
        const html = await renderViewHtml(res, 'test-item-fragment', formattedTest);

        return res.status(200).json({ html });
    } catch (error) {
        return sendJsonServerError(res, error);
    }
}

/**
 * POST /subjects/:id/tests/new
 * Creates a new test linked to the specified subject and responds with JSON for AJAX.
 */
router.post('/subjects/:id/tests/new', requireSubjectJson, saveTest);


/**
 * POST /subjects/:id/tests/:testId/edit
 * Updates an existing test inline and responds with the updated rendered partial in JSON.
 */
router.post('/subjects/:id/tests/:testId/edit', requireTestJson, saveTest);


/**
 * POST /subjects/:id/tests/:testId/delete
 * Deletes a test from the database via AJAX after verifying that both the parent subject
 * and the test exist and that the test belongs to this subject.
 */
router.post('/subjects/:id/tests/:testId/delete', requireTestJson, async (req, res) => {
    try {
        const deleted = await db.deleteTest(req.testId);
        if (!deleted) {
            return sendJsonError(res, 404, TEST_NOT_FOUND_MESSAGE);
        }

        return res.status(200).json({ deleted: true });
    } catch (error) {
        return sendJsonServerError(res, error);
    }
});

// POST /subjects/:id/delete: deletes the subject, its tests and its image, answering JSON for AJAX
router.post('/subjects/:id/delete', requireSubjectJson, async (req, res) => {
    try {
        const deletedSubject = await db.deleteSubject(req.subjectId);
        if (!deletedSubject) {
            return sendJsonError(res, 404, SUBJECT_NOT_FOUND_MESSAGE);
        }

        await db.deleteTestsBySubjectId(req.subjectId);
        await deleteImage(deletedSubject.image);

        return res.status(200).json({ redirectUrl: '/' });
    } catch (error) {
        return sendJsonServerError(res, error);
    }
});
export default router;
