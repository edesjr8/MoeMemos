export class UIManager {
    constructor() {
        this.currentScreen = null;
    }

    showScreen(screenId) {
        // Ocultar todas las pantallas
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.add('hidden');
        });
        
        // Mostrar la pantalla solicitada
        const screen = document.getElementById(screenId);
        if (screen) {
            screen.classList.remove('hidden');
            this.currentScreen = screenId;
        }
    }

    showLoading() {
        this.showScreen('loading');
    }

    hideLoading() {
        const loading = document.getElementById('loading');
        if (loading) {
            loading.classList.add('hidden');
        }
    }

    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('hidden');
            // Enfocar el modal para accesibilidad
            modal.focus();
        }
    }

    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('hidden');
        }
    }

    showError(message) {
        this.showToast('error-toast', message);
    }

    showSuccess(message) {
        this.showToast('success-toast', message);
    }

    showToast(toastId, message) {
        const toast = document.getElementById(toastId);
        const messageEl = toast.querySelector('.toast-message');
        
        if (toast && messageEl) {
            messageEl.textContent = message;
            toast.classList.remove('hidden');
            
            // Auto-hide después de 5 segundos
            setTimeout(() => {
                toast.classList.add('hidden');
            }, 5000);
        }
    }

    setButtonLoading(selector, isLoading) {
        const button = document.querySelector(selector);
        if (!button) return;
        
        const textEl = button.querySelector('.btn-text');
        const loadingEl = button.querySelector('.btn-loading');
        
        if (isLoading) {
            button.disabled = true;
            if (textEl) textEl.style.display = 'none';
            if (loadingEl) loadingEl.style.display = 'inline';
        } else {
            button.disabled = false;
            if (textEl) textEl.style.display = 'inline';
            if (loadingEl) loadingEl.style.display = 'none';
        }
    }

    showLoadingMemos(show) {
        const loadingEl = document.getElementById('loading-memos');
        const memosListEl = document.getElementById('memos-list');
        
        if (show) {
            loadingEl.classList.remove('hidden');
            memosListEl.style.opacity = '0.5';
        } else {
            loadingEl.classList.add('hidden');
            memosListEl.style.opacity = '1';
        }
    }

    // Utilidades para formularios
    getFormData(formId) {
        const form = document.getElementById(formId);
        if (!form) return {};
        
        const formData = new FormData(form);
        const data = {};
        
        for (let [key, value] of formData.entries()) {
            data[key] = value;
        }
        
        return data;
    }

    setFormData(formId, data) {
        const form = document.getElementById(formId);
        if (!form) return;
        
        Object.entries(data).forEach(([key, value]) => {
            const input = form.querySelector(`[name="${key}"]`);
            if (input) {
                input.value = value;
            }
        });
    }

    clearForm(formId) {
        const form = document.getElementById(formId);
        if (form) {
            form.reset();
        }
    }

    // Utilidades para validación
    validateForm(formId, rules) {
        const form = document.getElementById(formId);
        if (!form) return false;
        
        let isValid = true;
        const errors = [];
        
        Object.entries(rules).forEach(([fieldName, rule]) => {
            const field = form.querySelector(`[name="${fieldName}"]`);
            if (!field) return;
            
            const value = field.value.trim();
            
            if (rule.required && !value) {
                isValid = false;
                errors.push(`${rule.label || fieldName} es requerido`);
                this.markFieldError(field);
            } else if (rule.pattern && value && !rule.pattern.test(value)) {
                isValid = false;
                errors.push(`${rule.label || fieldName} no tiene el formato correcto`);
                this.markFieldError(field);
            } else {
                this.clearFieldError(field);
            }
        });
        
        if (!isValid) {
            this.showError(errors.join(', '));
        }
        
        return isValid;
    }

    markFieldError(field) {
        field.style.borderColor = 'var(--error-color)';
        field.classList.add('error');
    }

    clearFieldError(field) {
        field.style.borderColor = '';
        field.classList.remove('error');
    }

    // Utilidades para animaciones
    fadeIn(element, duration = 300) {
        element.style.opacity = '0';
        element.style.display = 'block';
        
        let start = null;
        const animate = (timestamp) => {
            if (!start) start = timestamp;
            const progress = timestamp - start;
            
            element.style.opacity = Math.min(progress / duration, 1);
            
            if (progress < duration) {
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);
    }

    fadeOut(element, duration = 300) {
        let start = null;
        const animate = (timestamp) => {
            if (!start) start = timestamp;
            const progress = timestamp - start;
            
            element.style.opacity = Math.max(1 - (progress / duration), 0);
            
            if (progress < duration) {
                requestAnimationFrame(animate);
            } else {
                element.style.display = 'none';
            }
        };
        
        requestAnimationFrame(animate);
    }
}