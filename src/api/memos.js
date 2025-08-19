export class MemosAPI {
    constructor(serverUrl, accessToken) {
        this.serverUrl = serverUrl;
        this.accessToken = accessToken;
        this.baseURL = `${serverUrl}/api/v1`;
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        
        const config = {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.accessToken}`,
                ...options.headers
            },
            ...options
        };

        console.log(`API Request: ${options.method || 'GET'} ${url}`);
        
        try {
            const response = await fetch(url, config);
            
            if (!response.ok) {
                const errorText = await response.text();
                console.error('API Error:', response.status, errorText);
                throw new Error(`HTTP ${response.status}: ${errorText || response.statusText}`);
            }

            const data = await response.json();
            console.log('API Response:', data);
            return data;
            
        } catch (error) {
            console.error('Network Error:', error);
            throw error;
        }
    }

    // Detectar versión de memos (v0 o v1)
    async detectVersion() {
        try {
            // Intentar v1 primero
            await this.request('/auth/status', { method: 'POST' });
            return 'v1';
        } catch (error) {
            try {
                // Intentar v0
                await this.request('/user/me');
                return 'v0';
            } catch (error2) {
                throw new Error('No se pudo detectar la versión del servidor memos');
            }
        }
    }

    async getCurrentUser() {
        const version = await this.detectVersion();
        
        if (version === 'v1') {
            return await this.request('/auth/status', { method: 'POST' });
        } else {
            return await this.request('/user/me');
        }
    }

    async listMemos() {
        const version = await this.detectVersion();
        
        if (version === 'v1') {
            const response = await this.request('/memos?pageSize=100');
            return response.memos || [];
        } else {
            return await this.request('/memo');
        }
    }

    async createMemo(content, visibility = 'PRIVATE') {
        const version = await this.detectVersion();
        
        const memoData = {
            content,
            visibility
        };

        if (version === 'v1') {
            return await this.request('/memos', {
                method: 'POST',
                body: JSON.stringify(memoData)
            });
        } else {
            return await this.request('/memo', {
                method: 'POST',
                body: JSON.stringify(memoData)
            });
        }
    }

    async deleteMemo(memoId) {
        const version = await this.detectVersion();
        
        if (version === 'v1') {
            // Para v1, memoId es el nombre completo como "memos/123"
            return await this.request(`/${memoId}`, {
                method: 'DELETE'
            });
        } else {
            // Para v0, extraer el ID numérico
            const numericId = memoId.toString().replace(/\D/g, '');
            return await this.request(`/memo/${numericId}`, {
                method: 'DELETE'
            });
        }
    }

    async updateMemo(memoId, content, visibility) {
        const version = await this.detectVersion();
        
        const updateData = {
            content,
            visibility
        };

        if (version === 'v1') {
            return await this.request(`/${memoId}`, {
                method: 'PATCH',
                body: JSON.stringify(updateData)
            });
        } else {
            const numericId = memoId.toString().replace(/\D/g, '');
            return await this.request(`/memo/${numericId}`, {
                method: 'PATCH',
                body: JSON.stringify(updateData)
            });
        }
    }

    async listTags() {
        const version = await this.detectVersion();
        
        if (version === 'v1') {
            // En v1, los tags se obtienen de las estadísticas del usuario
            const user = await this.getCurrentUser();
            const userId = user.name;
            const stats = await this.request(`/${userId}/stats`);
            return Object.keys(stats.tagCount || {}).map(name => ({ name }));
        } else {
            const tags = await this.request('/tag');
            return tags.map(name => ({ name }));
        }
    }
}