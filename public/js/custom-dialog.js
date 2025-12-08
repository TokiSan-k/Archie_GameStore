// Custom Dialog Box Component
// Replaces browser confirm() with beautiful styled modal

function showCustomDialog(options) {
    return new Promise((resolve) => {
        // Remove existing dialog if any
        const existingDialog = document.querySelector('.custom-dialog-overlay');
        if (existingDialog) {
            existingDialog.remove();
        }

        // Create dialog overlay
        const overlay = document.createElement('div');
        overlay.className = 'custom-dialog-overlay';

        // Create dialog box
        const dialogBox = document.createElement('div');
        dialogBox.className = 'custom-dialog-box';

        // Create dialog content
        dialogBox.innerHTML = `
            <div class="dialog-icon ${options.type || 'warning'}">
                <i class="fas fa-${options.icon || 'exclamation-triangle'}"></i>
            </div>
            <h3 class="dialog-title">${options.title || 'Confirm Action'}</h3>
            <p class="dialog-message">${options.message}</p>
            <div class="dialog-buttons">
                <button class="dialog-btn dialog-btn-cancel">${options.cancelText || 'Cancel'}</button>
                <button class="dialog-btn dialog-btn-confirm">${options.confirmText || 'Confirm'}</button>
            </div>
        `;

        overlay.appendChild(dialogBox);
        document.body.appendChild(overlay);

        // Trigger animation
        setTimeout(() => {
            overlay.classList.add('active');
        }, 10);

        // Handle button clicks
        const confirmBtn = dialogBox.querySelector('.dialog-btn-confirm');
        const cancelBtn = dialogBox.querySelector('.dialog-btn-cancel');

        const closeDialog = (result) => {
            overlay.classList.remove('active');
            setTimeout(() => {
                overlay.remove();
                resolve(result);
            }, 300);
        };

        confirmBtn.addEventListener('click', () => closeDialog(true));
        cancelBtn.addEventListener('click', () => closeDialog(false));

        // Close on overlay click
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                closeDialog(false);
            }
        });

        // Close on ESC key
        const escapeHandler = (e) => {
            if (e.key === 'Escape') {
                closeDialog(false);
                document.removeEventListener('keydown', escapeHandler);
            }
        };
        document.addEventListener('keydown', escapeHandler);
    });
}

// Convenient wrapper for confirmation dialogs
async function confirmDialog(message, title = 'Confirm') {
    return await showCustomDialog({
        title: title,
        message: message,
        icon: 'question-circle',
        type: 'confirm',
        confirmText: 'Yes',
        cancelText: 'No'
    });
}

// Wrapper for delete confirmations
async function confirmDelete(itemName = 'this item') {
    return await showCustomDialog({
        title: 'Delete Confirmation',
        message: `Are you sure you want to remove ${itemName}?`,
        icon: 'trash-alt',
        type: 'danger',
        confirmText: 'Remove',
        cancelText: 'Cancel'
    });
}
