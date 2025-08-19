import { MemosAPI } from './api/memos.js';
import { StorageManager } from './utils/storage.js';
import { UIManager } from './ui/ui-manager.js';
import { registerSW } from 'virtual:pwa-register';

class MoeMemosApp {
    constructor() {
        this.api = null;
        this.storage = new StorageManager();
        this.ui = new UIManager();
        this.memos = [];
        
        this.init();
    }

    async init() {
        console.log('🚀 Iniciando Moe Memos PWA');
        
        // Registrar Service Worker
        this.registerServiceWorker();
        
        // Verificar si estamos online
        this.setupOnlineOfflineHandlers();
        
        // Verificar si hay credenciales guardadas
        const credentials = this.storage.getCredentials();
        
        if (credentials) {
            await this.tryAutoLogin(credentials);
        } else {
            this.showLoginScreen();
        }
        
        this.setupEventListeners();
    }

    registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            const updateSW = registerSW({
                onNeedRefresh() {
                    console.log('Nueva versión disponible');
                    // Mostrar notificación de actualización disponible
                    if (confirm('Nueva versión disponible. ¿Actualizar ahora?')) {
                        window.location.reload();
                    }
                },
                onOfflineReady() {
                    console.log('App lista para funcionar offline');
                    this.ui.showSuccess('App lista para funcionar offline');
                }
            });
        }
    }

    setupOnlineOfflineHandlers() {
        window.addEventListener('online', () => {
            console.log('Conexión restaurada');
            this.ui.showSuccess('Conexión restaurada');
            if (this.api) {
                this.loadMemos();
            }
        });

        window.addEventListener('offline', () => {
            console.log('Sin conexión - modo offline');
            this.ui.showError('Sin conexión - usando datos guardados');
            this.loadCachedMemos();
        });
    }

    async tryAutoLogin(credentials) {
        try {
            this.ui.showLoading();
            this.api = new MemosAPI(credentials.serverUrl, credentials.accessToken);
            
            // Verificar conexión
            if (navigator.onLine) {
                await this.api.getCurrentUser();
            }
            
            this.showMainApp();
            
            if (navigator.onLine) {
                await this.loadMemos();
            } else {
                this.loadCachedMemos();
            }
            
        } catch (error) {
            console.error('Error en auto-login:', error);
            
            // Si estamos offline, intentar cargar datos en cache
            if (!navigator.onLine) {
                this.showMainApp();
                this.loadCachedMemos();
            } else {
                this.storage.clearCredentials();
                this.showLoginScreen();
            }
        }
    }

    showLoginScreen() {
        this.ui.hideLoading();
        this.ui.showScreen('login-screen');
    }

    showMainApp() {
        this.ui.hideLoading();
        this.ui.showScreen('main-app');
        this.updateSettingsInfo();
    }

    setupEventListeners() {
        // Login form
        document.getElementById('login-form').addEventListener('submit', (e) => {
            this.handleLogin(e);
        });

        // Memo form
        document.getElementById('memo-form').addEventListener('submit', (e) => {
            this.handleCreateMemo(e);
        });

        // Header buttons
        document.getElementById('refresh-btn').addEventListener('click', () => {
            this.loadMemos();
        });

        document.getElementById('settings-btn').addEventListener('click', () => {
            this.ui.showModal('settings-modal');
        });

        // Settings modal
        document.getElementById('close-settings').addEventListener('click', () => {
            this.ui.hideModal('settings-modal');
        });

        document.getElementById('logout-btn').addEventListener('click', () => {
            this.handleLogout();
        });

        // Toast close buttons
        document.querySelectorAll('.toast-close').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.target.closest('.toast').classList.add('hidden');
            });
        });

        // Auto-hide toasts
        this.setupToastAutoHide();
    }

    setupToastAutoHide() {
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
                    const toast = mutation.target;
                    if (!toast.classList.contains('hidden')) {
                        setTimeout(() => {
                            toast.classList.add('hidden');
                        }, 5000);
                    }
                }
            });
        });

        document.querySelectorAll('.toast').forEach(toast => {
            observer.observe(toast, { attributes: true });
        });
    }

    async handleLogin(e) {
        e.preventDefault();
        
        const serverUrl = document.getElementById('server-url').value.trim();
        const accessToken = document.getElementById('access-token').value.trim();
        
        if (!serverUrl || !accessToken) {
            this.ui.showError('Por favor completa todos los campos');
            return;
        }

        try {
            this.ui.setButtonLoading('login-form button[type="submit"]', true);
            
            // Normalizar URL del servidor
            let normalizedUrl = serverUrl;
            if (!normalizedUrl.startsWith('http')) {
                normalizedUrl = 'https://' + normalizedUrl;
            }
            if (normalizedUrl.endsWith('/')) {
                normalizedUrl = normalizedUrl.slice(0, -1);
            }

            this.api = new MemosAPI(normalizedUrl, accessToken);
            
            // Verificar conexión
            const user = await this.api.getCurrentUser();
            console.log('Usuario conectado:', user);
            
            // Guardar credenciales solo si el usuario lo desea
            const rememberMe = document.getElementById('remember-me').checked;
            if (rememberMe) {
                this.storage.saveCredentials(normalizedUrl, accessToken);
            }
            
            this.ui.showSuccess('¡Conectado exitosamente!');
            this.showMainApp();
            await this.loadMemos();
            
        } catch (error) {
            console.error('Error de login:', error);
            this.ui.showError(this.getErrorMessage(error));
        } finally {
            this.ui.setButtonLoading('login-form button[type="submit"]', false);
        }
    }

    async handleCreateMemo(e) {
        e.preventDefault();
        
        const content = document.getElementById('memo-content').value.trim();
        const visibility = document.getElementById('memo-visibility').value;
        
        if (!content) {
            this.ui.showError('Escribe algo antes de publicar');
            return;
        }

        try {
            this.ui.setButtonLoading('memo-form button[type="submit"]', true);
            
            const memo = await this.api.createMemo(content, visibility);
            console.log('Memo creado:', memo);
            
            // Limpiar formulario
            document.getElementById('memo-content').value = '';
            
            this.ui.showSuccess('¡Memo publicado!');
            await this.loadMemos();
            
        } catch (error) {
            console.error('Error creando memo:', error);
            this.ui.showError(this.getErrorMessage(error));
        } finally {
            this.ui.setButtonLoading('memo-form button[type="submit"]', false);
        }
    }

    async loadMemos() {
        try {
            this.ui.showLoadingMemos(true);
            
            const memos = await this.api.listMemos();
            this.memos = memos;
            
            // Guardar en cache
            this.storage.cacheMemos(memos);
            
            this.renderMemos();
            
        } catch (error) {
            console.error('Error cargando memos:', error);
            
            // Si hay error, intentar cargar desde cache
            const cachedMemos = this.storage.getCachedMemos();
            if (cachedMemos) {
                this.memos = cachedMemos;
                this.renderMemos();
                this.ui.showError('Error de conexión - mostrando datos guardados');
            } else {
                this.ui.showError(this.getErrorMessage(error));
            }
        } finally {
            this.ui.showLoadingMemos(false);
        }
    }

    loadCachedMemos() {
        const cachedMemos = this.storage.getCachedMemos();
        if (cachedMemos) {
            this.memos = cachedMemos;
            this.renderMemos();
            this.ui.showError('Modo offline - mostrando datos guardados');
        } else {
            this.ui.showError('No hay datos guardados para modo offline');
        }
    }

    renderMemos() {
        const container = document.getElementById('memos-list');
        const noMemosEl = document.getElementById('no-memos');
        
        if (this.memos.length === 0) {
            container.innerHTML = '';
            noMemosEl.classList.remove('hidden');
            return;
        }
        
        noMemosEl.classList.add('hidden');
        
        container.innerHTML = this.memos.map(memo => this.renderMemoCard(memo)).join('');
        
        // Agregar event listeners para acciones de memo
        this.setupMemoActions();
    }

    renderMemoCard(memo) {
        const createdAt = new Date(memo.createdAt || memo.createTime);
        const timeAgo = this.getTimeAgo(createdAt);
        const visibilityIcon = this.getVisibilityIcon(memo.visibility);
        
        return `
            <div class="memo-card" data-memo-id="${memo.name || memo.id}">
                <div class="memo-header">
                    <div class="memo-meta">
                        <span>${visibilityIcon}</span>
                        <span>${timeAgo}</span>
                        ${memo.pinned ? '<span>📌</span>' : ''}
                    </div>
                    <div class="memo-actions">
                        <button class="btn-icon memo-delete" title="Eliminar">
                            <span class="icon">🗑️</span>
                        </button>
                    </div>
                </div>
                <div class="memo-content">${this.formatMemoContent(memo.content)}</div>
            </div>
        `;
    }

    setupMemoActions() {
        document.querySelectorAll('.memo-delete').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const memoCard = e.target.closest('.memo-card');
                const memoId = memoCard.dataset.memoId;
                
                if (confirm('¿Estás seguro de que quieres eliminar este memo?')) {
                    await this.deleteMemo(memoId);
                }
            });
        });
    }

    async deleteMemo(memoId) {
        try {
            await this.api.deleteMemo(memoId);
            this.ui.showSuccess('Memo eliminado');
            await this.loadMemos();
        } catch (error) {
            console.error('Error eliminando memo:', error);
            this.ui.showError(this.getErrorMessage(error));
        }
    }

    formatMemoContent(content) {
        if (!content) return '';
        
        // Escapar HTML
        const escaped = content
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
        
        // Formateo básico de markdown
        return escaped
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/`(.*?)`/g, '<code>$1</code>')
            .replace(/\n/g, '<br>');
    }

    getVisibilityIcon(visibility) {
        switch (visibility) {
            case 'PUBLIC': return '🌍';
            case 'PROTECTED': return '🏠';
            case 'PRIVATE': return '🔒';
            default: return '🔒';
        }
    }

    getTimeAgo(date) {
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);
        
        if (diffMins < 1) return 'Ahora';
        if (diffMins < 60) return `${diffMins}m`;
        if (diffHours < 24) return `${diffHours}h`;
        if (diffDays < 7) return `${diffDays}d`;
        
        return date.toLocaleDateString();
    }

    updateSettingsInfo() {
        const credentials = this.storage.getCredentials();
        if (credentials) {
            document.getElementById('current-server').textContent = credentials.serverUrl;
        }
    }

    handleLogout() {
        if (confirm('¿Estás seguro de que quieres cerrar sesión?')) {
            this.storage.clearCredentials();
            this.api = null;
            this.memos = [];
            this.ui.hideModal('settings-modal');
            this.showLoginScreen();
        }
    }

    getErrorMessage(error) {
        if (error.message) {
            return error.message;
        }
        if (error.status === 401) {
            return 'Token de acceso inválido';
        }
        if (error.status === 404) {
            return 'Servidor no encontrado';
        }
        if (error.status >= 500) {
            return 'Error del servidor';
        }
        if (!navigator.onLine) {
            return 'Sin conexión a internet';
        }
        return 'Error de conexión. Verifica tu servidor y token.';
    }
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    new MoeMemosApp();
});