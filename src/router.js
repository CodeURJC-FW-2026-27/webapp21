import express from 'express';
import * as db from './database.js';
import { parseObjectId } from './database.js';
import { renderSuccess, renderError } from './renderHelpers.js';
import { uploadSingleImage, deleteImage } from './imageStorage.js';
import { validateSubject, validateTest } from './validation.js';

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
 * Sends a standardized 404 JSON response when a subject is not found.
 *
 * @param {import('express').Response} res - Express response object.
 */
function sendSubjectNotFoundJson(res) {
    return sendJsonError(res, 404, SUBJECT_NOT_FOUND_MESSAGE);
}

/**
 * Sends a standardized 404 JSON response when a test is not found or does not belong to the subject.
 *
 * @param {import('express').Response} res - Express response object.
 */
function sendTestNotFoundJson(res) {
    return sendJsonError(res, 404, TEST_NOT_FOUND_MESSAGE);
}

/**
 * Helper to render a standardized 404 error page when a subject or test is not found.
 *
 * @param {import('express').Response} res - Express response object.
 * @param {string} pageTitle - Browser tab title.
 * @param {string} title - Main error heading.
 * @param {string} message - User-facing error message.
 * @param {string} [buttonUrl='/'] - Destination URL for the back button.
 * @param {string} [buttonText='Volver al inicio'] - Label for the back button.
 */
function renderNotFound(res, pageTitle, title, message, buttonUrl = '/', buttonText = 'Volver al inicio') {
    return renderError(res, {
        pageTitle,
        title,
        messages: [message],
        buttonUrl,
        buttonText
    }, 404);
}



/**
 * We use this helper to render a subject not found error page with a default back button to the home page.
 * So we dont duplicate a lot of code.
 * @param {*} res 
 * @param {*} buttonUrl 
 * @param {*} buttonText 
 * @returns 
 */
function renderSubjectNotFound(res, buttonUrl = '/', buttonText = 'Volver al inicio') {
    return renderNotFound(
        res,
        'Asignatura no encontrada',
        'No se encontró la asignatura',
        SUBJECT_NOT_FOUND_MESSAGE,
        buttonUrl,
        buttonText
    );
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
                if (json) {
                    return sendSubjectNotFoundJson(res);
                }
                await deleteImage(req.file?.filename);
                return renderSubjectNotFound(res);
            }

            return next();
        } catch (error) {
            if (json) {
                return sendJsonServerError(res, error);
            }
            await deleteImage(req.file?.filename);
            return next(error);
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
        const subject = req.subject || await loadSubject(req);
        if (!subject) {
            return sendSubjectNotFoundJson(res);
        }

        const test = await loadTest(req, subject);
        if (!test) {
            return sendTestNotFoundJson(res);
        }

        return next();
    } catch (error) {
        return sendJsonServerError(res, error);
    }
}

/**
 * Reads and cleans optional subject filter query parameters shared by GET / and GET /subjects/page.
 *
 * @param {Object} query - Express req.query object.
 * @returns {{ search: string, courseYear: string, semester: string }} Cleaned filter values.
 */
