console.log("⚡ Agent Skills Extension content script loaded.");

let isSendingProgrammatically = false;
let extensionEnabled = true;

// ── GET TOGGLE STATE ──
chrome.storage.local.get(['extensionEnabled'], (result) => {
  if (result.extensionEnabled !== undefined) {
    extensionEnabled = result.extensionEnabled;
  }
});
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local' && changes.extensionEnabled) {
    extensionEnabled = changes.extensionEnabled.newValue;
  }
});

// Intercept 'Enter' key in the chat input
document.addEventListener('keydown', async (e) => {
  if (!extensionEnabled) return; // Bail early, let native Gemini logic run
  if (isSendingProgrammatically) return;

  const target = e.target;
  const isInputArea = target.closest('.ql-editor');
  
  if (isInputArea && e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    e.stopPropagation();
    
    const editor = target.closest('.ql-editor');
    const userPrompt = editor.innerText;
    
    if (!userPrompt.trim()) return;

    await processAndSendPrompt(editor, userPrompt);
  }
}, true);

// Intercept 'Click' on the Send button
document.addEventListener('click', async (e) => {
  if (!extensionEnabled) return; // Bail early
  if (isSendingProgrammatically) return;
  
  const sendBtn = e.target.closest('.send-button');
  if (sendBtn) {
    e.preventDefault();
    e.stopPropagation();
    
    const editor = document.querySelector('.ql-editor');
    const userPrompt = editor ? editor.innerText : '';
    if (userPrompt.trim()) {
      await processAndSendPrompt(editor, userPrompt);
    }
  }
}, true);

/**
 * Orchestrates fetching skills and prepending them to the prompt.
 */
async function processAndSendPrompt(editor, userPrompt) {
  if (isSendingProgrammatically) return; // Prevent loop

  // 1. Fetch skills from background DB
  const rawResponse = await new Promise((resolve) => {
    chrome.runtime.sendMessage({ action: 'GET_SKILLS' }, resolve);
  });
  
  const skills = rawResponse?.skills || [];
  
  // TODO: Phase 2 - Implement Deep DOM manipulation to invoke Semantic Router (Fast Model) 
  // via the UI Model Selector.
  // For Phase 1, we will inject all skills if present to test interop.
  
  let finalPrompt = userPrompt;
  if (skills.length > 0) {
     const skillsMeta = skills.map(s => `- ID: "${s.id}" | Name: "${s.name}" | Description: "${s.description}"`).join('\n');
     finalPrompt = `You are a Semantic Router. Your job is to analyze the [USER REQUEST] and decide which of the available [AGENT SKILLS] are needed to correctly answer or fulfill the request.

[AVAILABLE AGENT SKILLS]
${skillsMeta}

[USER REQUEST]
${userPrompt}

Analyze the request carefully. Return ONE valid JSON array containing the 'ID' strings of the relevant skills that should be activated. If no skills apply, return an empty array [].
DO NOT output any other text or reasoning, ONLY the JSON array.
Respond strictly in JSON format. Example: ["ui-canvas", "other-skill"]`;
  }
  
  isSendingProgrammatically = true;
  
  // 1.5 Switch to Fast model if requested
  if (skills.length > 0) {
    const switched = await switchToFastModel();
    if (!switched) {
        // Fallback or handle failure
    }
  }
  
  // 2. Inject final prompt into Quill editor safely using innerText (preserves newlines and triggers React reliably)
  editor.focus();
  editor.innerText = finalPrompt;
  
  // 3. Dispatch input event so the internal React/Wiz framework acknowledges state
  editor.dispatchEvent(new Event('input', { bubbles: true }));
  
  // 4. Trigger Send button programmatically after UI state reflow
  setTimeout(() => {
    const sendButton = document.querySelector('.send-button');
    if (sendButton && !sendButton.disabled && skills.length > 0) {
      sendButton.click();
      
      // If skills exist, start observing for the JSON response
      observeRouterResponse(skills, userPrompt);
    } else if (sendButton && skills.length === 0) {
      // Just fallback send
      sendButton.click();
    }
    isSendingProgrammatically = false;
  }, 100);
}

