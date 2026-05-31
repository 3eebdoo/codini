/**
 * PERSONAL HUB - CORE LOGIC
 * High-performance, self-contained application engine.
 * Handles client-side image compression, real-time customizer synchronization,
 * drag-and-drop reordering, theme engines, and JSON backup utilities.
 */

// Application State
let state = {
    displayName: "Alex Rivers",
    username: "@alexrivers",
    bio: "Digital Artist & Creative Developer. Designing interfaces that feel alive. Welcome to my personal hub!",
    accentColor: "#6366f1",
    darkMode: false,
    socials: [
        { id: "s1", platform: "Instagram", url: "https://instagram.com" },
        { id: "s2", platform: "TikTok", url: "https://tiktok.com" },
        { id: "s3", platform: "Facebook", url: "https://facebook.com" },
        { id: "s4", platform: "YouTube", url: "https://youtube.com" },
        { id: "s5", platform: "X / Twitter", url: "https://x.com" },
        { id: "s6", platform: "LinkedIn", url: "https://linkedin.com" }
    ],
    gallery: [],
    avatar: "" // base64 representation of profile avatar
};

// DOM Cache
const DOM = {
    html: document.documentElement,
    body: document.body,
    
    // View elements
    profileImg: document.getElementById('profile-img'),
    profileDisplayNameText: document.getElementById('profile-display-name-text'),
    profileUsernameText: document.getElementById('profile-username-text'),
    profileBioText: document.getElementById('profile-bio-text'),
    linksContainer: document.getElementById('links-container'),
    galleryGrid: document.getElementById('gallery-grid'),
    galleryDropzone: document.getElementById('gallery-dropzone'),
    
    // Customizer panel
    customizerPanel: document.getElementById('customizer-panel'),
    editModeCheckbox: document.getElementById('edit-mode-checkbox'),
    inputDisplayName: document.getElementById('input-display-name'),
    inputUsername: document.getElementById('input-username'),
    inputBio: document.getElementById('input-bio'),
    customColorInput: document.getElementById('input-custom-color'),
    sidebarLinksList: document.getElementById('sidebar-links-list'),
    
    // Form buttons / triggers
    toggleEditBtn: document.getElementById('toggle-edit-btn'),
    toggleThemeBtn: document.getElementById('toggle-theme-btn'),
    togglePanelBtn: document.getElementById('toggle-panel-btn'),
    customizerCloseBtn: document.getElementById('customizer-close-btn'),
    avatarEditTrigger: document.getElementById('avatar-edit-trigger'),
    
    // Add link subform
    addLinkTitle: document.getElementById('add-link-title'),
    addLinkUrl: document.getElementById('add-link-url'),
    submitNewLink: document.getElementById('submit-new-link'),
    
    // Data operations
    exportJsonBtn: document.getElementById('export-json-btn'),
    importJsonBtnTrigger: document.getElementById('import-json-btn-trigger'),
    
    // Hidden inputs
    avatarFileInput: document.getElementById('avatar-file-input'),
    galleryFileInput: document.getElementById('gallery-file-input'),
    importJsonInput: document.getElementById('import-json-input'),
    
    // Lightbox modal
    lightbox: document.getElementById('lightbox'),
    lightboxImg: document.getElementById('lightbox-img'),
    lightboxCloseBtn: document.getElementById('lightbox-close-btn'),
    
    // Toast
    toast: document.getElementById('toast'),
    toastText: document.getElementById('toast-text')
};

