# ⚡ Gemini Agent Skills Extension

**Gemini Agent Skills Extension** es una extensión para navegadores Chromium (Chrome/Edge) que actúa como un **Orquestador Dinámico de Contexto** directamente sobre la interfaz web de Google Gemini.

## 🚀 ¿Qué hace la extensión?
La extensión te permite crear, gestionar e inyectar **"Skills"** (habilidades, lineamientos de código o contextos persistentes) de forma totalmente automatizada. En lugar de copiar y pegar el mismo bloque de instrucciones y reglas en cada chat (ej. "Actúa como un desarrollador Senior, usa este framework y no uses este color"), simplemente configuras esa instrucción como un "Skill" y dejas que la extensión decida inteligentemente cuándo inyectarla junto a tus peticiones.

## 🧠 ¿Cómo funciona?
1. **Orquestador Semántico (Fase 1):** Al enviar tu petición, la extensión detiene el envío, cambia programáticamente al modelo más rápido (*Fast*) y consulta al LLM qué Skills de tu base de datos local son relevantes para responder a tu pregunta actual.
2. **Inyección Robusta (Fase 2):** Detecta la respuesta del router semántico, restablece tu modelo favorito (*Fast/Thinking/Pro*) e inyecta "en las sombras" el bloque completo de contexto de las habilidades activadas seguido de tu pregunta original.
3. **UI Limpia (Fase 3):** Para evitar que el chat se llene de enormes murallas de texto de configuraciones, un observador DOM muta la interfaz de Gemini para ocultar la petición cruda, reemplazándola por hermosas etiquetas (Pills / Chips) dinámicas como `⚡ ui-canvas`.

## 📦 Cómo Instalar
1. Clona o descarga este repositorio de GitHub a tu equipo local.
2. Abre Google Chrome, Brave o Microsoft Edge y dirígete a `chrome://extensions/` (o la ruta correspondiente de tu navegador).
3. Asegúrate de activar el **"Modo de Desarrollador"** (Developer Mode) en la esquina superior derecha.
4. Haz clic en **"Cargar descomprimida"** (Load unpacked) y selecciona la carpeta `/GeminiSkills` que acabas de descargar.
5. Fija (📌) el ícono del rayo de la extensión en tu barra de tareas, y dirígete a `gemini.google.com` para usarla.

## 📝 Ejemplos de Uso (Skills)

Para que se entienda el potencial, aquí tienes un par de ejemplos de cómo luce un "Skill":

### 1. `ui-canvas` (Diseños Frontend)
*   **Descripción:** Mejora la experiencia y estética de UI/UX.
*   **Contenido (Contexto):** *"Cuando te pida interfaces web, abstente de usar Tailwind CSS. Prefiere el uso de HTML Canvas si aplica. No utilices colores purpúreos, aplica siempre sombras (shadows) súper modernas e incluye muchísimos emojis descriptivos en tus comentarios del código."*

### 2. `python-senior` (Convenciones Backend)
*   **Descripción:** Mantiene la limpieza en scripts de Python.
*   **Contenido (Contexto):** *"Asume el rol de un Ing. de Software Staff en Google. Para todo código en Python, aplica tipado estático riguroso (`typing`), incluye docstrings en formato Google y prioriza el rendimiento descartando bucles anidados si no son justificables."*

## ✨ Features (Estado Actual y Hoja de Ruta)

### Funciones Actuales
- [x] CRUD local: Administra tus Skills usando un Popup basado en IndexedDB.
- [x] Carga por Archivos: Arrastra y suelta (Drag & Drop) tus Skills directamente en formato `.md`.
- [x] Enrutamiento Autonómo: Cambio de modelo UI desatendido para inyecciones veloces.
- [x] Bypaseador de Dom: Intercepción segura (`innerText` bypass) resistente a los limitadores de Quill Editor y *Trusted Types* de React.
- [x] Experiencia Visual Inmersiva: Reemplazo continuo persistente de bloques crudos hacia Chips UI (`⚡ mi-skill`).
- [x] Toggle Global: Un switch maestro para detener o permitir la orquestación a voluntad.

### Futuras Features
- [ ] **Sincronización Cloud (Google Drive / Sync):** Respaldar automáticamente las Skills ligándolas a tu cuenta de Chrome para no perderlas al reinstalar el OS.
- [ ] **Auto-Generador de Skills:** Incorporar una caja de diálogo con IA en el popup donde solo escribas "Quiero una skill para Flutter" y te genere el Markdown completo de forma automática.