function parseSubjectFilters(query) {
    const search = typeof query.search === 'string' ? query.search.trim() : '';
    const rawCourse = query.courseYear ?? query.course ?? '';
    const requestedCourse = typeof rawCourse === 'string' ? rawCourse.trim() : '';
    const courseYear = ['1', '2', '3', '4'].includes(requestedCourse) ? requestedCourse : '';
    const requestedSemester = typeof query.semester === 'string' ? query.semester.trim() : '';
    const semester = ['1', '2'].includes(requestedSemester) ? requestedSemester : '';

    return {search,courseYear,semester};
}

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

        const buildPageURL = (targetPage) => {
            const params = new URLSearchParams();
            params.set('page', targetPage);
            if (cleanCourse) params.set('course', cleanCourse);
            if (cleanSearch) params.set('search', cleanSearch);
            return `/?${params.toString()}`;
        };

        const buildFilterURL = (targetCourse) => {
            const params = new URLSearchParams();
            if (targetCourse) params.set('course', targetCourse);
            if (cleanSearch) params.set('search', cleanSearch);
            const qs = params.toString();
            return qs ? `/?${qs}` : '/';
        };

        const pages = [];
        for (let i = 1; i <= totalPages; i++) {
            pages.push({
                number: i,
                active: i === currentPage,
                url: buildPageURL(i)
            });
        }

        const hasPrev = currentPage > 1;
        const hasNext = currentPage < totalPages;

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
            isCourse1: cleanCourse === '1',
            isCourse2: cleanCourse === '2',
            isCourse3: cleanCourse === '3',
            isCourse4: cleanCourse === '4',
            isAllCourses: !cleanCourse,
            urlCourseAll: buildFilterURL(''),
            urlCourse1: buildFilterURL('1'),
            urlCourse2: buildFilterURL('2'),
            urlCourse3: buildFilterURL('3'),
            urlCourse4: buildFilterURL('4'),
            hasFilters: Boolean(cleanSearch || cleanCourse),
            emptyMessage,
            totalItems,
            totalPages,
            currentPage,
            pages,
            hasPagination: totalPages > 1,
            prevUrl: hasPrev ? buildPageURL(currentPage - 1) : null,
            nextUrl: hasNext ? buildPageURL(currentPage + 1) : null,
            hasNext,
            hasPrev,
            hasMore: hasNext
        });
    } catch (error) {
        next(error);
    }
});


// Redirect explicit /index.html
router.get('/index.html', (req, res) => {
    res.redirect('/');
});

/**
 * Converts legacy course and semester labels to the numeric values used by the form.
 * @param {string|number|undefined} value - Existing value stored in MongoDB.
 * @param {number} maxValue - Largest allowed numeric option.
 * @param {Object<string, string>} aliases - Legacy text values mapped to their numeric options.
 * @returns {string} The matching numeric option, or an empty string when there is no match.
 */
function normaliseFormOption(value, maxValue, aliases) {
    const normalisedValue = String(value ?? '').trim().toLocaleLowerCase('es');
    const numericMatch = normalisedValue.match(/^([1-4])(?:st|nd|rd|th|\u00ba|\u00b0)?(?:\s+(?:year|curso|semester|cuatrimestre))?$/i);
    if (numericMatch && Number(numericMatch[1]) <= maxValue) {
        return numericMatch[1];
    }
    return aliases[normalisedValue] || '';
}

/**
 * Renders the shared subject form with its current mode, action and selected options.
 * @param {import('express').Response} res - Express response object.
 * @param {Object} subject - Subject values to display in the form.
 * @param {boolean} isEdit - Whether the form is editing an existing subject.
 * @returns {*} The Express render response.
 */
function renderSubjectForm(res, subject = {}, isEdit = false) {
    const courseYear = normaliseFormOption(subject.courseYear, 4, {
        primero: '1', segundo: '2', tercero: '3', cuarto: '4'
    });
    const semester = normaliseFormOption(subject.semester, 2, {
        primero: '1', segundo: '2', 'primer cuatrimestre': '1', 'segundo cuatrimestre': '2'
    });
    const subjectForForm = { ...subject, courseYear, semester };
    const subjectId = subject._id?.toString();

    return res.render('subject-form', {
        pageTitle: isEdit ? 'Editar asignatura' : 'Nueva asignatura',
        formAction: isEdit ? `/subjects/${subjectId}/edit` : '/subjects/new',
        isEdit,
        subject: subjectForForm,
        isCourse1: courseYear === '1',
        isCourse2: courseYear === '2',
        isCourse3: courseYear === '3',
        isCourse4: courseYear === '4',
        isSemester1: semester === '1',
        isSemester2: semester === '2'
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
    } catch (error) { //error control 
        console.error(error); 
        return res.status(500).json({
            errors: ['No se pudo comprobar el nombre de la asignatura.']
        });
    }
});