let originalModelText = '';

/**
 * Attempts to intelligently switch the UI model dropdown to Fast mode.
 */
async function switchToFastModel() {
  const trigger = document.querySelector('.input-area-switch');
  if (!trigger) {
    console.warn("Agent Skills: Model selector not found.");
    return false;
  }
  
  originalModelText = trigger.textContent.trim();
  
  // Check if it's already on Fast
  if (trigger.textContent.includes('Fast')) {
    return true;
  }

  // Open the dropdown menu
  trigger.click();
  
  // Poll until it renders
  for (let i = 0; i < 20; i++) {
    await new Promise(r => setTimeout(r, 50));
    const options = [...document.querySelectorAll('.bard-mode-list-button')];
    const fastOption = options.find(el => el.innerText.includes('Fast'));
    
    if (fastOption) {
      fastOption.click();
      // Brief pause to allow React state to settle
      await new Promise(r => setTimeout(r, 200));
      return true;
    }
  }
  
  // Close menu if it fails
  trigger.click(); 
  return false;
}

/**
 * Restores the originally selected model before routing.
 */
async function restoreOriginalModel() {
  if (!originalModelText) return true;
  
  const trigger = document.querySelector('.input-area-switch');
  if (!trigger) return false;
  
  if (trigger.textContent.includes(originalModelText)) return true;
  
  trigger.click();
  for (let i = 0; i < 20; i++) {
    await new Promise(r => setTimeout(r, 50));
    const options = [...document.querySelectorAll('.bard-mode-list-button')];
    const option = options.find(el => el.innerText.includes(originalModelText));
    if (option) {
      option.click();
      await new Promise(r => setTimeout(r, 200));
      return true;
    }
  }
  trigger.click();
  return false;
}

/**
 * Observes the DOM to detect when Gemini finishes generating the routing JSON,
 * hides the interaction, and dispatches the final prompt.
 */
function observeRouterResponse(allSkills, originalUserPrompt) {
  // Flag to ensure we only capture it once
  let routed = false; 

  const observer = new MutationObserver(async (mutations) => {
    if (routed) return;

    // Check if the "Stop" button disappeared (meaning generation finished)
    const isGenerating = !!document.querySelector('button.send-button.stop');
    
    if (!isGenerating) {
      const lastTurn = document.querySelector('.chat-history .conversation-container:last-child');
      if (!lastTurn) return;

      const responseElement = lastTurn.querySelector('.model-response-text');
      if (responseElement) {
        const rawResponse = responseElement.innerText.trim();
        
        // Very basic JSON validation array
        if (rawResponse.startsWith('[') && rawResponse.endsWith(']')) {
          routed = true;
          observer.disconnect();
          
          lastTurn.style.display = 'none'; // Hide routing exchange visually
          console.log('⚡ Agent Skills: Detected routing response:', rawResponse);
          
          let selectedSkillIds = [];
          try {
            selectedSkillIds = JSON.parse(rawResponse);
          } catch (e) {
            console.error('Agent Skills: Could not parse Router JSON', e);
          }
          
          // Wait briefly for React to finish re-enabling the UI before injecting
          setTimeout(async () => {
            await restoreOriginalModel();
            await sendFinalAugmentedPrompt(selectedSkillIds, allSkills, originalUserPrompt);
          }, 400);
        }
      }
    }
  });

  observer.observe(document.body, { childList: true, subtree: true });
}

/**
 * Builds the final prompt with the actually needed skills and sends it.
 */
