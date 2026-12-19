// Image preview, remove button and drag-and-drop for the subject form
import { setFieldError } from './ui.js';
import { validateImageFile } from './validation.js';

export function initImagePicker(form, isEdit = false) {
    const imageInput = document.getElementById('image');
    const dropZone = document.getElementById('imageDropZone');
    const previewContainer = document.getElementById('imagePreviewContainer');
    const previewImg = document.getElementById('imagePreview');
    const removeButton = document.getElementById('removeImageBtn');
    const removeImageInput = document.getElementById('removeImage');

    if (!imageInput || !dropZone || !previewContainer || !previewImg || !removeButton || !removeImageInput) {
        return;
    }

    let currentObjectUrl = null;

    function revokePreviewUrl() {
        if (currentObjectUrl) {
            URL.revokeObjectURL(currentObjectUrl);
            currentObjectUrl = null;
        }
    }

    function hidePreview() {
        revokePreviewUrl();
        previewImg.src = '';
        previewContainer.classList.add('d-none');
    }

    function showPreview(file) {
        revokePreviewUrl();
        currentObjectUrl = URL.createObjectURL(file);
        previewImg.src = currentObjectUrl;
        previewContainer.classList.remove('d-none');
    }

    // Assign a dropped file to the file input so FormData sends it normally
    function assignFileToInput(file) {
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        imageInput.files = dataTransfer.files;
    }

    function handleFile(file) {
        if (!file) {
            hidePreview();
            if (!isEdit && form.classList.contains('was-validated')) {
                setFieldError(imageInput, validateImageFile(null, true));
            } else {
                setFieldError(imageInput, '');
            }
            return;
        }

        const errorMessage = validateImageFile(file, !isEdit);
        setFieldError(imageInput, errorMessage);

        if (errorMessage) {
            hidePreview();
            return;
        }

        showPreview(file);
        removeImageInput.value = 'false';
    }

    // Preview when picking a file with the input
    imageInput.addEventListener('change', () => {
        handleFile(imageInput.files[0]);
    });

    // Clear the selected or current image
    removeButton.addEventListener('click', () => {
        imageInput.value = '';
        hidePreview();
        removeImageInput.value = isEdit ? 'true' : 'false';

        if (!isEdit && form.classList.contains('was-validated')) {
            setFieldError(imageInput, validateImageFile(null, true));
        } else {
            setFieldError(imageInput, '');
        }
    });

    // Drag-and-drop highlight
    for (const eventName of ['dragenter', 'dragover']) {
        dropZone.addEventListener(eventName, (event) => {
            event.preventDefault();
            dropZone.classList.add('is-dragover');
        });
    }

    dropZone.addEventListener('dragleave', (event) => {
        if (!dropZone.contains(event.relatedTarget)) {
            dropZone.classList.remove('is-dragover');
        }
    });

    // Read the dropped file, put it in the input and validate its type in JS
    dropZone.addEventListener('drop', (event) => {
        event.preventDefault();
        dropZone.classList.remove('is-dragover');

        const droppedFile = event.dataTransfer && event.dataTransfer.files[0];
        if (!droppedFile) {
            return;
        }

        assignFileToInput(droppedFile);
        handleFile(droppedFile);
    });
}