/**
 * GET /subjects/page?page=N&search=...&courseYear=...&semester=...
 * Returns the requested page of subject cards rendered as HTML inside a JSON response for infinite scroll.
 * Declared before /subjects/:id so Express does not treat "page" as a subject id.
 */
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

        // Stop loading if there are no results or the client asked beyond the last page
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
            return res.status(404).json({ //status 404: return a json with the error message if the subject does not exist
                errors: ['La asignatura solicitada no existe o ya ha sido eliminada.']
            });
        }

        const { isValid, errors } = await validateSubject(req.body, req.file, {//we use the function validateSubject to check
            isEdit,
            subjectId
        });
        if (!isValid) {
            await deleteImage(uploadedFilename);
            return res.status(400).json({ errors }); //status 400: return a json with the error messages if the validation fails
        }

        const subjectFields = {
            name: req.body.name.trim(),
            description: req.body.description.trim(),
            courseYear: String(req.body.courseYear),
            semester: String(req.body.semester),
            //the 3 dots operator is used to conditionally add the image field only if a new image was uploaded
            ...(uploadedFilename ? { image: uploadedFilename } : {})
        };

        let savedSubjectId = subjectId;
        if (isEdit) {
            await db.updateSubject(subjectId, subjectFields);
            saved = true;

            if (uploadedFilename && currentSubject.image && currentSubject.image !== uploadedFilename) {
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
        console.error(error);
        return res.status(500).json({ //status 500: return a json with the error message if there was an unexpected server error
            errors: ['Se ha producido un error interno en el servidor. Por favor, inténtalo de nuevo más tarde.']
        });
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
 * Normalises supported English and Spanish difficulty values.
 * @param {string} difficulty - The stored difficulty value.
 * @returns {'easy'|'medium'|'hard'|null} The canonical value, or null if unsupported.
 */
function normaliseDifficulty(difficulty) {
    const rawDifficulty = String(difficulty || '').trim().toLowerCase();

    if (['easy', 'fácil', 'facil'].includes(rawDifficulty)) return 'easy';
    if (['medium', 'intermedio', 'medio'].includes(rawDifficulty)) return 'medium';
    if (['hard', 'difícil', 'dificil'].includes(rawDifficulty)) return 'hard';

    return null;
}

/**
 * Formats a test entity with user-facing labels and badge styles.
 * @param {Object} test - The test document from MongoDB.
 * @param {string} subjectId - The parent subject's ID string.
 * @returns {Object} The formatted test object for rendering.
 */
function formatTest(test, subjectId) {
    const difficulty = normaliseDifficulty(test.difficulty);
    let difficultyLabel = test.difficulty || '';
    let difficultyBadgeClass = 'bg-secondary';

    if (difficulty === 'easy') {
        difficultyLabel = 'Fácil';
        difficultyBadgeClass = 'bg-success';
    } else if (difficulty === 'medium') {
        difficultyLabel = 'Intermedio';
        difficultyBadgeClass = 'bg-warning text-dark';
    } else if (difficulty === 'hard') {
        difficultyLabel = 'Difícil';
        difficultyBadgeClass = 'bg-danger';
    }

    const testId = test._id.toString();

    return {
        ...test,
        _id: testId,
        subjectId,
        difficultyLabel,
        difficultyBadgeClass,
        durationText: test.duration != null ? `${test.duration} min` : '',
        isEasy: difficulty === 'easy',
        isMedium: difficulty === 'medium',
        isHard: difficulty === 'hard',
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
            isMedium: true,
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
                return sendTestNotFoundJson(res);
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
            return sendTestNotFoundJson(res);
        }

        return res.status(200).json({ deleted: true });
    } catch (error) {
        return sendJsonServerError(res, error);
    }
});

/**
 * POST /subjects/:id/delete
 * Deletes the subject, its separately stored tests, and its uploaded image.
 * Returns a 404 message page when the subject ID is invalid or no subject exists.
 */
router.post('/subjects/:id/delete', requireSubject, async (req, res, next) => {
    try {
        const deletedSubject = await db.deleteSubject(req.subjectId);
        if (!deletedSubject) {
            return renderSubjectNotFound(res);
        }

        await db.deleteTestsBySubjectId(req.subjectId);
        await deleteImage(deletedSubject.image);

        return renderSuccess(res, {
            pageTitle: 'Asignatura eliminada',
            title: 'Asignatura eliminada',
            messages: ['La asignatura se ha eliminado correctamente.'],
            buttonUrl: '/',
            buttonText: 'Ir a la página principal'
        });
    } catch (error) {
        return next(error);
    }
});
export default router;