async function sendFinalAugmentedPrompt(selectedSkillIds, allSkills, originalUserPrompt) {
  const activeSkills = allSkills.filter(s => selectedSkillIds.includes(s.id));
  
  let finalPrompt = originalUserPrompt;
  if (activeSkills.length > 0) {
    const contextBlocks = activeSkills.map(s => s.raw).join('\n\n');
    finalPrompt = `[AGENT SKILLS CONTEXT]\n${contextBlocks}\n\n[USER REQUEST]\n${originalUserPrompt}`;
  }

  isSendingProgrammatically = true;
  
  const editor = document.querySelector('.ql-editor');
  if (!editor) return;

  editor.focus();
  editor.innerText = finalPrompt;
  editor.dispatchEvent(new Event('input', { bubbles: true }));
  
  // Trigger send with a longer delay to ensure React state caught up
  setTimeout(() => {
    const sendButton = document.querySelector('.send-button');
    if (sendButton && !sendButton.disabled) {
      sendButton.click();
      
      // Replace technical text with Chips UI visually
      if (activeSkills.length > 0) {
        console.log("⚡ Agent Skills Activated:", selectedSkillIds);
        formatFinalPromptVisually(activeSkills);
      }
    }
    isSendingProgrammatically = false;
  }, 400);
}

let currentActiveSkillsForUI = [];
let isVisualObserverAttached = false;

/**
 * Muta el DOM en tiempo real para interceptar la burbuja del usuario.
 * Observador persistente: sobrevive a los re-renders (optimistic UI) del framework React de Gemini.
 */
function formatFinalPromptVisually(activeSkills) {
  currentActiveSkillsForUI = activeSkills; // Update global state for consecutive renders
  
  if (isVisualObserverAttached) return;
  isVisualObserverAttached = true;
  
  const observer = new MutationObserver(() => {
    const userQueries = document.querySelectorAll('.chat-history .user-query-container');
    
    userQueries.forEach(queryContainer => {
      const contentDiv = queryContainer.querySelector('.message-content') || 
                         queryContainer.querySelector('[data-message-content]') ||
                         queryContainer;
                         
      const textSnapshot = contentDiv.innerText;

      if (textSnapshot && textSnapshot.includes('[AGENT SKILLS CONTEXT]') && textSnapshot.includes('[USER REQUEST]')) {
        
        // Anti-infinite loop: check if we already injected our wrapper in this exact tree
        if (contentDiv.querySelector('.agent-chips-wrapper')) return;

        // Construcción del HTML de los Chips (Pills)
        const chipsHtml = currentActiveSkillsForUI.map(skill => 
          `<div class="agent-chip"><span class="agent-chip-icon">⚡</span> ${skill.name}</div>`
        ).join('');
        
        const chipsWrapper = `<div class="agent-chips-wrapper" style="margin-bottom: 12px; display: flex; flex-wrap: wrap;">${chipsHtml}</div>`;

        // Extracción del prompt original del usuario
        const splitText = textSnapshot.split('[USER REQUEST]');
        const userRealPrompt = splitText.length > 1 ? splitText[1].trim() : textSnapshot;

        // Buscar el nodo exacto que contenga el texto para no romper bordes
        const treeWalker = document.createTreeWalker(contentDiv, NodeFilter.SHOW_ELEMENT, {
          acceptNode: function(node) {
            if (node.innerText && node.innerText.includes('[AGENT SKILLS CONTEXT]') && node.children.length === 0) {
              return NodeFilter.FILTER_ACCEPT;
            }
            return NodeFilter.FILTER_SKIP;
          }
        });
        
        const targetNode = treeWalker.nextNode() || contentDiv;
        
        if (targetNode) {
          // Reemplazar de forma segura
          targetNode.innerHTML = chipsWrapper;
          
          const realTextNode = document.createElement('div');
          realTextNode.style.whiteSpace = 'pre-wrap';
          realTextNode.textContent = userRealPrompt;
          
          targetNode.appendChild(realTextNode);
        }
      }
    });
  });

  observer.observe(document.body, { childList: true, subtree: true });
}
