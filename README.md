# Moe Memos PWA

Una aplicación web progresiva (PWA) para conectar con tu servidor memos y gestionar tus notas de forma privada.

## Características

- 📱 **PWA Completa**: Funciona como una app nativa en móviles y escritorio
- 🔒 **Privada**: Conecta directamente con tu servidor memos personal
- 🌐 **Offline**: Funciona sin conexión usando datos en caché
- ⚡ **Rápida**: Optimizada para rendimiento y experiencia de usuario
- 🎨 **Responsive**: Se adapta a cualquier tamaño de pantalla
- 🔄 **Auto-actualización**: Se actualiza automáticamente cuando hay nuevas versiones

## Instalación en Easypanel

### Opción 1: Docker Compose

1. Clona este repositorio en tu servidor
2. Modifica el `docker-compose.yml` con tu dominio
3. Ejecuta:

```bash
docker-compose up -d
```

### Opción 2: Dockerfile directo

1. Construye la imagen:

```bash
docker build -t moe-memos-pwa .
```

2. Ejecuta el contenedor:

```bash
docker run -d -p 3000:80 --name moe-memos-pwa moe-memos-pwa
```

### Opción 3: Despliegue estático

1. Instala las dependencias:

```bash
npm install
```

2. Construye la aplicación:

```bash
npm run build
```

3. Sirve los archivos de la carpeta `dist` con tu servidor web favorito

## Configuración

### Servidor Memos

La aplicación es compatible con:
- Memos v0.x (API v0)
- Memos v1.x (API v1)

### Variables de Entorno

No requiere variables de entorno. La configuración se hace desde la interfaz de usuario.

## Uso

1. Abre la aplicación en tu navegador
2. Ingresa la URL de tu servidor memos
3. Ingresa tu token de acceso (créalo desde la configuración de tu servidor memos)
4. ¡Comienza a escribir tus memos!

### Instalación como PWA

En dispositivos móviles y navegadores compatibles:
1. Abre la aplicación en el navegador
2. Busca la opción "Agregar a pantalla de inicio" o "Instalar app"
3. Confirma la instalación

## Desarrollo

```bash
# Instalar dependencias
npm install

# Servidor de desarrollo
npm run dev

# Construir para producción
npm run build

# Vista previa de la construcción
npm run preview
```

## Tecnologías

- **Vite**: Build tool y servidor de desarrollo
- **Vanilla JavaScript**: Sin frameworks pesados
- **PWA**: Service Workers, Web App Manifest
- **CSS Variables**: Theming y responsive design
- **Local Storage**: Persistencia de datos offline

## Compatibilidad

- ✅ Chrome/Chromium 80+
- ✅ Firefox 75+
- ✅ Safari 13+
- ✅ Edge 80+
- ✅ iOS Safari 13+
- ✅ Android Chrome 80+

## Licencia

Este proyecto está bajo la licencia MIT. Ver el archivo LICENSE para más detalles.