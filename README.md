# AniList Manga Extractor 📚

Una herramienta web moderna y elegante diseñada para extraer y visualizar listas de manga desde AniList. Permite a los usuarios buscar por nombre de usuario y filtrar por diferentes estados (Completado, Leyendo, Planeado, etc.), con la capacidad de exportar los datos a formato JSON.

## ✨ Características

- **Extracción Multi-Estado**: Soporta filtros para mangas Completados, En curso (Leyendo), Planeados, Abandonados y Pausados.
- **Interfaz Premium**: Diseño oscuro moderno con efectos de cristal (glassmorphism), gradientes vibrantes y animaciones fluidas.
- **Diseño Responsivo**: Adaptado perfectamente para móviles, tablets y computadoras.
- **Exportación en un Clic**: Descarga tu lista filtrada en formato JSON de forma instantánea.
- **Búsqueda Rápida**: Integra la API GraphQL de AniList para obtener resultados precisos y rápidos.
- **Vista Detallada**: Visualización de portadas en alta resolución con enlaces directos a AniList.

## 🛠️ Tecnologías Utilizadas

- **HTML5**: Estructura semántica.
- **CSS3 (Vanilla)**: Diseño personalizado con variables CSS, Flexbox, Grid y animaciones.
- **JavaScript (ES6+)**: Lógica de extracción, manejo de estados y consumo de API.
- **AniList API (GraphQL)**: Fuente de datos oficial para información de manga y usuarios.
- **Google Fonts**: Tipografía 'Inter' para una legibilidad óptima.

## 🚀 Instalación y Uso

1. **Clonar el repositorio** (o descargar los archivos):
   ```bash
   git clone https://github.com/Soulgesu/AnilistList.git
   ```
2. **Abrir el proyecto**:
   Simplemente abre el archivo `index.html` en cualquier navegador web moderno. No requiere dependencias de servidor (Svelte/React/etc), funciona como una Single Page Application (SPA) estática.

3. **Cómo usar**:
   - Ingresa tu nombre de usuario de AniList en el campo de búsqueda.
   - Selecciona el estado de los mangas que deseas extraer.
   - Haz clic en "Extraer Lista".
   - (Opcional) Haz clic en "Descargar JSON" para guardar tu lista localmente.

## 📱 Vista Previa del Diseño

La aplicación utiliza una estética inspirada en interfaces de usuario modernas de alto nivel:
- **Modo Oscuro Profundo**: Reduce la fatiga visual.
- **Efectos Micro-interactivos**: Las tarjetas de manga reaccionan al pasar el cursor (hover) con elevación y brillo.
- **Carga Diferida (Lazy Loading)**: Optimización de imágenes para una navegación fluida incluso con listas largas.

---
Desarrollado con ❤️ para la comunidad de entusiastas del Manga y el Anime.