// Initial Setup & Event Listeners
window.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    // 1. Load Data from LocalStorage
    const savedData = localStorage.getItem('personal_hub_profile_data');
    if (savedData) {
        try {
            state = JSON.parse(savedData);
        } catch (e) {
            console.error("Failed to parse saved profile data. Reverting to default.", e);
        }
    } else {
        // First load: Prepopulate some high-quality mockup gallery items drawn inside client-side canvas
        generateDefaultMockupGallery();
    }

    // 2. Initialize Views and Inputs based on State
    applyAccentColor(state.accentColor || '#6366f1');
    applyDarkMode(state.darkMode);
    syncStateToCustomizerInputs();
    renderProfileView();
    renderSidebarLinkManager();

    // 3. Register Event Handlers
    registerCoreEvents();
    registerCustomizerEvents();
    registerDragAndDropUploadEvents();
    registerLinkDragAndDropEvents();
    registerLightboxEvents();
    
    // Trigger entrance animation for header
    DOM.body.style.opacity = 1;
}

// ----------------------------------------------------
// DEFAULT MOCKUP GALLERY GENERATOR
// ----------------------------------------------------
// Generates beautiful gradients in canvas as default gallery base64 images so the initial state looks stunning!
function generateDefaultMockupGallery() {
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');
    
    const gradients = [
        ['#4f46e5', '#ec4899'], // Indigo to Pink
        ['#10b981', '#06b6d4'], // Emerald to Cyan
        ['#f59e0b', '#ef4444'], // Amber to Red
        ['#8b5cf6', '#3b82f6']  // Violet to Blue
    ];
    
    state.gallery = gradients.map((colors, i) => {
        // Draw artistic gradient card
        const grad = ctx.createLinearGradient(0, 0, 400, 400);
        grad.addColorStop(0, colors[0]);
        grad.addColorStop(1, colors[1]);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 400, 400);
        
        // Draw geometric elements to make it look premium
        ctx.strokeStyle = 'rgba(255,255,255,0.15)';
        ctx.lineWidth = 2;
        ctx.strokeRect(40, 40, 320, 320);
        
        ctx.beginPath();
        ctx.arc(200, 200, 80, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 24px "Outfit", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`Project 0${i+1}`, 200, 208);
        
        return {
            id: `g_default_${Date.now()}_${i}`,
            src: canvas.toDataURL('image/jpeg', 0.8)
        };
    });
    
    saveState();
}

// ----------------------------------------------------
// STATE PERSISTENCE & RENDERERS
// ----------------------------------------------------
function saveState() {
    localStorage.setItem('personal_hub_profile_data', JSON.stringify(state));
}

