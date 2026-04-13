/**
 * Configuración y Endpoints de la API
 */
const ANILIST_URL = 'https://graphql.anilist.co';

/**
 * Consulta GraphQL para obtener las listas de manga del usuario.
 * Se obtienen múltiples títulos (romaji, inglés, nativo) para soportar diferentes necesidades de localización.
 */
const query = `
query ($userName: String, $status: MediaListStatus) {
  MediaListCollection(userName: $userName, type: MANGA, status: $status) {
    lists {
      name
      entries {
        media {
          id
          title {
            romaji
            english
            native
          }
          coverImage {
            large
            extraLarge
          }
          siteUrl
        }
      }
    }
  }
}
`;

/**
 * Estado Global de la Aplicación
 */
const state = {
    mangaList: [],
    username: '',
    status: 'COMPLETED'
};

/**
 * Orquestador del proceso de obtención de datos desde la API de AniList.
 * Gestiona la validación, estados de carga y propagación de errores.
 */
async function fetchManga() {
    const usernameInput = document.getElementById('username');
    const statusSelect = document.getElementById('statusSelect');
    const username = usernameInput.value.trim();
    const status = statusSelect.value;
    
    if (!username) {
        showError('Por favor ingresa un nombre de usuario.');
        return;
    }

    state.username = username;
    state.status = status;
    
    toggleLoading(true, `Buscando mangas con estado: ${status}...`);
    hideError();
    clearGrid();

    try {
        const response = await fetch(ANILIST_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            },
            body: JSON.stringify({
                query: query,
                variables: { 
                    userName: username,
                    status: status
                }
            })
        });

        const data = await response.json();

        if (data.errors) {
            throw new Error(data.errors[0].message);
        }

        const entries = [];
        if (data.data.MediaListCollection.lists) {
            data.data.MediaListCollection.lists.forEach(list => {
                list.entries.forEach(entry => {
                    entries.push(entry.media);
                });
            });
        }

        if (entries.length === 0) {
            showError(`No se encontraron mangas con este estado para el usuario ${username}.`);
            return;
        }

        state.mangaList = entries;
        renderManga(entries);
        document.getElementById('exportBtn').disabled = false;

    } catch (err) {
        showError('Error: ' + err.message);
    } finally {
        toggleLoading(false);
    }
}

/**
 * Sanitiza cadenas para una inyección segura en plantillas HTML.
 * Previene XSS y rupturas de UI por caracteres especiales en los títulos.
 * @param {string} str - Cadena a procesar.
 * @returns {string} - Cadena sanitizada.
 */
function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>"']/g, m => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[m]);
}

/**
 * Renderiza la cuadrícula de mangas en el DOM.
 * Implementa animaciones escalonadas para mejorar la experiencia de usuario (UX).
 * @param {Array} mangas - Lista de objetos manga.
 */
function renderManga(mangas) {
    const grid = document.getElementById('mangaGrid');
    
    mangas.forEach((manga, index) => {
        const card = document.createElement('div');
        card.className = 'manga-card';
        card.style.animationDelay = `${index * 40}ms`;
        
        /**
         * Encapsula la lógica de las filas de títulos, incluyendo la funcionalidad de copiado.
         * Asegura que la inyección de JS sea segura mediante el escape de comillas y barras.
         */
        const createTitleRow = (title, className) => {
            if (!title) return '';
            const escapedTitle = escapeHTML(title);
            const jsSafeTitle = title.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;');
            
            return `
                <div class="${className}">
                    <span>${escapedTitle}</span>
                    <button class="copy-btn" title="Copiar nombre" onclick="copyToClipboard('${jsSafeTitle}', this)">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                        </svg>
                    </button>
                </div>
            `;
        };

        const safeRomaji = escapeHTML(manga.title.romaji);

        card.innerHTML = `
            <img src="${manga.coverImage.large}" 
                 alt="${safeRomaji}" 
                 class="manga-image" 
                 loading="lazy"
                 onclick="window.open('${manga.siteUrl}', '_blank')">
            <div class="manga-info">
                ${createTitleRow(manga.title.romaji, 'manga-title-romaji')}
                ${createTitleRow(manga.title.english, 'manga-title-english')}
                ${createTitleRow(manga.title.native, 'manga-title-native')}
            </div>
        `;
        
        grid.appendChild(card);
    });
}

/**
 * Copia texto al portapapeles de forma asíncrona y proporciona feedback visual en la UI.
 * @param {string} text - Texto a copiar.
 * @param {HTMLElement} btn - Elemento del botón que disparó la acción.
 */
async function copyToClipboard(text, btn) {
    try {
        await navigator.clipboard.writeText(text);
        
        const originalHTML = btn.innerHTML;
        btn.innerHTML = `
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4ade80" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
        `;
        btn.classList.add('copied');
        
        setTimeout(() => {
            btn.innerHTML = originalHTML;
            btn.classList.remove('copied');
        }, 2000);
    } catch (err) {
        console.error('Error en la acción del portapapeles:', err);
    }
}

/**
 * Exporta el estado actual almacenado a un archivo JSON descargable.
 */
function exportJSON() {
    if (state.mangaList.length === 0) return;

    const exportData = state.mangaList.map(manga => ({
        romaji: manga.title.romaji,
        english: manga.title.english,
        native: manga.title.native,
        status: state.status,
        id: manga.id,
        url: manga.siteUrl
    }));

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportData, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `anilist_${state.status.toLowerCase()}_${state.username}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
}

/**
 * Ayudantes para la Gestión de Estados de la UI
 */
function toggleLoading(show, message = 'Buscando...') {
    const loadingEl = document.getElementById('loading');
    loadingEl.textContent = message;
    loadingEl.style.display = show ? 'block' : 'none';
}

function showError(msg) {
    const errorEl = document.getElementById('error');
    errorEl.textContent = msg;
    errorEl.style.display = 'block';
}

function hideError() {
    const errorEl = document.getElementById('error');
    if (errorEl) errorEl.style.display = 'none';
}

function clearGrid() {
    const grid = document.getElementById('mangaGrid');
    if (grid) grid.innerHTML = '';
}

/**
 * Vinculación Inicial de Eventos
 */
document.getElementById('fetchBtn')?.addEventListener('click', fetchManga);
document.getElementById('exportBtn')?.addEventListener('click', exportJSON);
document.getElementById('username')?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') fetchManga();
});
