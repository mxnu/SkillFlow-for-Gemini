# ⚡ SkillFlow for Gemini

**SkillFlow for Gemini** es una extensión de navegador (Chrome/Edge) diseñada para potenciar tu forma de usar Google Gemini. Actúa como un **Orquestador Inteligente**, permitiéndote enseñarle nuevas "Habilidades" (Skills) a Gemini de forma permanente.

---

## 🚀 ¿De qué se trata?
Normalmente, si quieres que Gemini programe con un estilo de código específico, o que asuma la personalidad de un redactor experto, tienes que copiar y pegar el mismo largo bloque de instrucciones (*prompts*) una y otra vez en cada conversación.

Con **SkillFlow**, eso se acabó. Solo debes crear una "Skill" dentro de la extensión con tus reglas favoritas. A partir de ahí, **la extensión decide automáticamente cuándo inyectar esas reglas** justo cuando se necesitan, basándose en la pregunta que le hagas a Gemini. ¡Toda la magia ocurre de forma invisible y súper rápida!

---

## 🧠 ¿Cómo funciona la magia bajo el capó?

Todo el proceso ocurre en la web nativa de `gemini.google.com` y se divide en 3 pasos que duran escasos milisegundos:

1. 🚦 **Enrutamiento Inteligente:** Cuando envías un mensaje, SkillFlow lo pausa por un instante. Cambia rapidísimo al modelo "Fast" (Flash) y le pregunta a la IA: *"De todas mis Skills guardadas, ¿cuál debo usar para responderle al usuario?"*.
2. 🥷 **Inyección Invisible:** Una vez sabe qué Skill usar, vuelve a cambiar a tu modelo habitual (Pro o Advanced) y envía el contenido oculto de tu Skill mezclado con tu mensaje original.
3. ✨ **UI Pulida y Limpia:** Para evitar que el chat se contamine de enormes bloques técnicos de configuraciones, un motor visual limpia la pantalla y cambia el feo código crudo por unas hermosas **Etiquetas Dinámicas** (ej. `⚡ react-expert`). 

---

## 📦 Instrucciones de Instalación
Al ser un proyecto para desarrolladores, se instala descargándolo y cargándolo de forma manual en tu navegador:

1. **Descarga** o clona este repositorio en tu ordenador.
2. Abre Google Chrome, Brave o Microsoft Edge y ve al administrador de extensiones (`chrome://extensions/` o a través de los ajustes).
3. Asegúrate de encender el **"Modo Productor / Modo Desarrollador"** en la esquina superior derecha.
4. Haz clic en el botón **"Cargar descomprimida"** y selecciona la carpeta de tu ordenador donde guardaste este proyecto.
5. Fija (📌) el ícono de **SkillFlow** en tu barra, entra a `gemini.google.com` y ¡empieza a crear!

---

## 📝 Ejemplos Prácticos de "Skills"

Para que te inspires, aquí tienes cómo luciría crear 2 Skills desde el menú de la extensión:

### ⚡ `ui-canvas` (Para Interfaces Gráficas)
*   **Descripción breve:** Usa esto para hacer el frontend más llamativo.
*   **Contenido / Reglas:** *"Cuando te pida interfaces de usuario (UI), evita usar colores morados. Utiliza siempre cajas modernas con sombras (estilo neumorfismo). Integra muchísimos emojis y, siempre que sea posible, prefiere usar HTML Canvas en vez de TailwindCSS."*

### ⚡ `senior-react-dev` (Reglas de Arquitectura)
*   **Descripción breve:** Mejora mi código fuente.
*   **Contenido / Reglas:** *"A partir de ahora eres un Desarrollador Senior. En mi proyecto jamás uses Clases (Class Components), limítate estrictamente a usar Functional Components, Hooks, y coméntame por qué tomaste la decisión de eficiencia de memoria elegida."*

---

## ✨ Características Consolidadas

### Funciones Disponibles Actualmente
- [x] **Panel Moderno:** Una UI de tema oscuro atractiva para gestionar tus Skills (Basado en IndexedDB local).
- [x] **Carga Markdown:** ¿Tienes lineamientos largos? Únelos arrastrando y soltando archivos `.md`.
- [x] **Switch Maestro:** Un botón global de "Power" encender o apagar por completo la automatización.
- [x] **Router Semántico Autónomo:** Un cambio orquestado y rápido de modelos en Gemini totalmente desatendido.
- [x] **Bypass de Inyección:** Saltamos los detectores sintéticos y *Trusted Types* escribiendo directamente en la capa baja (`innerText`).
- [x] **Píldoras Dinámicas UI (Chips):** Mantenemos limpio tu chat, asegurándonos de que tus bloques nunca ensucien tu comunicación al sobrevivir el refresco del framework React.

### Planeado para el Futuro
- [ ] **Sincronización Cloud (Google Drive Backup):** Para que tus Skills te sigan sin importar qué máquina o sistema operativo instales.
- [ ] **Auto-Generador Asistido por IA:** Escribe "Ocupo reglas para Flutter", y el sistema de SkillFlow generará toda las directrices complejas automáticamente listas para guardar.
- [ ] **Modos Selectivos:** Para desactivar temporalmente el enrutamiento inteligente (Semantic Router) y forzar que una habilidad permanezca activa en absolutamente todas tus peticiones manualmente.
