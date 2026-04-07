import { saveSkill, getAllSkills, deleteSkill } from '../db.js';

document.addEventListener('DOMContentLoaded', async () => {
  const fileInput    = document.getElementById('file-input');
  const dropZone     = document.getElementById('drop-zone');
  const skillsList   = document.getElementById('skills-list');
  const skillCount   = document.getElementById('skill-count');
  
  let editingSkillId = null;

  // ── EXTENSION TOGGLE ──
  const extensionToggle = document.getElementById('extension-toggle');
  chrome.storage.local.get(['extensionEnabled'], (result) => {
    // Defaults to true
    extensionToggle.checked = result.extensionEnabled !== false;
  });
  extensionToggle.addEventListener('change', (e) => {
    chrome.storage.local.set({ extensionEnabled: e.target.checked });
  });

  // ── CREATE FORM refs ──
  const nameInput    = document.getElementById('skill-name-input');
  const descInput    = document.getElementById('skill-desc-input');
  const contentInput = document.getElementById('skill-content-input');
  const saveBtn      = document.getElementById('save-skill-btn');
  const formError    = document.getElementById('form-error');

  // ── TAB SWITCHING ──
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
    });
  });

  // ── INITIAL RENDER ──
  await renderSkills();

  // ── DRAG & DROP ──
  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, preventDefaults, false);
  });

  function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
  }

  ['dragenter', 'dragover'].forEach(ev => {
    dropZone.addEventListener(ev, () => dropZone.classList.add('dragover'), false);
  });

  ['dragleave', 'drop'].forEach(ev => {
    dropZone.addEventListener(ev, () => dropZone.classList.remove('dragover'), false);
  });

  dropZone.addEventListener('drop', e => handleFiles(e.dataTransfer.files));
  fileInput.addEventListener('change', function () { handleFiles(this.files); });

  async function handleFiles(files) {
    for (const file of files) {
      if (!file.name.endsWith('.md')) continue;
      const content = await file.text();
      const parsed  = parseMarkdown(content);
      await saveSkill({
        id:          file.name.replace('.md', ''),
        name:        parsed.metadata.name        || file.name.replace('.md', ''),
        description: parsed.metadata.description || 'No description provided.',
        content:     parsed.content,
        raw:         content
      });
    }
    fileInput.value = '';
    await renderSkills();
  }

  // ── CREATE / EDIT FORM SAVE ──
  saveBtn.addEventListener('click', async () => {
    formError.textContent = '';
    const name    = nameInput.value.trim();
    const desc    = descInput.value.trim();
    const content = contentInput.value.trim();

    if (!name) {
      formError.textContent = 'Skill name is required.';
      nameInput.focus();
      return;
    }
    if (!content) {
      formError.textContent = 'Content cannot be empty.';
      contentInput.focus();
      return;
    }

    // Use editing ID if present, otherwise slugify name
    const id  = editingSkillId ? editingSkillId : name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    
    // Reconstruct a valid .md raw so the content script can use it identically
    const raw = `---\nname: "${name}"\ndescription: "${desc || 'No description provided.'}"\n---\n${content}`;

    await saveSkill({ id, name, description: desc || 'No description provided.', content, raw });

    // Reset form state
    nameInput.value    = '';
    descInput.value    = '';
    contentInput.value = '';
    editingSkillId     = null;
    saveBtn.innerHTML  = `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="14" height="14"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg> Save Skill`;
    
    // Update label tab if it was changed
    document.querySelectorAll('.tab-btn')[1].innerHTML = `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="14" height="14"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg> Create New`;

    await renderSkills();

    // Switch back to Upload tab to show the new skill in the list
    document.querySelectorAll('.tab-btn')[0].click();
  });

  // ── HELPERS ──
  function parseMarkdown(content) {
    const frontmatterMatch = content.match(/^---\n([\s\S]+?)\n---/);
    let metadata = {};
    if (frontmatterMatch) {
      const yaml = frontmatterMatch[1];
      const nm   = yaml.match(/name:\s*(.+)/);
      const dm   = yaml.match(/description:\s*(.+)/);
      if (nm) metadata.name        = nm[1].trim().replace(/^["']|["']$/g, '');
      if (dm) metadata.description = dm[1].trim().replace(/^["']|["']$/g, '');
    }
    return {
      metadata,
      content: frontmatterMatch ? content.replace(frontmatterMatch[0], '').trim() : content
    };
  }

  async function renderSkills() {
    skillsList.innerHTML = '';
    const skills = await getAllSkills();
    skillCount.textContent = skills.length;

    skills.forEach(skill => {
      const div = document.createElement('div');
      div.className = 'skill-card';

      const info = document.createElement('div');
      info.className = 'skill-info';

      const title = document.createElement('div');
      title.className = 'skill-name';
      title.textContent = skill.name;

      const desc = document.createElement('div');
      desc.className = 'skill-desc';
      desc.textContent = skill.description;

      info.appendChild(title);
      info.appendChild(desc);

      const actionsContainer = document.createElement('div');
      actionsContainer.className = 'skill-actions';
      actionsContainer.style.display = 'flex';
      actionsContainer.style.gap = '4px';

      const editBtn = document.createElement('button');
      editBtn.className = 'icon-btn edit-btn';
      editBtn.title = 'Edit skill';
      editBtn.innerHTML = `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>`;
      editBtn.onclick = () => {
        editingSkillId = skill.id;
        nameInput.value = skill.name;
        descInput.value = skill.description;
        contentInput.value = skill.content || ''; // fallback if old structure didn't save content
        
        // Update UI logic
        document.querySelectorAll('.tab-btn')[1].innerHTML = `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="14" height="14"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg> Edit Skill`;
        saveBtn.innerHTML = `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="14" height="14"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg> Update Skill`;
        document.querySelectorAll('.tab-btn')[1].click();
      };

      const delBtn = document.createElement('button');
      delBtn.className = 'icon-btn delete-btn';
      delBtn.title = 'Delete skill';
      delBtn.innerHTML = `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>`;
      delBtn.onclick = async () => {
        if(editingSkillId === skill.id) {
           // Si está editando y lo elimina, limpiar el formulario
           editingSkillId = null;
           nameInput.value = ''; descInput.value = ''; contentInput.value = '';
           document.querySelectorAll('.tab-btn')[1].innerHTML = `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="14" height="14"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg> Create New`;
           saveBtn.innerHTML = `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="14" height="14"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg> Save Skill`;
        }
        await deleteSkill(skill.id);
        await renderSkills();
      };

      actionsContainer.appendChild(editBtn);
      actionsContainer.appendChild(delBtn);
      
      div.appendChild(info);
      div.appendChild(actionsContainer);
      skillsList.appendChild(div);
    });
  }
});
