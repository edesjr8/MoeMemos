export class StorageManager {
    constructor() {
        this.STORAGE_KEYS = {
            CREDENTIALS: 'moe_memos_credentials',
            SETTINGS: 'moe_memos_settings',
            CACHE: 'moe_memos_cache'
        };
    }

    // Credenciales
    saveCredentials(serverUrl, accessToken) {
        const credentials = {
            serverUrl,
            accessToken,
            timestamp: Date.now()
        };
        
        localStorage.setItem(this.STORAGE_KEYS.CREDENTIALS, JSON.stringify(credentials));
    }

    getCredentials() {
        try {
            const stored = localStorage.getItem(this.STORAGE_KEYS.CREDENTIALS);
            if (!stored) return null;
            
            const credentials = JSON.parse(stored);
            
            // Verificar que las credenciales no sean muy antiguas (30 días)
            const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
            if (credentials.timestamp < thirtyDaysAgo) {
                this.clearCredentials();
                return null;
            }
            
            return credentials;
        } catch (error) {
            console.error('Error leyendo credenciales:', error);
            return null;
        }
    }

    clearCredentials() {
        localStorage.removeItem(this.STORAGE_KEYS.CREDENTIALS);
    }

    // Configuraciones
    saveSettings(settings) {
        localStorage.setItem(this.STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    }

    getSettings() {
        try {
            const stored = localStorage.getItem(this.STORAGE_KEYS.SETTINGS);
            return stored ? JSON.parse(stored) : {};
        } catch (error) {
            console.error('Error leyendo configuraciones:', error);
            return {};
        }
    }

    // Cache de memos (para funcionamiento offline)
    cacheMemos(memos) {
        const cacheData = {
            memos,
            timestamp: Date.now()
        };
        
        try {
            localStorage.setItem(this.STORAGE_KEYS.CACHE, JSON.stringify(cacheData));
        } catch (error) {
            console.error('Error guardando cache:', error);
        }
    }

    getCachedMemos() {
        try {
            const stored = localStorage.getItem(this.STORAGE_KEYS.CACHE);
            if (!stored) return null;
            
            const cacheData = JSON.parse(stored);
            
            // Cache válido por 24 horas para mejor experiencia offline
            const oneDayAgo = Date.now() - (24 * 60 * 60 * 1000);
            if (cacheData.timestamp < oneDayAgo) {
                return null;
            }
            
            return cacheData.memos;
        } catch (error) {
            console.error('Error leyendo cache:', error);
            return null;
        }
    }

    clearCache() {
        localStorage.removeItem(this.STORAGE_KEYS.CACHE);
    }

    // Limpiar todo el almacenamiento
    clearAll() {
        Object.values(this.STORAGE_KEYS).forEach(key => {
            localStorage.removeItem(key);
        });
    }

    // Obtener información de uso del almacenamiento
    getStorageInfo() {
        let totalSize = 0;
        const info = {};
        
        Object.entries(this.STORAGE_KEYS).forEach(([name, key]) => {
            const item = localStorage.getItem(key);
            const size = item ? new Blob([item]).size : 0;
            info[name] = {
                size,
                sizeFormatted: this.formatBytes(size)
            };
            totalSize += size;
        });
        
        return {
            ...info,
            total: {
                size: totalSize,
                sizeFormatted: this.formatBytes(totalSize)
            }
        };
    }

    formatBytes(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}