// Render dynamic public view contents
function renderProfileView() {
    // 1. Profile header details
    DOM.profileDisplayNameText.innerHTML = escapeHTML(state.displayName) + ' <i class="fa-solid fa-circle-check" style="font-size: 16px; color: var(--accent-color); vertical-align: middle;"></i>';
    DOM.profileUsernameText.textContent = escapeHTML(state.username);
    DOM.profileBioText.textContent = state.bio; // keep whitespaces

    // Avatar image
    if (state.avatar) {
        DOM.profileImg.src = state.avatar;
    } else {
        // Default modern initial SVG avatar
        DOM.profileImg.src = `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 100 100'><rect width='100' height='100' fill='${encodeURIComponent(state.accentColor)}'/><text x='50%' y='55%' font-family='sans-serif' font-size='32' fill='white' text-anchor='middle' font-weight='bold'>${escapeHTML(state.displayName.slice(0,2).toUpperCase())}</text></svg>`;
    }

    // 2. Render Social Links grid
    DOM.linksContainer.innerHTML = '';
    if (state.socials.length === 0) {
        DOM.linksContainer.innerHTML = `
            <div class="link-card" style="justify-content: center; cursor: default; border-style: dashed;">
                <span class="link-title" style="color: var(--text-muted);">No social links added yet</span>
            </div>
        `;
    } else {
        state.socials.forEach(link => {
            const card = document.createElement('a');
            card.className = 'link-card';
            card.href = link.url;
            card.target = '_blank';
            card.rel = 'noopener noreferrer';
            card.setAttribute('data-id', link.id);
            
            // Get proper icon
            const iconClass = getPlatformIcon(link.platform, link.url);
            
            card.innerHTML = `
                <div class="link-drag-handle" title="Drag to reorder" aria-label="Drag link to reorder">
                    <i class="fa-solid fa-grip-vertical"></i>
                </div>
                <div class="link-icon-container">
                    <i class="${iconClass}"></i>
                </div>
                <div class="link-details">
                    <span class="link-title">${escapeHTML(link.platform)}</span>
                    <span class="link-subtitle">${escapeHTML(link.url)}</span>
                </div>
                <div class="link-arrow">
                    <i class="fa-solid fa-arrow-right-long"></i>
                </div>
            `;
            
            DOM.linksContainer.appendChild(card);
        });
    }

    // 3. Render Image Gallery grid
    DOM.galleryGrid.innerHTML = '';
    if (state.gallery.length === 0) {
        DOM.galleryGrid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-muted); font-size: 14px; border: 1px dashed var(--border-card); border-radius: var(--border-radius-md);">
                <i class="fa-solid fa-images" style="font-size: 24px; margin-bottom: 8px; display: block; opacity: 0.5;"></i>
                Showcase is currently empty.
            </div>
        `;
    } else {
        state.gallery.forEach(item => {
            const el = document.createElement('div');
            el.className = 'gallery-item';
            el.setAttribute('data-id', item.id);
            
            el.innerHTML = `
                <img src="${item.src}" alt="Gallery Image" loading="lazy">
                <button type="button" class="gallery-delete-btn" title="Delete image" aria-label="Delete image">
                    <i class="fa-solid fa-trash-can"></i>
                </button>
                <div class="gallery-overlay">
                    <div class="gallery-overlay-icon">
                        <i class="fa-solid fa-expand"></i>
                    </div>
                </div>
            `;
            
            // Lightbox trigger (only outside edit mode)
            el.addEventListener('click', (e) => {
                if (DOM.body.classList.contains('edit-mode')) return;
                // Check if delete button was clicked
                if (e.target.closest('.gallery-delete-btn')) return;
                
                openLightbox(item.src);
            });
            
            // Delete trigger
            const delBtn = el.querySelector('.gallery-delete-btn');
            delBtn.addEventListener('click', () => {
                deleteGalleryImage(item.id);
            });
            
            DOM.galleryGrid.appendChild(el);
        });
    }
}

// Render dynamic customizer sidebar link list
function renderSidebarLinkManager() {
    DOM.sidebarLinksList.innerHTML = '';
    if (state.socials.length === 0) {
        DOM.sidebarLinksList.innerHTML = `
            <p style="text-align: center; font-size: 12px; color: var(--text-muted); padding: 12px 0;">No active links. Create one below!</p>
        `;
        return;
    }

    state.socials.forEach(link => {
        const item = document.createElement('div');
        item.className = 'sidebar-link-item';
        item.setAttribute('draggable', 'true');
        item.setAttribute('data-id', link.id);
        
        const iconClass = getPlatformIcon(link.platform, link.url);
        
        item.innerHTML = `
            <div class="sidebar-link-handle">
                <i class="fa-solid fa-grip-vertical"></i>
            </div>
            <div class="link-icon-container" style="width:32px; height:32px; font-size:14px; margin-right:8px;">
                <i class="${iconClass}"></i>
            </div>
            <div class="sidebar-link-info">
                <span class="sidebar-link-name">${escapeHTML(link.platform)}</span>
                <span class="sidebar-link-url">${escapeHTML(link.url)}</span>
            </div>
            <button class="sidebar-link-delete" title="Delete link" aria-label="Delete link">
                <i class="fa-solid fa-trash-can"></i>
            </button>
        `;
        
        // Delete button listener
        item.querySelector('.sidebar-link-delete').addEventListener('click', () => {
            deleteSocialLink(link.id);
        });
        
        DOM.sidebarLinksList.appendChild(item);
    });
}

function syncStateToCustomizerInputs() {
    DOM.inputDisplayName.value = state.displayName;
    DOM.inputUsername.value = state.username;
    DOM.inputBio.value = state.bio;
    DOM.customColorInput.value = state.accentColor;
    
    // Preselect accent preset border if matching active accent
    document.querySelectorAll('.preset-color').forEach(btn => {
        if (btn.getAttribute('data-color').toLowerCase() === state.accentColor.toLowerCase()) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

// ----------------------------------------------------
// CORE DOM INTERACTIONS (TOGGLES, THEMES)
// ----------------------------------------------------
function registerCoreEvents() {
    // 1. Toggle Customizer panel
    DOM.togglePanelBtn.addEventListener('click', () => {
        DOM.customizerPanel.classList.add('active');
    });
    
    DOM.customizerCloseBtn.addEventListener('click', () => {
        DOM.customizerPanel.classList.remove('active');
    });

    // Close panel when clicking outside on mobile
    document.addEventListener('click', (e) => {
        if (DOM.customizerPanel.classList.contains('active')) {
            if (!DOM.customizerPanel.contains(e.target) && !DOM.togglePanelBtn.contains(e.target)) {
                DOM.customizerPanel.classList.remove('active');
            }
        }
    });

    // 2. Toggle Dark Mode (Button)
    DOM.toggleThemeBtn.addEventListener('click', () => {
        const turnOn = DOM.html.getAttribute('data-theme') !== 'dark';
        applyDarkMode(turnOn);
        state.darkMode = turnOn;
        saveState();
        showToast(turnOn ? "Switched to Dark Theme" : "Switched to Light Theme");
    });

    // 3. Toggle Edit Mode (Header Pen Button)
    DOM.toggleEditBtn.addEventListener('click', () => {
        const isEditing = DOM.body.classList.toggle('edit-mode');
        DOM.editModeCheckbox.checked = isEditing;
        DOM.toggleEditBtn.classList.toggle('primary', isEditing);
        
        // Style changes or toasts
        if (isEditing) {
            DOM.toggleEditBtn.style.color = 'var(--accent-color)';
            DOM.toggleEditBtn.style.borderColor = 'var(--accent-color)';
            showToast("Edit Mode Enabled - Customise inline or in settings");
            // Auto open panel to guide user
            DOM.customizerPanel.classList.add('active');
        } else {
            DOM.toggleEditBtn.style.color = '';
            DOM.toggleEditBtn.style.borderColor = '';
            showToast("View Mode Activated");
        }
        
        renderProfileView(); // Update elements styles
    });

    // Synchronize Edit Mode sidebar switch checkbox with Header Edit button
    DOM.editModeCheckbox.addEventListener('change', () => {
        const isEditing = DOM.editModeCheckbox.checked;
        if (isEditing) {
            DOM.body.classList.add('edit-mode');
            DOM.toggleEditBtn.classList.add('primary');
            DOM.toggleEditBtn.style.color = 'var(--accent-color)';
            DOM.toggleEditBtn.style.borderColor = 'var(--accent-color)';
        } else {
            DOM.body.classList.remove('edit-mode');
            DOM.toggleEditBtn.classList.remove('primary');
            DOM.toggleEditBtn.style.color = '';
            DOM.toggleEditBtn.style.borderColor = '';
        }
        renderProfileView();
    });

    // Inline Click to edit triggered directly on page elements (Header display name/bio)
    document.querySelectorAll('.inline-editable').forEach(el => {
        el.addEventListener('click', () => {
            if (!DOM.body.classList.contains('edit-mode')) return;
            
            // Open settings panel and focus the matching field
            DOM.customizerPanel.classList.add('active');
            const targetField = el.getAttribute('data-edit-field');
            
            if (targetField === 'displayName') {
                DOM.inputDisplayName.focus();
                DOM.inputDisplayName.select();
            } else if (targetField === 'username') {
                DOM.inputUsername.focus();
                DOM.inputUsername.select();
            } else if (targetField === 'bio') {
                DOM.inputBio.focus();
                DOM.inputBio.select();
            }
        });
    });
}

function applyDarkMode(enabled) {
    if (enabled) {
        DOM.html.setAttribute('data-theme', 'dark');
        DOM.toggleThemeBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
    } else {
        DOM.html.setAttribute('data-theme', 'light');
        DOM.toggleThemeBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
    }
}

function applyAccentColor(hexColor) {
    DOM.html.style.setProperty('--accent-color', hexColor);
    
    // Hex to RGB conversion for glass translucent colors
    const rgb = hexToRgb(hexColor);
    if (rgb) {
        DOM.html.style.setProperty('--accent-color-rgb', `${rgb.r}, ${rgb.g}, ${rgb.b}`);
    }
    
    // Approximate hover color - darken hex
    const darkerColor = darkenHexColor(hexColor, 15);
    DOM.html.style.setProperty('--accent-hover', darkerColor);
}

// ----------------------------------------------------
// SIDEBAR CUSTOMIZER PANEL ACTIONS & FORMS
// ----------------------------------------------------
function registerCustomizerEvents() {
    // 1. Live text inputs update
    DOM.inputDisplayName.addEventListener('input', () => {
        state.displayName = DOM.inputDisplayName.value.trim() || "Jane Doe";
        DOM.profileDisplayNameText.innerHTML = escapeHTML(state.displayName) + ' <i class="fa-solid fa-circle-check" style="font-size: 16px; color: var(--accent-color); vertical-align: middle;"></i>';
        saveState();
    });

    DOM.inputUsername.addEventListener('input', () => {
        let val = DOM.inputUsername.value.trim();
        if (val && !val.startsWith('@')) val = '@' + val;
        state.username = val || "@username";
        DOM.profileUsernameText.textContent = escapeHTML(state.username);
        saveState();
    });

    DOM.inputBio.addEventListener('input', () => {
        state.bio = DOM.inputBio.value;
        DOM.profileBioText.textContent = state.bio;
        saveState();
    });

    // 2. Preset color selection
    document.querySelectorAll('.preset-color').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.preset-color').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const color = btn.getAttribute('data-color');
            DOM.customColorInput.value = color;
            state.accentColor = color;
            applyAccentColor(color);
            saveState();
            
            // Re-render logo avatar if present
            renderProfileView();
        });
    });

    // 3. Custom color input picker
    DOM.customColorInput.addEventListener('input', () => {
        // Deselect presets
        document.querySelectorAll('.preset-color').forEach(b => b.classList.remove('active'));
        
        const color = DOM.customColorInput.value;
        state.accentColor = color;
        applyAccentColor(color);
        saveState();
        
        // Re-render logo avatar if present
        renderProfileView();
    });

    // 4. Submitting a new social link
    DOM.submitNewLink.addEventListener('click', () => {
        const title = DOM.addLinkTitle.value.trim();
        let url = DOM.addLinkUrl.value.trim();
        
        if (!title || !url) {
            showToast("Please fill in both platform name and URL", true);
            return;
        }

        // Support telephone and email protocol detection
        if (/^tel:/i.test(url)) {
            // Keep tel: prefix as is
        } else if (/^mailto:/i.test(url)) {
            // Keep mailto: prefix as is
        } else if (/^\+?[0-9\s\-()]{7,20}$/.test(url)) {
            // Raw phone number! Format it as tel: link
            url = 'tel:' + url.replace(/[\s\-()]/g, '');
        } else if (!/^https?:\/\//i.test(url)) {
            // Standard web URL missing protocol prefix
            url = 'https://' + url;
        }

        const newLink = {
            id: `s_${Date.now()}`,
            platform: title,
            url: url
        };

        state.socials.push(newLink);
        saveState();
        
        // Render
        renderProfileView();
        renderSidebarLinkManager();
        
        // Clean fields
        DOM.addLinkTitle.value = '';
        DOM.addLinkUrl.value = '';
        
        showToast("Social Link added successfully!");
    });

    // 5. Profile Picture trigger upload
    DOM.avatarEditTrigger.addEventListener('click', () => {
        DOM.avatarFileInput.click();
    });

    DOM.avatarFileInput.addEventListener('change', () => {
        const file = DOM.avatarFileInput.files[0];
        if (!file) return;

        showToast("Compressing & updating avatar...");
        
        // Compress avatar to high quality max 250px square base64
        compressImage(file, 250, 250, 0.75, (base64Result) => {
            state.avatar = base64Result;
            saveState();
            renderProfileView();
            showToast("Profile avatar updated!");
        });
    });

    // 6. Backup JSON Export action
    DOM.exportJsonBtn.addEventListener('click', () => {
        try {
            const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
            const dlAnchorElem = document.createElement('a');
            dlAnchorElem.setAttribute("href", dataStr);
            dlAnchorElem.setAttribute("download", `personal_hub_profile_${state.username.replace('@', '')}.json`);
            dlAnchorElem.click();
            showToast("Backup exported successfully!");
        } catch (e) {
            showToast("Failed to export setup JSON", true);
        }
    });

    // 7. Restore JSON Import action
    DOM.importJsonBtnTrigger.addEventListener('click', () => {
        DOM.importJsonInput.click();
    });

    DOM.importJsonInput.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const imported = JSON.parse(e.target.result);
                
                // Validate required parameters structure
                if (!imported.displayName || !imported.username || !Array.isArray(imported.socials) || !Array.isArray(imported.gallery)) {
                    showToast("Invalid JSON schema. Missing required profile keys.", true);
                    return;
                }

                state = {
                    displayName: imported.displayName,
                    username: imported.username,
                    bio: imported.bio || "",
                    accentColor: imported.accentColor || "#6366f1",
                    darkMode: !!imported.darkMode,
                    socials: imported.socials,
                    gallery: imported.gallery,
                    avatar: imported.avatar || ""
                };

                saveState();
                
                // Refresh full application UI
                applyAccentColor(state.accentColor);
                applyDarkMode(state.darkMode);
                syncStateToCustomizerInputs();
                renderProfileView();
                renderSidebarLinkManager();
                
                showToast("Profile layout restored successfully!");
            } catch (err) {
                showToast("Failed to parse JSON file.", true);
            }
        };
        reader.readAsText(file);
    });
}

// ----------------------------------------------------
// LINK MANAGEMENT FUNCTIONS
// ----------------------------------------------------
function deleteSocialLink(id) {
    state.socials = state.socials.filter(link => link.id !== id);
    saveState();
    renderProfileView();
    renderSidebarLinkManager();
    showToast("Link removed");
}

// ----------------------------------------------------
// GALLERY IMAGES OPERATIONS
// ----------------------------------------------------
function deleteGalleryImage(id) {
    state.gallery = state.gallery.filter(item => item.id !== id);
    saveState();
    renderProfileView();
    showToast("Gallery image deleted");
}

// Register dropzone upload events for image files
function registerDragAndDropUploadEvents() {
    const dropzone = DOM.galleryDropzone;
    
    // Direct click trigger
    dropzone.addEventListener('click', () => {
        DOM.galleryFileInput.click();
    });

    DOM.galleryFileInput.addEventListener('change', () => {
        handleFilesUpload(DOM.galleryFileInput.files);
    });

    // Drag-over styling hooks
    ['dragenter', 'dragover'].forEach(eventName => {
        dropzone.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
            dropzone.classList.add('dragover');
        }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropzone.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
            dropzone.classList.remove('dragover');
        }, false);
    });

    dropzone.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        handleFilesUpload(files);
    }, false);
}

function handleFilesUpload(files) {
    if (!files.length) return;
    
    const imageFiles = Array.from(files).filter(file => file.type.startsWith('image/'));
    
    if (imageFiles.length === 0) {
        showToast("Please select only valid image files.", true);
        return;
    }

    showToast(`Uploading and compressing ${imageFiles.length} image(s)...`);

    let processedCount = 0;
    
    imageFiles.forEach(file => {
        // Compress images using canvas. Gallery image standard 800px max, WebP/JPEG 0.70 compression.
        compressImage(file, 800, 800, 0.70, (base64Result) => {
            state.gallery.push({
                id: `g_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                src: base64Result
            });
            
            processedCount++;
            
            // Render when all uploaded images are compressed to base64
            if (processedCount === imageFiles.length) {
                saveState();
                renderProfileView();
                showToast("Images successfully added to showcase!");
            }
        });
    });
}

