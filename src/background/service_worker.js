import { getAllSkills } from '../db.js';

// Message listener to connect content script with the background worker
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'GET_SKILLS') {
    // Return all available skills to the content script so it can construct the prompt
    getAllSkills()
      .then(skills => {
        sendResponse({ success: true, skills });
      })
      .catch(error => {
        console.error("Error retrieving skills:", error);
        sendResponse({ success: false, error: error.toString() });
      });
    
    return true; // Keep message channel open for async response
  }
});
