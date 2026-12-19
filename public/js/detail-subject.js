// AJAX subject deletion with Bootstrap confirmation modal and spinner
import { confirmAction, setLoading, sendForm, showErrorModal } from './ui.js';

const deleteForm = document.getElementById('deleteSubjectForm');

if (deleteForm) {
    const deleteButton = deleteForm.querySelector('button[type="submit"]');
    let isDeleting = false;

    deleteForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        if (isDeleting) {
            return;
        }

        const subjectName = deleteForm.dataset.subjectName || 'esta asignatura';
        const confirmed = await confirmAction(
            `¿Seguro que quieres borrar "${subjectName}" y todos sus simulacros?`
        );

        if (!confirmed) {
            return;
        }

        isDeleting = true;
        setLoading(deleteButton, true);

        const { ok, data } = await sendForm(deleteForm.action, null, 'POST');

        if (ok) {
            window.location = data.redirectUrl || '/';
        } else {
            showErrorModal(data.errors);
            setLoading(deleteButton, false);
            isDeleting = false;
        }
    });
}