// ----------------------------------------------------
// HTML5 CANVAS IMAGE COMPRESSOR ENGINE
// ----------------------------------------------------
function compressImage(file, maxWidth, maxHeight, quality, callback) {
    const reader = new FileReader();
    reader.onload = function(event) {
        const img = new Image();
        img.onload = function() {
            // Calculate best fit dimensions maintaining aspect ratio
            let width = img.width;
            let height = img.height;
            
            if (width > height) {
                if (width > maxWidth) {
                    height = Math.round((height * maxWidth) / width);
                    width = maxWidth;
                }
            } else {
                if (height > maxHeight) {
                    width = Math.round((width * maxHeight) / height);
                    height = maxHeight;
                }
            }
            
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
            
            // Output highly efficient compressed image string
            const compressedBase64 = canvas.toDataURL('image/jpeg', quality);
            callback(compressedBase64);
        };
        img.src = event.target.result;
    };
    reader.readAsDataURL(file);
}

// ----------------------------------------------------
// SOCIAL LINKS HTML5 DRAG & DROP REORDER SYSTEM
// ----------------------------------------------------
let draggedLinkId = null;

function registerLinkDragAndDropEvents() {
    const list = DOM.sidebarLinksList;
    
    list.addEventListener('dragstart', (e) => {
        const targetItem = e.target.closest('.sidebar-link-item');
        if (!targetItem) return;
        
        draggedLinkId = targetItem.getAttribute('data-id');
        targetItem.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
    });
    
    list.addEventListener('dragend', (e) => {
        const targetItem = e.target.closest('.sidebar-link-item');
        if (targetItem) {
            targetItem.classList.remove('dragging');
        }
        document.querySelectorAll('.sidebar-link-item').forEach(el => el.classList.remove('drag-over'));
    });
    
    list.addEventListener('dragover', (e) => {
        e.preventDefault();
        const targetItem = e.target.closest('.sidebar-link-item');
        if (!targetItem || targetItem.getAttribute('data-id') === draggedLinkId) return;
        
        targetItem.classList.add('drag-over');
    });

    list.addEventListener('dragleave', (e) => {
        const targetItem = e.target.closest('.sidebar-link-item');
        if (targetItem) {
            targetItem.classList.remove('drag-over');
        }
    });
    
    list.addEventListener('drop', (e) => {
        e.preventDefault();
        const targetItem = e.target.closest('.sidebar-link-item');
        if (!targetItem) return;
        
        const targetId = targetItem.getAttribute('data-id');
        if (targetId === draggedLinkId) return;
        
        // Find indices
        const draggedIndex = state.socials.findIndex(l => l.id === draggedLinkId);
        const targetIndex = state.socials.findIndex(l => l.id === targetId);
        
        if (draggedIndex > -1 && targetIndex > -1) {
            // Swap items
            const [draggedItem] = state.socials.splice(draggedIndex, 1);
            state.socials.splice(targetIndex, 0, draggedItem);
            
            saveState();
            
            // Update both sidebar manager UI list and public preview container list
            renderSidebarLinkManager();
            renderProfileView();
            showToast("Links reordered");
        }
    });
}

