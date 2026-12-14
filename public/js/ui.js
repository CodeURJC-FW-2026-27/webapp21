// shared client-side ui helpers used across all pages of the web


/**
 * we use this function to show one or more error messages inside the bootstrap #errorModal
 * @param {string|string[]} messages  a single error message or an array of error messages
 */
export function showErrorModal(messages) {
    // if we only get a single string, we put it inside an array so we can always loop over it
    let errorList = [messages];
    if (Array.isArray(messages)) {
        errorList = messages;
    }

    // we clear any old errors from the modal list before adding the new ones
    const listElement = document.getElementById('errorModalList');
    listElement.textContent = '';

    // we create one <li> per error using textContent so user text cannot inject html
    for (const message of errorList) {
        const item = document.createElement('li');
        item.textContent = message;
        listElement.appendChild(item);
    }

    // we get the bootstrap modal instance and show it on screen
    const modalElement = document.getElementById('errorModal');
    const modal = bootstrap.Modal.getOrCreateInstance(modalElement);
    modal.show();
}

/**
 * we use this function to open the bootstrap #confirmModal with a question
 * it returns a promise that resolves to true if the user clicks "Aceptar", or false if they cancel or close it
 * @param {string} message - question to show inside the modal
 * @returns {Promise<boolean>}
 */
export function confirmAction(message) {
    const modalElement = document.getElementById('confirmModal');
    const messageElement = document.getElementById('confirmModalMessage');
    const acceptButton = document.getElementById('confirmModalAccept');

    // we write the question text inside the modal and prepare the bootstrap modal
    messageElement.textContent = message;
    const modal = bootstrap.Modal.getOrCreateInstance(modalElement);

    return new Promise((resolve) => {
        // starts as false so if the user closes or cancels the modal, it resolves to false
        let confirmed = false;

        // if the user clicks "Aceptar", we mark confirmed as true and close the modal
        function onAccept() {
            confirmed = true;
            modal.hide();
        }

        // when the modal finishes closing, we clean up the click listener and return the result
        function onHidden() {
            acceptButton.removeEventListener('click', onAccept);
            resolve(confirmed);
        }

        // we use { once: true } so listeners do not pile up if we open the modal more than once
        acceptButton.addEventListener('click', onAccept, { once: true });
        modalElement.addEventListener('hidden.bs.modal', onHidden, { once: true });
        modal.show();
    });
}

/**
 * we use this function to show or hide a bootstrap spinner inside a button while an ajax request runs
 * @param {HTMLButtonElement} button - button we want to update
 * @param {boolean} isLoading - true to show spinner and disable button, false to restore it
 */
export function setLoading(button, isLoading) {
    if (isLoading) {
        // we save the original button html in dataset so we can put it back when the request finishes
        button.dataset.originalHtml = button.innerHTML;
        button.disabled = true;
        button.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Procesando...';
    } else {
        // we restore the original button content and enable it again
        if (button.dataset.originalHtml) {
            button.innerHTML = button.dataset.originalHtml;
        }
        button.disabled = false;
    }
}

/**
 * we use this function to send ajax requests with fetch and read the json response
 * use FormData when the form has files (like subject image) and new URLSearchParams(formData) when it has no files
 * @param {string} url - server route to call
 * @param {FormData|URLSearchParams|null} [body=null] - data to send in the request body
 * @param {string} [method='POST'] - http method
 * @returns {Promise<{ ok: boolean, data: Object }>}
 */
export async function sendForm(url, body = null, method = 'POST') {
    try {
        // we only attach the body if one was passed (for example POST requests)
        const options = { method };
        if (body) {
            options.body = body;
        }

        // we send the request in the background and parse the json returned by the server
        const response = await fetch(url, options);
        const data = await response.json();

        // if the server returned an error status without an errors array, we add a default message
        if (!response.ok && !data.errors) {
            data.errors = ['Ha ocurrido un error en el servidor.'];
        }

        return { ok: response.ok, data };
    } catch {
        // if the network fails or the server crashes and does not return json, we return a clean error
        return {
            ok: false,
            data: { errors: ['No se pudo conectar con el servidor. Inténtalo de nuevo.'] }
        };
    }
}

/**
 * we use this function to show or clear a bootstrap validation error right below a form field
 * @param {HTMLElement} input - form field (input, textarea or select)
 * @param {string} message - error text to display, or empty string '' to clear the error
 */
export function setFieldError(input, message) {
    // we look for the .invalid-feedback div inside the same container as the input
    const feedback = input.parentElement.querySelector('.invalid-feedback');

    if (message) {
        // setCustomValidity marks the field invalid for html validation, and is-invalid shows the red bootstrap style
        input.setCustomValidity(message);
        input.classList.add('is-invalid');
        if (feedback) {
            feedback.textContent = message;
        }
    } else {
        // we clear the custom error and remove the red bootstrap style
        input.setCustomValidity('');
        input.classList.remove('is-invalid');
        if (feedback) {
            feedback.textContent = '';
        }
    }
}

/**
 * we use this function to remove bootstrap validation styles and error messages from all fields in a form
 * @param {HTMLFormElement} form - form to clean
 */
export function clearFieldErrors(form) {
    // remove the form-level bootstrap class and reset every input, textarea and select
    form.classList.remove('was-validated');
    const fields = form.querySelectorAll('input, textarea, select');
    for (const field of fields) {
        setFieldError(field, '');
    }
}

/**
 * we use this function to wait a bit after the user stops typing before calling fn
 * this prevents sending one ajax request to the server on every single key press
 * @param {Function} fn - function we want to delay
 * @param {number} [delayMs=300] - wait time in milliseconds
 * @returns {Function}
 */
export function debounce(fn, delayMs = 300) {
    let timeoutId;
    return function (...args) {
        // each time the user types, we cancel the previous timer and start a new one
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => fn(...args), delayMs);
    };
}