// ----------------------------------------------------
// LIGHTBOX FULLSCREEN MODAL VIEWER
// ----------------------------------------------------
function registerLightboxEvents() {
    DOM.lightboxCloseBtn.addEventListener('click', closeLightbox);
    
    // Close on click background
    DOM.lightbox.addEventListener('click', (e) => {
        if (e.target === DOM.lightbox) {
            closeLightbox();
        }
    });
    
    // Close on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && DOM.lightbox.classList.contains('active')) {
            closeLightbox();
        }
    });
}

function openLightbox(imageSrc) {
    DOM.lightboxImg.src = imageSrc;
    DOM.lightbox.classList.add('active');
    DOM.lightbox.setAttribute('aria-hidden', 'false');
}

function closeLightbox() {
    DOM.lightbox.classList.remove('active');
    DOM.lightbox.setAttribute('aria-hidden', 'true');
    setTimeout(() => {
        DOM.lightboxImg.src = '';
    }, 400); // clear source after transition finishes
}

// ----------------------------------------------------
// UTILITIES & DECORATORS
// ----------------------------------------------------
function getPlatformIcon(platformName, url) {
    const term = (platformName + ' ' + url).toLowerCase();
    
    if (url.startsWith('tel:') || term.includes('phone') || term.includes('call') || term.includes('mobile')) return 'fa-solid fa-phone';
    if (url.startsWith('mailto:') || term.includes('email') || term.includes('mail')) return 'fa-solid fa-envelope';
    if (term.includes('instagram')) return 'fa-brands fa-instagram';
    if (term.includes('facebook')) return 'fa-brands fa-facebook';
    if (term.includes('youtube')) return 'fa-brands fa-youtube';
    if (term.includes('tiktok')) return 'fa-brands fa-tiktok';
    if (term.includes('linkedin')) return 'fa-brands fa-linkedin';
    if (term.includes('snapchat')) return 'fa-brands fa-snapchat';
    if (term.includes('twitch')) return 'fa-brands fa-twitch';
    if (term.includes('spotify')) return 'fa-brands fa-spotify';
    if (term.includes('github')) return 'fa-brands fa-github';
    if (term.includes('dribbble')) return 'fa-brands fa-dribbble';
    if (term.includes('pinterest')) return 'fa-brands fa-pinterest';
    if (term.includes('reddit')) return 'fa-brands fa-reddit';
    if (term.includes('discord')) return 'fa-brands fa-discord';
    if (term.includes('whatsapp')) return 'fa-brands fa-whatsapp';
    if (term.includes('telegram') || term.includes('t.me')) return 'fa-brands fa-telegram';
    if (term.includes('twitter') || term.includes('x.com')) return 'fa-brands fa-x-twitter';
    
    return 'fa-solid fa-link'; // Default clean fallback icon
}

function showToast(message, isError = false) {
    DOM.toastText.textContent = message;
    
    const icon = DOM.toast.querySelector('i');
    if (isError) {
        DOM.toast.classList.add('error');
        icon.className = 'fa-solid fa-circle-exclamation';
    } else {
        DOM.toast.classList.remove('error');
        icon.className = 'fa-solid fa-circle-check';
    }
    
    DOM.toast.classList.add('show');
    
    // Clear previous timeouts
    if (window.toastTimeout) clearTimeout(window.toastTimeout);
    
    window.toastTimeout = setTimeout(() => {
        DOM.toast.classList.remove('show');
    }, 3000);
}

// Escapes raw HTML values safely to prevent XSS injection
function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}

// Convert a #HEX color values to {r, g, b} JSON maps
function hexToRgb(hex) {
    let shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
    hex = hex.replace(shorthandRegex, (m, r, g, b) => r + r + g + g + b + b);
    let result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : null;
}

// Darkens a #HEX color dynamically for focus state variables
function darkenHexColor(hex, percent) {
    const num = parseInt(hex.replace("#",""), 16),
          amt = Math.round(2.55 * percent),
          R = (num >> 16) - amt,
          G = (num >> 8 & 0x00FF) - amt,
          B = (num & 0x0000FF) - amt;
    return "#" + (0x1000000 + (R<255?R<0?0:R:255)*0x10000 + (G<255?G<0?0:G:255)*0x100 + (B<255?B<0?0:B:255)).toString(16).slice(1);
}
