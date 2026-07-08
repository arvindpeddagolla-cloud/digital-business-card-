// ==================== STATE MANAGEMENT ====================
let cardsRegistry = []; // Array of card objects: { id, name, data: {...}, settings: {...}, isFavorite: false }
let activeCardId = null;
let undoStack = [];
let redoStack = [];
let is3DActive = true;
let activePreviewSide = 'front';
let activeCropTarget = null; // 'profile' | 'logo' | 'signature'
let cropState = {
  imgSrc: '',
  scale: 1,
  x: 0,
  y: 0,
  isDragging: false,
  startX: 0,
  startY: 0
};

// Default structures
const DEFAULT_CARD_DATA = {
  fullName: 'Sarah Jenkins',
  designation: 'Lead Product Designer',
  companyName: 'Stripe Inc.',
  department: 'Growth Design Team',
  bio: 'Crafting visual design systems and interactive interfaces for global financial software.',
  email: 'sarah.j@stripe.com',
  mobile: '+1 (555) 234-5678',
  whatsapp: '+1 (555) 234-5678',
  officePhone: '+1 (555) 900-1122',
  website: 'https://stripe.com',
  portfolio: 'https://dribbble.com/sarahj',
  address: '510 Townsend St, San Francisco, CA 94103',
  skills: ['UI Design', 'Design Systems', 'Framer', 'CSS3', 'UX Research'],
  languages: ['English', 'Spanish'],
  experience: [
    { company: 'Stripe', role: 'Lead Designer', period: '2023 - Present' },
    { company: 'Linear', role: 'Product Designer', period: '2021 - 2023' }
  ],
  profilePhoto: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&h=200&q=80',
  companyLogo: '',
  signature: '',
  socials: [
    { platform: 'LinkedIn', url: 'https://linkedin.com/in/sarahjenkins', enabled: true },
    { platform: 'GitHub', url: 'https://github.com/sarahj', enabled: true },
    { platform: 'Instagram', url: 'https://instagram.com/sarahj', enabled: false },
    { platform: 'Facebook', url: '', enabled: false },
    { platform: 'Twitter/X', url: 'https://x.com/sarahj_design', enabled: true },
    { platform: 'YouTube', url: '', enabled: false },
    { platform: 'Behance', url: '', enabled: false },
    { platform: 'Dribbble', url: 'https://dribbble.com/sarahj', enabled: true },
    { platform: 'Medium', url: '', enabled: false },
    { platform: 'Stack Overflow', url: '', enabled: false },
    { platform: 'Telegram', url: '', enabled: false },
    { platform: 'Discord', url: '', enabled: false },
    { platform: 'WhatsApp', url: 'https://wa.me/15552345678', enabled: true },
    { platform: 'Portfolio', url: 'https://dribbble.com/sarahj', enabled: true },
    { platform: 'Personal Website', url: 'https://stripe.com', enabled: false }
  ]
};

const DEFAULT_CARD_SETTINGS = {
  template: 'Modern Gradient',
  bgType: 'gradient', // solid, gradient, image
  bgColor: '#0f172a',
  gradColor1: '#6366f1',
  gradColor2: '#a855f7',
  gradAngle: 135,
  bgImage: '',
  recentColors: ['#0f172a', '#18181b', '#022c22', '#450a0a', '#1e293b', '#ffffff'],
  cardShape: 'horizontal', // horizontal, vertical
  borderRadius: 20,
  borderThickness: 0,
  borderStyle: 'solid',
  borderColor: 'rgba(255,255,255,0.15)',
  cardOpacity: 100,
  glassEffect: true,
  glassBlur: 12,
  shadowStrength: 30,
  fontFamily: 'Outfit',
  alignment: 'left',
  fontSize: 100, // percentage
  fontWeight: '500',
  letterSpacing: 0,
  cardPadding: 28,
  qrTarget: 'website',
  qrFgColor: '#000000',
  qrBgColor: '#ffffff',
  qrEmbedLogo: true,
  qrRounded: true
};

const TEMPLATE_NAMES = [
  { name: 'Corporate', category: 'professional' },
  { name: 'Startup', category: 'creative' },
  { name: 'Minimal', category: 'professional' },
  { name: 'Dark Mode', category: 'tech' },
  { name: 'Glassmorphism', category: 'creative' },
  { name: 'Luxury Gold', category: 'professional' },
  { name: 'Modern Gradient', category: 'creative' },
  { name: 'Cyberpunk', category: 'tech' },
  { name: 'Neon', category: 'creative' },
  { name: 'Creative Designer', category: 'creative' },
  { name: 'Developer', category: 'tech' },
  { name: 'Architect', category: 'creative' },
  { name: 'Medical', category: 'professional' },
  { name: 'Education', category: 'professional' },
  { name: 'Finance', category: 'professional' },
  { name: 'Marketing', category: 'creative' },
  { name: 'Consultant', category: 'professional' },
  { name: 'Photographer', category: 'creative' },
  { name: 'Freelancer', category: 'creative' },
  { name: 'Executive', category: 'professional' }
];

// ==================== APP INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
  initLucide();
  loadSession();
  initLandingPage();
  initEditorNavigation();
  initFormBindings();
  initCardCustomizerBindings();
  initDragAndDropCrop();
  initQRSettings();
  initPremiumTools();
  initExportShare();
  initKeyboardShortcuts();
  initThreeDEffect();
  initLoginModal();
  initSignaturePad();
  renderTemplatesWorkspace();
  document.getElementById('btn-filter-favorites-templates').addEventListener('click', () => {
    renderTemplatesWorkspace();
  });
  updateCardPreview();
});

function initLucide() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// ==================== SESSION / LOCAL STORAGE ====================
function loadSession() {
  const savedRegistry = localStorage.getItem('digital_cards_registry');
  const savedActiveId = localStorage.getItem('digital_cards_active_id');

  if (savedRegistry) {
    try {
      cardsRegistry = JSON.parse(savedRegistry);
    } catch (e) {
      cardsRegistry = [];
    }
  }

  if (cardsRegistry.length === 0) {
    // Create first card
    const firstCard = {
      id: 'card_' + Date.now(),
      name: 'Default Card',
      data: JSON.parse(JSON.stringify(DEFAULT_CARD_DATA)),
      settings: JSON.parse(JSON.stringify(DEFAULT_CARD_SETTINGS)),
      isFavorite: false
    };
    cardsRegistry.push(firstCard);
    activeCardId = firstCard.id;
    saveSession();
  } else {
    activeCardId = savedActiveId || cardsRegistry[0].id;
    // Migration: add sample photo if no profile photo is set
    cardsRegistry.forEach(card => {
      if (!card.data.profilePhoto) {
        card.data.profilePhoto = DEFAULT_CARD_DATA.profilePhoto;
      }
    });
    saveSession();
  }

  populateCardSelector();
  loadActiveCardData();
}

function saveSession() {
  localStorage.setItem('digital_cards_registry', JSON.stringify(cardsRegistry));
  localStorage.setItem('digital_cards_active_id', activeCardId);
}

function loadActiveCardData() {
  const card = cardsRegistry.find(c => c.id === activeCardId);
  if (!card) return;

  // Populate basic inputs
  document.getElementById('field-fullName').value = card.data.fullName || '';
  document.getElementById('field-designation').value = card.data.designation || '';
  document.getElementById('field-companyName').value = card.data.companyName || '';
  document.getElementById('field-department').value = card.data.department || '';
  document.getElementById('field-bio').value = card.data.bio || '';
  document.getElementById('field-email').value = card.data.email || '';
  document.getElementById('field-mobile').value = card.data.mobile || '';
  document.getElementById('field-whatsapp').value = card.data.whatsapp || '';
  document.getElementById('field-officePhone').value = card.data.officePhone || '';
  document.getElementById('field-website').value = card.data.website || '';
  document.getElementById('field-portfolio').value = card.data.portfolio || '';
  document.getElementById('field-address').value = card.data.address || '';

  // Render images preview
  toggleImagePreview('profile', card.data.profilePhoto);
  toggleImagePreview('logo', card.data.companyLogo);
  toggleImagePreview('signature', card.data.signature);

  // Render tags
  renderTagList('skills', card.data.skills);
  renderTagList('languages', card.data.languages);

  // Render experience list
  renderExperienceList(card.data.experience);

  // Render social media manager list
  renderSocialsManagerList(card.data.socials);

  // Populate Customizer variables
  document.getElementById('design-bgColor').value = card.settings.bgColor;
  document.getElementById('design-bgColor-text').value = card.settings.bgColor;
  document.getElementById('design-gradColor1').value = card.settings.gradColor1;
  document.getElementById('design-gradColor1-text').value = card.settings.gradColor1;
  document.getElementById('design-gradColor2').value = card.settings.gradColor2;
  document.getElementById('design-gradColor2-text').value = card.settings.gradColor2;
  document.getElementById('design-gradAngle').value = card.settings.gradAngle;
  document.getElementById('design-bgImage').value = card.settings.bgImage;

  setSegmentedControlValue('ctrl-bg-type', card.settings.bgType);
  toggleBgTypeGroup(card.settings.bgType);

  document.getElementById('design-cardShape').value = card.settings.cardShape;
  document.getElementById('design-borderRadius').value = card.settings.borderRadius;
  document.getElementById('val-borderRadius').textContent = card.settings.borderRadius + 'px';
  document.getElementById('design-borderThickness').value = card.settings.borderThickness;
  document.getElementById('val-borderThickness').textContent = card.settings.borderThickness + 'px';
  document.getElementById('design-borderStyle').value = card.settings.borderStyle;
  document.getElementById('design-borderColor').value = card.settings.borderColor;
  document.getElementById('design-borderColor-text').value = card.settings.borderColor;
  document.getElementById('design-cardOpacity').value = card.settings.cardOpacity;
  document.getElementById('val-cardOpacity').textContent = card.settings.cardOpacity + '%';

  const glassCheckbox = document.getElementById('design-glassEffect');
  glassCheckbox.checked = card.settings.glassEffect;
  toggleGlassGroup(card.settings.glassEffect);
  document.getElementById('design-glassBlur').value = card.settings.glassBlur;
  document.getElementById('val-glassBlur').textContent = card.settings.glassBlur + 'px';
  document.getElementById('design-shadowStrength').value = card.settings.shadowStrength;
  document.getElementById('val-shadowStrength').textContent = card.settings.shadowStrength + 'px';

  document.getElementById('design-fontFamily').value = card.settings.fontFamily;
  document.getElementById('design-alignment').value = card.settings.alignment;
  document.getElementById('design-fontSize').value = card.settings.fontSize;
  document.getElementById('val-fontSize').textContent = card.settings.fontSize + '%';
  document.getElementById('design-fontWeight').value = card.settings.fontWeight;
  document.getElementById('design-letterSpacing').value = card.settings.letterSpacing;
  document.getElementById('val-letterSpacing').textContent = card.settings.letterSpacing + 'px';
  document.getElementById('design-cardPadding').value = card.settings.cardPadding;
  document.getElementById('val-cardPadding').textContent = card.settings.cardPadding + 'px';

  // Populate QR Settings
  document.getElementById('qr-target-action').value = card.settings.qrTarget;
  document.getElementById('qr-fg-color').value = card.settings.qrFgColor;
  document.getElementById('qr-fg-color-text').value = card.settings.qrFgColor;
  document.getElementById('qr-bg-color').value = card.settings.qrBgColor;
  document.getElementById('qr-bg-color-text').value = card.settings.qrBgColor;
  document.getElementById('qr-embed-logo').checked = card.settings.qrEmbedLogo;
  document.getElementById('qr-rounded').checked = card.settings.qrRounded;

  // Render recent colors
  renderRecentColors(card.settings.recentColors);

  // Clear Undo stacks on card swap
  undoStack = [];
  redoStack = [];
  updateUndoRedoButtons();

  updateCardScoreAndCompletion();
  updateCardPreview();
}

function getActiveCard() {
  return cardsRegistry.find(c => c.id === activeCardId);
}

// Push to Undo stack
function recordStateChange() {
  const card = getActiveCard();
  if (!card) return;

  // Keep simple clone
  const snapshot = JSON.stringify(card);
  undoStack.push(snapshot);
  if (undoStack.length > 30) undoStack.shift(); // Max size 30
  redoStack = []; // Reset redo
  updateUndoRedoButtons();
}

function updateUndoRedoButtons() {
  document.getElementById('btn-undo').disabled = undoStack.length === 0;
  document.getElementById('btn-redo').disabled = redoStack.length === 0;
}

// ==================== VIEW ROUTER: LANDING vs APP ====================
function switchView(viewName) {
  const landingView = document.getElementById('view-landing');
  const appView = document.getElementById('view-app');
  const header = document.querySelector('.main-header');

  if (viewName === 'app') {
    landingView.classList.add('hidden');
    appView.classList.remove('hidden');
    header.classList.add('hidden');
    document.getElementById('app-body').style.overflow = 'hidden';
    updateCardPreview();
  } else {
    landingView.classList.remove('hidden');
    appView.classList.add('hidden');
    header.classList.remove('hidden');
    document.getElementById('app-body').style.overflow = 'auto';
  }
}

// ==================== LANDING PAGE CONTROLS ====================
function initLandingPage() {
  // Navigation trigger
  document.getElementById('btn-launch-app').addEventListener('click', () => switchView('app'));
  document.getElementById('btn-hero-start').addEventListener('click', () => switchView('app'));
  document.getElementById('btn-cta-launch').addEventListener('click', () => switchView('app'));
  document.getElementById('btn-logo-home').addEventListener('click', () => switchView('landing'));

  // Login header button — handled centrally by initLoginModal

  // Testimonial avatars and cards micro-interactions
  const faqs = document.querySelectorAll('.faq-question');
  faqs.forEach(faq => {
    faq.addEventListener('click', () => {
      const parent = faq.parentElement;
      const isOpen = parent.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(item => item.classList.remove('open'));
      if (!isOpen) {
        parent.classList.add('open');
      }
    });
  });

  // Render Landing Carousel
  renderLandingTemplatesCarousel();

  // Landing pricing card buttons
  document.querySelectorAll('.btn-landing-pricing').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const plan = e.currentTarget.getAttribute('data-plan');
      showToast(`Selected ${plan.toUpperCase()} plan. Launching editor!`, 'success');
      switchView('app');
    });
  });
}

function renderLandingTemplatesCarousel() {
  const container = document.getElementById('templates-carousel');
  container.innerHTML = '';

  TEMPLATE_NAMES.forEach(t => {
    const cardEl = document.createElement('div');
    cardEl.className = 'template-card-preview';
    cardEl.setAttribute('data-template', t.name);
    cardEl.setAttribute('data-category', t.category);
    cardEl.style.background = getTemplateStaticGradient(t.name);
    cardEl.innerHTML = `
      <div class="overlay">
        <span>${t.name}</span>
        <span class="tag">${t.category}</span>
      </div>
    `;

    cardEl.addEventListener('click', () => {
      const card = getActiveCard();
      if (card) {
        recordStateChange();
        card.settings.template = t.name;
        saveSession();
        loadActiveCardData();
      }
      switchView('app');
    });

    container.appendChild(cardEl);
  });

  // Carousel navigation
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');

  prevBtn.addEventListener('click', () => {
    container.scrollBy({ left: -300, behavior: 'smooth' });
  });

  nextBtn.addEventListener('click', () => {
    container.scrollBy({ left: 300, behavior: 'smooth' });
  });

  // Landing Search template
  document.getElementById('landing-template-search').addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    filterLandingCarousel(query, document.querySelector('.pill.active').getAttribute('data-filter'));
  });

  // Landing category filters
  const pills = document.querySelectorAll('#landing-filter-pills .pill');
  pills.forEach(pill => {
    pill.addEventListener('click', (e) => {
      pills.forEach(p => p.classList.remove('active'));
      e.currentTarget.classList.add('active');
      const cat = e.currentTarget.getAttribute('data-filter');
      const query = document.getElementById('landing-template-search').value.toLowerCase();
      filterLandingCarousel(query, cat);
    });
  });
}

function filterLandingCarousel(query, category) {
  const cards = document.querySelectorAll('#templates-carousel .template-card-preview');
  cards.forEach(card => {
    const name = card.getAttribute('data-template').toLowerCase();
    const cat = card.getAttribute('data-category');
    const matchesQuery = name.includes(query);
    const matchesCategory = category === 'all' || cat === category;

    if (matchesQuery && matchesCategory) {
      card.style.display = 'block';
    } else {
      card.style.display = 'none';
    }
  });
}

function getTemplateStaticGradient(name) {
  switch (name) {
    case 'Corporate': return '#0f172a';
    case 'Startup': return 'linear-gradient(135deg, #1e1b4b, #311042)';
    case 'Minimal': return '#ffffff';
    case 'Dark Mode': return '#0c0a09';
    case 'Glassmorphism': return 'linear-gradient(135deg, #27272a, #09090b)';
    case 'Luxury Gold': return 'linear-gradient(135deg, #111111, #222222)';
    case 'Modern Gradient': return 'linear-gradient(135deg, #ec4899, #8b5cf6, #3b82f6)';
    case 'Cyberpunk': return '#fef08a';
    case 'Neon': return 'linear-gradient(135deg, #000000, #18181b)';
    case 'Creative Designer': return '#fff7ed';
    case 'Developer': return '#022c22';
    case 'Architect': return 'linear-gradient(135deg, #f8fafc, #cbd5e1)';
    case 'Medical': return 'linear-gradient(to bottom, #0d9488 10px, #ffffff 10px)';
    case 'Education': return '#450a0a';
    case 'Finance': return '#064e3b';
    case 'Marketing': return '#ffedd5';
    case 'Consultant': return '#1e293b';
    case 'Photographer': return 'linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5))';
    case 'Freelancer': return '#fdf2f8';
    case 'Executive': return 'linear-gradient(to right, #2d3748, #1a202c)';
    default: return '#18181b';
  }
}

// ==================== EDITOR NAVIGATION & TOPBAR ====================
function initEditorNavigation() {
  // Sidebar tab switching
  const tabs = document.querySelectorAll('.sidebar-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const targetId = tab.getAttribute('data-tab');
      document.querySelectorAll('.editor-tab-content').forEach(content => {
        content.classList.remove('active');
      });
      document.getElementById(targetId).classList.add('active');
    });
  });

  // Back to home
  document.getElementById('btn-back-to-home').addEventListener('click', () => switchView('landing'));

  // Theme toggle
  document.getElementById('theme-toggle-nav').addEventListener('click', toggleGlobalTheme);
  document.getElementById('theme-toggle-app').addEventListener('click', toggleGlobalTheme);

  // Card list manager buttons
  document.getElementById('btn-rename-card').addEventListener('click', renameActiveCard);
  document.getElementById('btn-duplicate-card').addEventListener('click', duplicateActiveCard);
  document.getElementById('btn-delete-card').addEventListener('click', deleteActiveCard);
  document.getElementById('btn-reset-card').addEventListener('click', resetActiveCardDetails);

  document.getElementById('active-card-selector').addEventListener('change', (e) => {
    activeCardId = e.target.value;
    saveSession();
    loadActiveCardData();
    showToast('Swapped profiles', 'success');
  });

  // Undo / Redo Click actions
  document.getElementById('btn-undo').addEventListener('click', triggerUndo);
  document.getElementById('btn-redo').addEventListener('click', triggerRedo);
}

function toggleGlobalTheme() {
  const body = document.getElementById('app-body');
  if (body.classList.contains('dark-theme')) {
    body.classList.remove('dark-theme');
    body.classList.add('light-theme');
    showToast('Theme: Light Mode', 'success');
  } else if (body.classList.contains('light-theme')) {
    body.classList.remove('light-theme');
    body.classList.add('contrast-theme');
    showToast('Theme: High Contrast Mode', 'success');
  } else {
    body.classList.remove('contrast-theme');
    body.classList.add('dark-theme');
    showToast('Theme: Dark Mode', 'success');
  }
}

function populateCardSelector() {
  const select = document.getElementById('active-card-selector');
  select.innerHTML = '';
  cardsRegistry.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = c.name + (c.isFavorite ? ' ★' : '');
    if (c.id === activeCardId) opt.selected = true;
    select.appendChild(opt);
  });
}

function renameActiveCard() {
  const card = getActiveCard();
  if (!card) return;
  const newName = prompt('Enter new profile name:', card.name);
  if (newName && newName.trim()) {
    recordStateChange();
    card.name = newName.trim();
    saveSession();
    populateCardSelector();
    showToast('Profile renamed', 'success');
  }
}

function duplicateActiveCard() {
  const card = getActiveCard();
  if (!card) return;
  recordStateChange();
  const copy = JSON.parse(JSON.stringify(card));
  copy.id = 'card_' + Date.now();
  copy.name = card.name + ' (Copy)';
  cardsRegistry.push(copy);
  activeCardId = copy.id;
  saveSession();
  populateCardSelector();
  loadActiveCardData();
  showToast('Profile duplicated', 'success');
}

function deleteActiveCard() {
  if (cardsRegistry.length <= 1) {
    showToast('Cannot delete the only card profile.', 'error');
    return;
  }
  if (confirm('Are you sure you want to delete this profile?')) {
    recordStateChange();
    cardsRegistry = cardsRegistry.filter(c => c.id !== activeCardId);
    activeCardId = cardsRegistry[0].id;
    saveSession();
    populateCardSelector();
    loadActiveCardData();
    showToast('Profile deleted', 'success');
  }
}

function resetActiveCardDetails() {
  const card = getActiveCard();
  if (!card) return;
  if (confirm('Are you sure you want to reset all details on this profile card?')) {
    recordStateChange();
    card.data = {
      fullName: 'Your Name',
      designation: 'Job Title',
      companyName: 'Company Name',
      department: '',
      bio: 'Write a short bio here...',
      email: '',
      mobile: '',
      whatsapp: '',
      officePhone: '',
      website: '',
      portfolio: '',
      address: '',
      skills: [],
      languages: [],
      experience: [],
      profilePhoto: '',
      companyLogo: '',
      signature: '',
      socials: DEFAULT_CARD_DATA.socials.map(s => ({ ...s, url: '', enabled: false }))
    };
    saveSession();
    loadActiveCardData();
    showToast('Details reset successfully!', 'success');
  }
}

function triggerUndo() {
  if (undoStack.length === 0) return;
  const card = getActiveCard();
  const currentSnapshot = JSON.stringify(card);
  redoStack.push(currentSnapshot);

  const prev = undoStack.pop();
  const restoredObj = JSON.parse(prev);
  // Restore key details in registry
  const index = cardsRegistry.findIndex(c => c.id === restoredObj.id);
  if (index !== -1) {
    cardsRegistry[index] = restoredObj;
  }
  saveSession();
  loadActiveCardData();
  updateUndoRedoButtons();
  showToast('Undo applied', 'success');
}

function triggerRedo() {
  if (redoStack.length === 0) return;
  const card = getActiveCard();
  const currentSnapshot = JSON.stringify(card);
  undoStack.push(currentSnapshot);

  const next = redoStack.pop();
  const restoredObj = JSON.parse(next);
  const index = cardsRegistry.findIndex(c => c.id === restoredObj.id);
  if (index !== -1) {
    cardsRegistry[index] = restoredObj;
  }
  saveSession();
  loadActiveCardData();
  updateUndoRedoButtons();
  showToast('Redo applied', 'success');
}

// ==================== FORM INPUTS BINDINGS ====================
function initFormBindings() {
  // Input sync list
  const textFields = [
    { id: 'field-fullName', key: 'fullName' },
    { id: 'field-designation', key: 'designation' },
    { id: 'field-companyName', key: 'companyName' },
    { id: 'field-department', key: 'department' },
    { id: 'field-bio', key: 'bio' },
    { id: 'field-email', key: 'email' },
    { id: 'field-mobile', key: 'mobile' },
    { id: 'field-whatsapp', key: 'whatsapp' },
    { id: 'field-officePhone', key: 'officePhone' },
    { id: 'field-website', key: 'website' },
    { id: 'field-portfolio', key: 'portfolio' },
    { id: 'field-address', key: 'address' }
  ];

  textFields.forEach(field => {
    const input = document.getElementById(field.id);
    // Realtime preview updates
    input.addEventListener('input', () => {
      const card = getActiveCard();
      if (card) {
        card.data[field.key] = input.value;
        updateCardPreview();
        updateCardScoreAndCompletion();
      }
    });

    // Save state on change (for undo history)
    input.addEventListener('change', () => {
      recordStateChange();
      saveSession();
    });
  });

  // Accordion toggle click handlers — auto-open first item
  const headers = document.querySelectorAll('.accordion-header');
  headers.forEach((h, idx) => {
    h.addEventListener('click', () => {
      const item = h.parentElement;
      item.classList.toggle('open');
    });
    // Auto-open first accordion
    if (idx === 0) h.parentElement.classList.add('open');
  });

  // Skills tag input
  const skillsInput = document.getElementById('input-skills');
  skillsInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = skillsInput.value.trim().replace(/,/g, '');
      if (val) {
        const card = getActiveCard();
        if (card && !card.data.skills.includes(val)) {
          recordStateChange();
          card.data.skills.push(val);
          saveSession();
          renderTagList('skills', card.data.skills);
          skillsInput.value = '';
          updateCardPreview();
          updateCardScoreAndCompletion();
        }
      }
    }
  });

  // Languages tag input
  const langInput = document.getElementById('input-languages');
  langInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = langInput.value.trim().replace(/,/g, '');
      if (val) {
        const card = getActiveCard();
        if (card && !card.data.languages.includes(val)) {
          recordStateChange();
          card.data.languages.push(val);
          saveSession();
          renderTagList('languages', card.data.languages);
          langInput.value = '';
          updateCardPreview();
          updateCardScoreAndCompletion();
        }
      }
    }
  });

  // Add work experience node
  document.getElementById('btn-add-experience').addEventListener('click', () => {
    const card = getActiveCard();
    if (card) {
      recordStateChange();
      card.data.experience.push({ company: '', role: '', period: '' });
      saveSession();
      renderExperienceList(card.data.experience);
    }
  });
}

function renderTagList(type, list) {
  const container = document.getElementById(`${type}-tag-list`);
  container.innerHTML = '';
  list.forEach((tag, index) => {
    const badge = document.createElement('div');
    badge.className = 'tag-badge';
    badge.innerHTML = `
      <span>${tag}</span>
      <button class="btn-remove-tag" data-index="${index}"><i data-lucide="x"></i></button>
    `;

    badge.querySelector('.btn-remove-tag').addEventListener('click', (e) => {
      recordStateChange();
      const idx = parseInt(e.currentTarget.getAttribute('data-index'));
      list.splice(idx, 1);
      saveSession();
      renderTagList(type, list);
      updateCardPreview();
      updateCardScoreAndCompletion();
    });

    container.appendChild(badge);
  });
  initLucide();
}

function renderExperienceList(timeline) {
  const container = document.getElementById('experience-list-container');
  container.innerHTML = '';

  timeline.forEach((exp, index) => {
    const node = document.createElement('div');
    node.className = 'experience-node';
    node.innerHTML = `
      <button class="btn-remove-exp" data-index="${index}"><i data-lucide="trash-2"></i></button>
      <div class="experience-inputs">
        <input type="text" placeholder="Company" class="exp-company" data-index="${index}" value="${exp.company || ''}">
        <input type="text" placeholder="Period" class="exp-period" data-index="${index}" value="${exp.period || ''}">
        <input type="text" placeholder="Designation" class="exp-role span-2" data-index="${index}" value="${exp.role || ''}">
      </div>
    `;

    node.querySelector('.btn-remove-exp').addEventListener('click', (e) => {
      recordStateChange();
      timeline.splice(index, 1);
      saveSession();
      renderExperienceList(timeline);
      updateCardPreview();
    });

    const companyInput = node.querySelector('.exp-company');
    const roleInput = node.querySelector('.exp-role');
    const periodInput = node.querySelector('.exp-period');

    const updateHandler = () => {
      exp.company = companyInput.value;
      exp.role = roleInput.value;
      exp.period = periodInput.value;
      updateCardPreview();
    };

    const changeHandler = () => {
      recordStateChange();
      saveSession();
    };

    [companyInput, roleInput, periodInput].forEach(inp => {
      inp.addEventListener('input', updateHandler);
      inp.addEventListener('change', changeHandler);
    });

    container.appendChild(node);
  });
  initLucide();
}

function renderSocialsManagerList(socials) {
  const container = document.getElementById('socials-manager-list');
  container.innerHTML = '';

  socials.forEach((social, index) => {
    const row = document.createElement('div');
    row.className = 'social-item-row';
    row.setAttribute('data-index', index);
    
    // Choose Lucide icon name
    const iconName = getSocialIconName(social.platform);

    row.innerHTML = `
      <div class="social-drag-handle"><i data-lucide="grip-vertical"></i></div>
      <div class="social-platform-label">
        <i data-lucide="${iconName}"></i>
        <span>${social.platform}</span>
      </div>
      <input type="text" class="social-url-input" placeholder="https://..." value="${social.url || ''}">
      <label class="switch">
        <input type="checkbox" class="social-toggle" ${social.enabled ? 'checked' : ''}>
        <span class="slider-toggle"></span>
      </label>
    `;

    const urlInput = row.querySelector('.social-url-input');
    const toggleInput = row.querySelector('.social-toggle');

    urlInput.addEventListener('input', () => {
      social.url = urlInput.value;
      updateCardPreview();
    });

    urlInput.addEventListener('change', () => {
      recordStateChange();
      saveSession();
    });

    toggleInput.addEventListener('change', () => {
      recordStateChange();
      social.enabled = toggleInput.checked;
      saveSession();
      updateCardPreview();
    });

    container.appendChild(row);
  });
  initLucide();
}

function getSocialIconName(platform) {
  switch (platform.toLowerCase()) {
    case 'linkedin': return 'linkedin';
    case 'github': return 'github';
    case 'instagram': return 'instagram';
    case 'facebook': return 'facebook';
    case 'twitter/x': return 'twitter';
    case 'youtube': return 'youtube';
    case 'behance': return 'palette';
    case 'dribbble': return 'dribbble';
    case 'medium': return 'book-open';
    case 'stack overflow': return 'code-2';
    case 'telegram': return 'send';
    case 'discord': return 'message-square';
    case 'whatsapp': return 'message-circle';
    case 'portfolio': return 'briefcase';
    case 'personal website': return 'globe';
    default: return 'link';
  }
}

// ==================== CARD CUSTOMIZER BINDINGS ====================
function initCardCustomizerBindings() {
  const card = getActiveCard();

  // Background types segmented controls
  const bgTypeBtns = document.querySelectorAll('#ctrl-bg-type .control-btn');
  bgTypeBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      bgTypeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const val = btn.getAttribute('data-val');
      recordStateChange();
      const card = getActiveCard();
      card.settings.bgType = val;
      toggleBgTypeGroup(val);
      saveSession();
      updateCardPreview();
      checkContrast();
    });
  });

  // Solid background color picker
  setupColorInput('design-bgColor', 'bgColor');
  setupColorInput('design-gradColor1', 'gradColor1');
  setupColorInput('design-gradColor2', 'gradColor2');
  setupColorInput('design-borderColor', 'borderColor');

  document.getElementById('design-gradAngle').addEventListener('input', (e) => {
    const card = getActiveCard();
    card.settings.gradAngle = parseInt(e.target.value) || 135;
    updateCardPreview();
  });
  document.getElementById('design-gradAngle').addEventListener('change', () => {
    recordStateChange();
    saveSession();
  });

  document.getElementById('design-bgImage').addEventListener('input', (e) => {
    const card = getActiveCard();
    card.settings.bgImage = e.target.value;
    updateCardPreview();
  });
  document.getElementById('design-bgImage').addEventListener('change', () => {
    recordStateChange();
    saveSession();
  });

  // Orientation / Geometry
  document.getElementById('design-cardShape').addEventListener('change', (e) => {
    recordStateChange();
    const card = getActiveCard();
    card.settings.cardShape = e.target.value;
    saveSession();

    // Toggle viewport class
    const vp = document.getElementById('preview-viewport');
    if (e.target.value === 'vertical') {
      vp.classList.add('vertical-layout');
    } else {
      vp.classList.remove('vertical-layout');
    }

    updateCardPreview();
  });

  setupRangeInput('design-borderRadius', 'borderRadius', 'px');
  setupRangeInput('design-borderThickness', 'borderThickness', 'px');
  setupRangeInput('design-cardOpacity', 'cardOpacity', '%');
  setupRangeInput('design-glassBlur', 'glassBlur', 'px');
  setupRangeInput('design-shadowStrength', 'shadowStrength', 'px');
  setupRangeInput('design-fontSize', 'fontSize', '%');
  setupRangeInput('design-letterSpacing', 'letterSpacing', 'px');
  setupRangeInput('design-cardPadding', 'cardPadding', 'px');

  document.getElementById('design-borderStyle').addEventListener('change', (e) => {
    recordStateChange();
    const card = getActiveCard();
    card.settings.borderStyle = e.target.value;
    saveSession();
    updateCardPreview();
  });

  // Glassmorphism toggle
  const glassSwitch = document.getElementById('design-glassEffect');
  glassSwitch.addEventListener('change', () => {
    recordStateChange();
    const card = getActiveCard();
    card.settings.glassEffect = glassSwitch.checked;
    toggleGlassGroup(glassSwitch.checked);
    saveSession();
    updateCardPreview();
  });

  // Typography details
  document.getElementById('design-fontFamily').addEventListener('change', (e) => {
    recordStateChange();
    const card = getActiveCard();
    card.settings.fontFamily = e.target.value;
    saveSession();
    updateCardPreview();
  });

  document.getElementById('design-alignment').addEventListener('change', (e) => {
    recordStateChange();
    const card = getActiveCard();
    card.settings.alignment = e.target.value;
    saveSession();
    updateCardPreview();
  });

  document.getElementById('design-fontWeight').addEventListener('change', (e) => {
    recordStateChange();
    const card = getActiveCard();
    card.settings.fontWeight = e.target.value;
    saveSession();
    updateCardPreview();
  });
}

function setupColorInput(id, key) {
  const picker = document.getElementById(id);
  const txt = document.getElementById(id + '-text');

  picker.addEventListener('input', () => {
    const card = getActiveCard();
    card.settings[key] = picker.value;
    txt.value = picker.value;
    updateCardPreview();
    if (key === 'bgColor') checkContrast();
  });

  txt.addEventListener('input', () => {
    if (txt.value.match(/^#[0-9A-Fa-f]{6}$/)) {
      const card = getActiveCard();
      card.settings[key] = txt.value;
      picker.value = txt.value;
      updateCardPreview();
      if (key === 'bgColor') checkContrast();
    }
  });

  // Log changes to undo
  [picker, txt].forEach(el => {
    el.addEventListener('change', () => {
      recordStateChange();
      // Add color to recent colors
      const card = getActiveCard();
      const color = picker.value;
      if (!card.settings.recentColors.includes(color)) {
        card.settings.recentColors.unshift(color);
        if (card.settings.recentColors.length > 6) {
          card.settings.recentColors.pop();
        }
        renderRecentColors(card.settings.recentColors);
      }
      saveSession();
    });
  });
}

function setupRangeInput(id, key, unit) {
  const slider = document.getElementById(id);
  const display = document.getElementById('val-' + key);

  slider.addEventListener('input', () => {
    const card = getActiveCard();
    card.settings[key] = parseInt(slider.value) || 0;
    display.textContent = slider.value + unit;
    updateCardPreview();
  });

  slider.addEventListener('change', () => {
    recordStateChange();
    saveSession();
  });
}

function toggleBgTypeGroup(val) {
  document.getElementById('group-solid-color').classList.toggle('hidden', val !== 'solid');
  document.getElementById('group-gradient-settings').classList.toggle('hidden', val !== 'gradient');
  document.getElementById('group-bg-image-settings').classList.toggle('hidden', val !== 'image');
}

function toggleGlassGroup(checked) {
  document.getElementById('group-glass-blur').classList.toggle('hidden', !checked);
}

function setSegmentedControlValue(id, val) {
  const container = document.getElementById(id);
  if (!container) return;
  container.querySelectorAll('.control-btn').forEach(btn => {
    if (btn.getAttribute('data-val') === val) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
}

function renderRecentColors(list) {
  const container = document.getElementById('recent-colors-list');
  container.innerHTML = '';
  list.forEach(color => {
    const dot = document.createElement('div');
    dot.className = 'color-dot';
    dot.style.backgroundColor = color;
    dot.addEventListener('click', () => {
      recordStateChange();
      const card = getActiveCard();
      card.settings.bgColor = color;
      document.getElementById('design-bgColor').value = color;
      document.getElementById('design-bgColor-text').value = color;
      saveSession();
      updateCardPreview();
      checkContrast();
    });
    container.appendChild(dot);
  });
}

// ==================== DRAG & DROP & IMAGE CROPPER ====================
function initDragAndDropCrop() {
  const dropzones = [
    { id: 'dropzone-profile', key: 'profile' },
    { id: 'dropzone-logo', key: 'logo' },
    { id: 'dropzone-signature', key: 'signature' }
  ];

  dropzones.forEach(zone => {
    const dz = document.getElementById(zone.id);
    const fileInput = dz.querySelector('.file-hidden');

    dz.addEventListener('dragover', (e) => {
      e.preventDefault();
      dz.style.borderColor = 'var(--accent)';
    });

    dz.addEventListener('dragleave', () => {
      dz.style.borderColor = 'var(--border-color)';
    });

    dz.addEventListener('drop', (e) => {
      e.preventDefault();
      dz.style.borderColor = 'var(--border-color)';
      const files = e.dataTransfer.files;
      if (files.length > 0) {
        handleImageUpload(files[0], zone.key);
      }
    });

    dz.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      fileInput.click();
    });

    fileInput.addEventListener('change', () => {
      if (fileInput.files.length > 0) {
        handleImageUpload(fileInput.files[0], zone.key);
      }
    });
  });

  // Cropper dialog elements
  const cropImg = document.getElementById('crop-img-target');
  const cropViewport = document.querySelector('.crop-viewport-container');
  const zoomSlider = document.getElementById('crop-zoom-slider');

  // Dragging event triggers on crop image
  cropImg.addEventListener('mousedown', (e) => {
    e.preventDefault();
    cropState.isDragging = true;
    cropState.startX = e.clientX - cropState.x;
    cropState.startY = e.clientY - cropState.y;
  });

  window.addEventListener('mousemove', (e) => {
    if (!cropState.isDragging) return;
    cropState.x = e.clientX - cropState.startX;
    cropState.y = e.clientY - cropState.startY;
    applyCropTransform();
  });

  window.addEventListener('mouseup', () => {
    cropState.isDragging = false;
  });

  // Slider adjustments
  zoomSlider.addEventListener('input', () => {
    cropState.scale = zoomSlider.value / 100;
    applyCropTransform();
  });

  // Cropper save cancel
  document.getElementById('btn-cancel-crop').addEventListener('click', closeCropModal);
  document.getElementById('btn-close-crop-modal').addEventListener('click', closeCropModal);
  document.getElementById('btn-save-crop').addEventListener('click', saveCropResult);

  // Remove buttons
  document.getElementById('btn-remove-profile').addEventListener('click', () => removeImage('profile'));
  document.getElementById('btn-remove-logo').addEventListener('click', () => removeImage('logo'));
  document.getElementById('btn-remove-signature').addEventListener('click', () => removeImage('signature'));
  document.getElementById('btn-draw-signature').addEventListener('click', openSignaturePad);

  // Trigger manual crop modal
  document.getElementById('btn-crop-profile').addEventListener('click', () => {
    const card = getActiveCard();
    openCropModal(card.data.profilePhoto, 'profile');
  });
}

function handleImageUpload(file, key) {
  const reader = new FileReader();
  reader.readAsDataURL(file);
  reader.onload = () => {
    const base64 = reader.result;
    recordStateChange();
    const card = getActiveCard();
    
    if (key === 'profile') {
      card.data.profilePhoto = base64;
      openCropModal(base64, 'profile');
    } else if (key === 'logo') {
      card.data.companyLogo = base64;
      showToast('Logo uploaded. Try "Extract Colors" tool!', 'success');
      toggleImagePreview('logo', base64);
    } else {
      card.data.signature = base64;
      toggleImagePreview('signature', base64);
      showToast('Signature saved! Flip card to see it on the back.', 'success');
    }
    
    saveSession();
    updateCardPreview();
    updateCardScoreAndCompletion();
  };
}

function toggleImagePreview(key, base64) {
  const dz = document.getElementById(`dropzone-${key}`);
  const img = document.getElementById(`img-${key}-preview`);
  const ph = dz.querySelector('.dropzone-placeholder');
  const controls = document.getElementById(`controls-${key}`);
  const removeBtn = document.getElementById(`btn-remove-${key}`);

  if (base64) {
    img.src = base64;
    img.classList.remove('hidden');
    ph.classList.add('hidden');
    if (removeBtn) removeBtn.classList.remove('hidden');
  } else {
    img.src = '';
    img.classList.add('hidden');
    ph.classList.remove('hidden');
    if (removeBtn) removeBtn.classList.add('hidden');
  }
}

function removeImage(key) {
  recordStateChange();
  const card = getActiveCard();
  if (key === 'profile') card.data.profilePhoto = '';
  if (key === 'logo') card.data.companyLogo = '';
  if (key === 'signature') card.data.signature = '';
  saveSession();
  toggleImagePreview(key, '');
  updateCardPreview();
  updateCardScoreAndCompletion();
  showToast(`Removed ${key} photo`, 'success');
}

function openCropModal(imgSrc, targetKey) {
  activeCropTarget = targetKey;
  cropState.imgSrc = imgSrc;
  cropState.scale = 1;
  cropState.x = 0;
  cropState.y = 0;

  const modal = document.getElementById('modal-crop-image');
  const img = document.getElementById('crop-img-target');
  const mask = document.getElementById('crop-mask');

  img.src = imgSrc;
  img.style.width = '240px'; // default rendering scale
  img.style.height = 'auto';

  // Make circular mask for profile, square for logo
  mask.style.borderRadius = targetKey === 'profile' ? '50%' : '8px';

  document.getElementById('crop-zoom-slider').value = 100;
  applyCropTransform();

  modal.classList.remove('hidden');
}

function closeCropModal() {
  document.getElementById('modal-crop-image').classList.add('hidden');
}

function applyCropTransform() {
  const img = document.getElementById('crop-img-target');
  img.style.transform = `translate(${cropState.x}px, ${cropState.y}px) scale(${cropState.scale})`;
}

function saveCropResult() {
  // To draw cropped image, we will create a high-resolution cropped virtual canvas representation.
  const img = document.getElementById('crop-img-target');
  const canvas = document.createElement('canvas');
  canvas.width = 300;
  canvas.height = 300;
  const ctx = canvas.getContext('2d');

  // Compute boundaries based on translate offset and scale
  // The crop mask represents a circle in center of container viewport
  // Viewport width: 100%, height 240px. Mask is 180px x 180px
  // Compute absolute scale offsets relative to image original dims
  const scaleRatio = cropState.scale;
  
  // Quick canvas center calculations
  ctx.save();
  if (activeCropTarget === 'profile') {
    // Draw clip circular pathway
    ctx.arc(150, 150, 150, 0, Math.PI * 2);
    ctx.clip();
  }

  // Draw the image onto the canvas with offset translate scale coordinates
  // Scale center point is image coordinate center
  const drawWidth = 240 * scaleRatio;
  const drawHeight = img.offsetHeight * (drawWidth / img.offsetWidth);
  // Centers offsets
  const dx = 150 - drawWidth / 2 + cropState.x;
  const dy = 150 - drawHeight / 2 + cropState.y;

  ctx.drawImage(img, dx, dy, drawWidth, drawHeight);
  ctx.restore();

  const croppedBase64 = canvas.toDataURL('image/png');

  recordStateChange();
  const card = getActiveCard();
  if (activeCropTarget === 'profile') {
    card.data.profilePhoto = croppedBase64;
    toggleImagePreview('profile', croppedBase64);
  }
  saveSession();
  updateCardPreview();
  closeCropModal();
  showToast('Image repositioning applied', 'success');
}

// ==================== DYNAMIC QR CODE ====================
function initQRSettings() {
  document.getElementById('qr-target-action').addEventListener('change', (e) => {
    recordStateChange();
    const card = getActiveCard();
    card.settings.qrTarget = e.target.value;
    saveSession();
    updateQRLayout();
    updateCardPreview();
  });

  setupQRColorInput('qr-fg-color', 'qrFgColor');
  setupQRColorInput('qr-bg-color', 'qrBgColor');

  document.getElementById('qr-embed-logo').addEventListener('change', (e) => {
    recordStateChange();
    const card = getActiveCard();
    card.settings.qrEmbedLogo = e.target.checked;
    saveSession();
    updateQRLayout();
    updateCardPreview();
  });

  document.getElementById('qr-rounded').addEventListener('change', (e) => {
    recordStateChange();
    const card = getActiveCard();
    card.settings.qrRounded = e.target.checked;
    saveSession();
    updateQRLayout();
    updateCardPreview();
  });

  document.getElementById('qr-size').addEventListener('input', (e) => {
    const size = parseInt(e.target.value) || 200;
    document.getElementById('val-qrSize').textContent = size + 'px';
    updateQRLayout();
  });

  document.getElementById('btn-download-qr-png').addEventListener('click', downloadQRImage);
  document.getElementById('btn-copy-qr-code').addEventListener('click', copyQRCodeToClipboard);
}

function setupQRColorInput(id, key) {
  const picker = document.getElementById(id);
  const txt = document.getElementById(id + '-text');

  picker.addEventListener('input', () => {
    const card = getActiveCard();
    card.settings[key] = picker.value;
    txt.value = picker.value;
    updateQRLayout();
    updateCardPreview();
  });

  picker.addEventListener('change', () => {
    recordStateChange();
    saveSession();
  });
}

function getQRTargetValue(card) {
  switch (card.settings.qrTarget) {
    case 'website': return card.data.website || 'https://google.com';
    case 'portfolio': return card.data.portfolio || 'https://google.com';
    case 'vcard': return generatevCardString(card);
    case 'whatsapp': return `https://wa.me/${card.data.whatsapp.replace(/[^0-9]/g, '')}`;
    case 'linkedin': return card.data.linkedin || 'https://linkedin.com';
    default: return card.data.website || 'https://google.com';
  }
}

function updateQRLayout() {
  const card = getActiveCard();
  if (!card) return;

  const canvas = document.getElementById('qr-canvas-full');
  const ctx = canvas.getContext('2d');
  const qrVal = getQRTargetValue(card);

  const qrSizeSlider = document.getElementById('qr-size');
  const qrSize = qrSizeSlider ? parseInt(qrSizeSlider.value) : 200;

  canvas.width = qrSize;
  canvas.height = qrSize;

  // Generate QR Canvas using QRious
  const qr = new QRious({
    value: qrVal,
    size: qrSize,
    foreground: card.settings.qrFgColor,
    background: card.settings.qrBgColor,
    level: 'H' // High correction allows logo insertion
  });

  // Re-draw onto our element to apply custom rounded module details if enabled
  ctx.fillStyle = card.settings.qrBgColor;
  ctx.fillRect(0, 0, qrSize, qrSize);

  const qrCanvas = qr.image;
  ctx.drawImage(qrCanvas, 0, 0, qrSize, qrSize);

  // Embed Center profile/logo image if enabled
  if (card.settings.qrEmbedLogo && card.data.profilePhoto) {
    const logoImg = new Image();
    logoImg.src = card.data.profilePhoto;
    logoImg.onload = () => {
      const logoSize = Math.floor(qrSize * 0.22);
      const logoX = (qrSize - logoSize) / 2;
      const logoY = (qrSize - logoSize) / 2;
      const centerCoord = qrSize / 2;

      // Draw white center border backing
      ctx.fillStyle = card.settings.qrBgColor;
      ctx.beginPath();
      ctx.arc(centerCoord, centerCoord, (logoSize / 2) + 3, 0, Math.PI * 2);
      ctx.fill();

      // Draw circular profile image inside QR
      ctx.save();
      ctx.beginPath();
      ctx.arc(centerCoord, centerCoord, logoSize / 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(logoImg, logoX, logoY, logoSize, logoSize);
      ctx.restore();
    };
  }
}

function downloadQRImage() {
  const canvas = document.getElementById('qr-canvas-full');
  const link = document.createElement('a');
  link.download = 'digital_card_qr.png';
  link.href = canvas.toDataURL();
  link.click();
  showToast('QR Code PNG downloaded', 'success');
}

function copyQRCodeToClipboard() {
  const canvas = document.getElementById('qr-canvas-full');
  canvas.toBlob(blob => {
    const item = new ClipboardItem({ 'image/png': blob });
    navigator.clipboard.write([item]).then(() => {
      showToast('QR Code copied to clipboard', 'success');
    });
  });
}

// ==================== PREMIUM & AI TOOLS ====================
function initPremiumTools() {
  // AI bio suggester
  document.getElementById('btn-suggest-bio').addEventListener('click', generateAIBio);

  // Brand Color extractor
  document.getElementById('btn-extract-brand').addEventListener('click', extractBrandColors);

  // Palette buttons
  document.querySelectorAll('.btn-apply-palette').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const palette = e.currentTarget.getAttribute('data-palette');
      applyPalettePreset(palette);
    });
  });

  // JSON Export / Import
  document.getElementById('btn-export-profile-json').addEventListener('click', exportProfileJSON);
  document.getElementById('btn-trigger-import-json').addEventListener('click', () => {
    document.getElementById('input-import-json').click();
  });
  document.getElementById('input-import-json').addEventListener('change', importProfileJSON);

  // Random business card layout generator
  document.getElementById('btn-random-card').addEventListener('click', generateRandomCardSettings);
}

function generateAIBio() {
  const name = document.getElementById('field-fullName').value || 'Professional';
  const role = document.getElementById('field-designation').value || 'Builder';
  const company = document.getElementById('field-companyName').value || 'Tech Inc.';
  
  const templates = [
    `Product-focused ${role} at ${company}, specialized in building modern UI solutions, design systems, and driving pixel-perfect digital experiences.`,
    `Lead ${role} working at the intersection of business and development at ${company}. Focused on crafting clean user interfaces and workflows.`,
    `${role} with a passion for architectural design, clean layouts, and helping teams scale solutions at ${company}.`
  ];

  const suggested = templates[Math.floor(Math.random() * templates.length)];
  
  recordStateChange();
  const card = getActiveCard();
  card.data.bio = suggested;
  document.getElementById('field-bio').value = suggested;
  saveSession();
  updateCardPreview();
  showToast('AI Bio suggestion inserted!', 'success');
}

function extractBrandColors() {
  const card = getActiveCard();
  if (!card || !card.data.companyLogo) {
    showToast('Upload a company logo first.', 'error');
    return;
  }

  const img = new Image();
  img.src = card.data.companyLogo;
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 50;
    canvas.height = 50;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, 50, 50);

    const imgData = ctx.getImageData(0, 0, 50, 50).data;
    let rSum = 0, gSum = 0, bSum = 0, count = 0;
    let colors = [];

    for (let i = 0; i < imgData.length; i += 4) {
      const r = imgData[i];
      const g = imgData[i+1];
      const b = imgData[i+2];
      const a = imgData[i+3];

      // Exclude black/white/transparent background pixels
      if (a > 200 && (r + g + b) > 100 && (r + g + b) < 650) {
        colors.push(`rgb(${r},${g},${b})`);
        rSum += r;
        gSum += g;
        bSum += b;
        count++;
      }
    }

    if (count > 0) {
      const avgR = Math.floor(rSum / count);
      const avgG = Math.floor(gSum / count);
      const avgB = Math.floor(bSum / count);
      const hex = rgbToHex(avgR, avgG, avgB);

      recordStateChange();
      card.settings.bgColor = hex;
      card.settings.accentColor = hex;
      saveSession();
      loadActiveCardData();
      showToast('Brand accent color extracted!', 'success');
    } else {
      showToast('Could not extract dominant color.', 'error');
    }
  };
}

function rgbToHex(r, g, b) {
  const toHex = c => {
    const hex = c.toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return '#' + toHex(r) + toHex(g) + toHex(b);
}

function applyPalettePreset(palette) {
  recordStateChange();
  const card = getActiveCard();

  switch (palette) {
    case 'linear':
      card.settings.bgType = 'gradient';
      card.settings.gradColor1 = '#3b82f6';
      card.settings.gradColor2 = '#8b5cf6';
      card.settings.borderColor = '#4f46e5';
      break;
    case 'stripe':
      card.settings.bgType = 'solid';
      card.settings.bgColor = '#0a2540';
      card.settings.borderColor = '#635bff';
      break;
    case 'cyber':
      card.settings.bgType = 'solid';
      card.settings.bgColor = '#000000';
      card.settings.borderColor = '#fef08a';
      break;
    case 'luxury':
      card.settings.bgType = 'solid';
      card.settings.bgColor = '#111111';
      card.settings.borderColor = '#d4af37';
      break;
    case 'nordic':
      card.settings.bgType = 'gradient';
      card.settings.gradColor1 = '#e2e8f0';
      card.settings.gradColor2 = '#94a3b8';
      card.settings.borderColor = '#475569';
      break;
  }

  saveSession();
  loadActiveCardData();
  showToast(`Applied ${palette.toUpperCase()} palette preset`, 'success');
}

function checkContrast() {
  const card = getActiveCard();
  if (!card) return;

  // Simple WCAG calculation on solid color
  let bg = card.settings.bgColor;
  if (card.settings.bgType === 'gradient') bg = card.settings.gradColor1;

  // Convert Hex to RGB
  const c = bg.substring(1);
  const rgb = parseInt(c, 16);
  const r = (rgb >> 16) & 0xff;
  const g = (rgb >> 8) & 0xff;
  const b = (rgb >> 0) & 0xff;

  // Compute relative luminance
  const l = (0.2126 * r + 0.7152 * g + 0.0722 * b);
  const textL = l > 128 ? 0 : 255;
  const ratio = (Math.max(l, textL) + 0.05) / (Math.min(l, textL) + 0.05);

  const displayRatio = document.getElementById('contrast-ratio-val');
  const displayBadge = document.getElementById('contrast-status-badge');

  displayRatio.textContent = `Contrast Ratio: ${ratio.toFixed(1)}:1`;

  if (ratio >= 4.5) {
    displayBadge.textContent = 'AAA PASS';
    displayBadge.className = 'contrast-pass-badge pass';
  } else {
    displayBadge.textContent = 'FAIL (LOW)';
    displayBadge.className = 'contrast-pass-badge fail';
  }
}

function exportProfileJSON() {
  const card = getActiveCard();
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(card));
  const link = document.createElement('a');
  link.setAttribute('href', dataStr);
  link.setAttribute('download', `${card.name.toLowerCase().replace(/\s+/g, '_')}_profile.json`);
  link.click();
  showToast('JSON profile exported', 'success');
}

function importProfileJSON(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const importedObj = JSON.parse(event.target.result);
      if (importedObj && importedObj.data && importedObj.settings) {
        recordStateChange();
        importedObj.id = 'card_' + Date.now();
        importedObj.name = (importedObj.name || 'Imported Card') + ' (Imported)';
        cardsRegistry.push(importedObj);
        activeCardId = importedObj.id;
        saveSession();
        populateCardSelector();
        loadActiveCardData();
        showToast('JSON profile imported successfully!', 'success');
      } else {
        showToast('Invalid JSON schema config.', 'error');
      }
    } catch (err) {
      showToast('Error parsing file JSON.', 'error');
    }
  };
  reader.readAsText(file);
}

function generateRandomCardSettings() {
  recordStateChange();
  const card = getActiveCard();
  if (!card) return;

  const randomColor = () => '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0');
  card.settings.template = TEMPLATE_NAMES[Math.floor(Math.random() * TEMPLATE_NAMES.length)].name;
  card.settings.bgType = Math.random() > 0.5 ? 'solid' : 'gradient';
  card.settings.bgColor = randomColor();
  card.settings.gradColor1 = randomColor();
  card.settings.gradColor2 = randomColor();
  card.settings.borderRadius = Math.floor(Math.random() * 25);
  card.settings.borderThickness = Math.floor(Math.random() * 4);
  card.settings.borderColor = randomColor();
  card.settings.fontFamily = ['Outfit', 'Inter', 'Space Grotesk', 'Syne'][Math.floor(Math.random() * 4)];

  saveSession();
  loadActiveCardData();
  showToast('Layout randomized!', 'success');
}

// ==================== TEMPLATE CLASS NAME MAPPING ====================
function getTemplateClassName(templateName) {
  const map = {
    'Corporate': 'template-corporate',
    'Startup': 'template-startup',
    'Minimal': 'template-minimal',
    'Dark Mode': 'template-dark-mode',
    'Glassmorphism': 'template-glassmorphism',
    'Luxury Gold': 'template-luxury',
    'Modern Gradient': 'template-gradient',
    'Cyberpunk': 'template-cyberpunk',
    'Neon': 'template-neon',
    'Creative Designer': 'template-designer',
    'Developer': 'template-developer',
    'Architect': 'template-architect',
    'Medical': 'template-medical',
    'Education': 'template-education',
    'Finance': 'template-finance',
    'Marketing': 'template-marketing',
    'Consultant': 'template-consultant',
    'Photographer': 'template-photographer',
    'Freelancer': 'template-freelancer',
    'Executive': 'template-executive'
  };
  return map[templateName] || `template-${templateName.toLowerCase().replace(/\s+/g, '-')}`;
}

// ==================== RENDERING LOGIC & TEMPLATES ====================
function updateCardPreview() {
  const card = getActiveCard();
  if (!card) return;

  const frontTarget = document.getElementById('target-front-content');
  const backTarget = document.getElementById('target-back-content');

  frontTarget.innerHTML = renderCardFrontHTML(card);
  backTarget.innerHTML = renderCardBackHTML(card);

  // Apply card styles to containers
  const frontCanvas = document.getElementById('card-canvas-front');
  const backCanvas = document.getElementById('card-canvas-back');

  [frontCanvas, backCanvas].forEach(el => {
    // Fonts
    const fontMap = { Outfit: "'Outfit', sans-serif", Inter: "'Inter', sans-serif", 'Space Grotesk': "'Space Grotesk', sans-serif", Syne: "'Syne', sans-serif", 'Playfair Display': "'Playfair Display', serif", 'JetBrains Mono': "'JetBrains Mono', monospace" };
    el.style.fontFamily = fontMap[card.settings.fontFamily] || "'Inter', sans-serif";
    el.style.fontWeight = card.settings.fontWeight;
    el.style.letterSpacing = card.settings.letterSpacing + 'px';
    el.style.borderRadius = card.settings.borderRadius + 'px';
    el.style.border = `${card.settings.borderThickness}px ${card.settings.borderStyle} ${card.settings.borderColor}`;
    el.style.padding = card.settings.cardPadding + 'px';
    el.style.opacity = card.settings.cardOpacity / 100;

    // Alignment
    el.style.textAlign = card.settings.alignment;

    // Reset template class styles
    const sideClass = el.classList.contains('front-side') ? 'front-side' : 'back-side';
    el.className = `card-canvas-element ${sideClass}`;
    el.classList.add(getTemplateClassName(card.settings.template));

    // Background fill
    if (card.settings.bgType === 'solid') {
      el.style.background = card.settings.bgColor;
    } else if (card.settings.bgType === 'gradient') {
      el.style.background = `linear-gradient(${card.settings.gradAngle}deg, ${card.settings.gradColor1}, ${card.settings.gradColor2})`;
    } else if (card.settings.bgType === 'image') {
      el.style.background = `url('${card.settings.bgImage}') center/cover no-repeat`;
    }

    // Glassmorphism overlays
    if (card.settings.glassEffect) {
      el.style.backdropFilter = `blur(${card.settings.glassBlur}px)`;
      el.style.webkitBackdropFilter = `blur(${card.settings.glassBlur}px)`;
      el.style.backgroundColor = 'rgba(24, 24, 27, 0.4)';
    } else {
      el.style.backdropFilter = 'none';
      el.style.webkitBackdropFilter = 'none';
    }

    // Box shadows
    el.style.boxShadow = `0 4px 6px rgba(0,0,0,0.1), 0 20px ${card.settings.shadowStrength}px rgba(0,0,0,0.35), 0 0 0 1px rgba(255,255,255,0.06) inset`;
  });

  // Render QR in preview back side target
  const previewBackQR = backTarget.querySelector('.tc-qr-wrapper');
  if (previewBackQR) {
    const previewQRCanvas = document.createElement('canvas');
    previewQRCanvas.className = 'tc-qr';
    previewBackQR.appendChild(previewQRCanvas);

    const qr = new QRious({
      element: previewQRCanvas,
      value: getQRTargetValue(card),
      size: 70,
      foreground: card.settings.qrFgColor,
      background: card.settings.qrBgColor
    });
  }

  // Reload icons
  initLucide();
}

function renderCardFrontHTML(card) {
  const d = card.data;
  const s = card.settings;

  const initials = (d.fullName || 'U').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  const profileImg = d.profilePhoto
    ? `<div class="tc-profile tc-profile-ring" style="background-image: url('${d.profilePhoto}')"></div>`
    : `<div class="tc-profile tc-profile-ring tc-profile-initials">${initials}</div>`;
  const logoImg = d.companyLogo ? `<img src="${d.companyLogo}" class="tc-logo" alt="Logo">` : '';

  const skillsHTML = d.skills.slice(0, 3).map(skill => `<span class="card-skill-badge">${skill}</span>`).join('');

  const activeSocials = d.socials.filter(soc => soc.enabled && soc.url);
  const socialIconsHTML = activeSocials.slice(0, 5).map(soc => {
    return `<span class="card-social-icon" title="${soc.platform}"><i data-lucide="${getSocialIconName(soc.platform)}"></i></span>`;
  }).join('');

  const signatureImg = d.signature ? `<img src="${d.signature}" class="tc-sig tc-sig-front" alt="Signature">` : '';

  const deptBadge = d.department ? `<span class="card-dept-badge">${d.department}</span>` : '';

  return `
    <div class="card-accent-bar"></div>
    <div class="card-layout-wrapper">
      <div class="card-top">
        <div class="card-identity">
          ${logoImg ? `<div class="card-logo-row">${logoImg}</div>` : ''}
          <div class="card-name" style="font-size: ${s.fontSize}%">${d.fullName}</div>
          <div class="card-title card-title-accent">${d.designation}</div>
          <div class="card-company">${d.companyName}</div>
          ${deptBadge}
        </div>
        ${profileImg}
      </div>

      <div class="card-divider"></div>

      <div class="card-middle">
        <p class="card-bio">${d.bio}</p>
        ${skillsHTML ? `<div class="card-skills-list">${skillsHTML}</div>` : ''}
      </div>

      <div class="card-bottom">
        <div class="card-contact-col">
          ${d.email ? `<div class="card-meta-line"><i data-lucide="mail"></i><span>${d.email}</span></div>` : ''}
          ${d.mobile ? `<div class="card-meta-line"><i data-lucide="phone"></i><span>${d.mobile}</span></div>` : ''}
          ${d.website ? `<div class="card-meta-line"><i data-lucide="globe"></i><span>${d.website.replace(/^https?:\/\//, '')}</span></div>` : ''}
        </div>
        <div class="card-footer-right">
          ${socialIconsHTML ? `<div class="card-social-icons">${socialIconsHTML}</div>` : ''}
          ${signatureImg}
        </div>
      </div>
    </div>
  `;
}

function renderCardBackHTML(card) {
  const d = card.data;
  const logoImg = d.companyLogo
    ? `<img src="${d.companyLogo}" class="tc-logo tc-logo-back" alt="Logo">`
    : `<div class="tc-back-brand">${d.companyName || 'DigitalCard'}</div>`;
  const signatureImg = d.signature
    ? `<div class="tc-sig-block"><img src="${d.signature}" class="tc-sig" alt="Signature"><span class="tc-sig-label">Authorized Signature</span></div>`
    : '';

  return `
    <div class="card-back-layout">
      <div class="card-back-header">
        ${logoImg}
      </div>
      <div class="tc-qr-wrapper">
        <!-- Canvas injected here -->
      </div>
      <div class="tc-qr-label">Scan to Connect</div>
      <div class="card-back-footer">
        ${d.fullName ? `<div class="tc-back-name">${d.fullName}</div>` : ''}
        ${signatureImg}
      </div>
    </div>
  `;
}

function updateCardScoreAndCompletion() {
  const card = getActiveCard();
  if (!card) return;

  // Estimate card completion percentage
  let score = 0;
  const fields = ['fullName', 'designation', 'companyName', 'bio', 'email', 'mobile', 'website', 'profilePhoto', 'companyLogo'];
  fields.forEach(f => {
    if (card.data[f]) score++;
  });

  const completionPct = Math.min(100, Math.floor((score / fields.length) * 100));
  document.getElementById('profile-completion-bar').style.width = completionPct + '%';
  document.getElementById('profile-completion-text').textContent = completionPct + '%';

  // Compute print grade quality
  const badge = document.getElementById('card-score-badge');
  const printLabel = document.getElementById('print-quality-label');

  if (completionPct > 80 && card.data.profilePhoto) {
    badge.textContent = 'Score: A+';
    printLabel.textContent = 'Quality: Excellent (300 DPI)';
    printLabel.style.color = 'var(--success)';
  } else if (completionPct > 50) {
    badge.textContent = 'Score: B';
    printLabel.textContent = 'Quality: Moderate (150 DPI)';
    printLabel.style.color = '#eab308';
  } else {
    badge.textContent = 'Score: C';
    printLabel.textContent = 'Quality: Low Resolution';
    printLabel.style.color = 'var(--error)';
  }
}

// ==================== PREVIEW CONTROLS ====================
function initThreeDEffect() {
  const vp = document.getElementById('preview-viewport');
  const fl = document.getElementById('preview-card-flipper');

  // Preview Side Switcher Segmented
  const sideBtns = document.querySelectorAll('#ctrl-preview-side .control-btn');
  sideBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      sideBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const side = btn.getAttribute('data-val');
      activePreviewSide = side;

      if (side === 'back') {
        fl.classList.add('flipped');
        document.getElementById('btn-flip-card').innerHTML = '<i data-lucide="refresh-cw"></i> Flip Card (Front View)';
      } else {
        fl.classList.remove('flipped');
        document.getElementById('btn-flip-card').innerHTML = '<i data-lucide="refresh-cw"></i> Flip Card (Back View)';
      }
      initLucide();
    });
  });

  // Flip manual button
  document.getElementById('btn-flip-card').addEventListener('click', () => {
    const activeBtn = document.querySelector('#ctrl-preview-side .control-btn.active');
    const nextBtn = Array.from(sideBtns).find(b => b !== activeBtn);
    nextBtn.click();
  });

  // 3D rotation toggle
  document.getElementById('btn-rotate-3d').addEventListener('click', () => {
    is3DActive = !is3DActive;
    if (!is3DActive) {
      fl.style.transform = activePreviewSide === 'back' ? 'rotateY(180deg)' : 'rotateY(0deg)';
      document.getElementById('btn-rotate-3d').style.color = 'var(--text-secondary)';
      showToast('3D Tilt Hover Disabled', 'success');
    } else {
      document.getElementById('btn-rotate-3d').style.color = 'var(--accent)';
      showToast('3D Tilt Hover Enabled', 'success');
    }
  });

  // Mouse move physics
  vp.addEventListener('mousemove', (e) => {
    if (!is3DActive) return;

    const rect = vp.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Calculate rotation angles relative to center of element
    const rx = ((rect.height / 2) - y) / 8;
    const ry = (x - (rect.width / 2)) / 10;

    const baseAngle = activePreviewSide === 'back' ? 180 : 0;
    fl.style.transform = `rotateX(${rx}deg) rotateY(${baseAngle + ry}deg)`;

    // Tilt reflections glare
    const glareEl = activePreviewSide === 'back' ? document.querySelector('.back-side .card-glare') : document.querySelector('.front-side .card-glare');
    if (glareEl) {
      glareEl.style.opacity = '1';
      glareEl.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0) 70%)`;
    }
  });

  vp.addEventListener('mouseleave', () => {
    if (!is3DActive) return;
    const baseAngle = activePreviewSide === 'back' ? 180 : 0;
    fl.style.transform = `rotateX(0deg) rotateY(${baseAngle}deg)`;
    document.querySelectorAll('.card-glare').forEach(g => g.style.opacity = '0');
  });

  // Fullscreen Preview triggers
  document.getElementById('btn-fullscreen-card').addEventListener('click', () => {
    const overlay = document.getElementById('fullscreen-viewport-overlay');
    const holder = document.getElementById('fullscreen-card-holder');
    
    // Copy active card layout node
    holder.innerHTML = '';
    const activeCanvas = activePreviewSide === 'back' ? document.getElementById('card-canvas-back') : document.getElementById('card-canvas-front');
    const clone = activeCanvas.cloneNode(true);
    clone.style.transform = 'none';
    clone.style.boxShadow = 'none';
    
    holder.appendChild(clone);
    overlay.classList.remove('hidden');
  });

  document.getElementById('btn-close-fullscreen').addEventListener('click', () => {
    document.getElementById('fullscreen-viewport-overlay').classList.add('hidden');
  });

  // Zoom previews
  let zoomState = false;
  document.getElementById('btn-zoom-card').addEventListener('click', () => {
    zoomState = !zoomState;
    vp.style.transform = zoomState ? 'scale(1.2)' : 'none';
  });
}

// ==================== TEMPLATES DISPLAY GRID ====================
function renderTemplatesWorkspace() {
  const grid = document.getElementById('app-templates-grid');
  grid.innerHTML = '';

  TEMPLATE_NAMES.forEach(t => {
    const cardEl = document.createElement('div');
    cardEl.className = 'template-card-preview';
    cardEl.style.background = getTemplateStaticGradient(t.name);
    cardEl.style.height = '110px';
    cardEl.innerHTML = `
      <div class="overlay">
        <span>${t.name}</span>
        <button class="btn-fav-tmpl" style="background:none;border:none;color:white;cursor:pointer;"><i data-lucide="star" style="width:14px;height:14px;"></i></button>
      </div>
    `;

    cardEl.addEventListener('click', (e) => {
      if (e.target.closest('.btn-fav-tmpl')) return;
      recordStateChange();
      const card = getActiveCard();
      card.settings.template = t.name;
      saveSession();
      loadActiveCardData();
      showToast(`Applied ${t.name} template`, 'success');
    });

    grid.appendChild(cardEl);
  });
  initLucide();
}

// ==================== EXPORTS & SHARING ====================
function initExportShare() {
  document.getElementById('btn-download-png').addEventListener('click', () => downloadCardImage('png'));
  document.getElementById('btn-download-jpeg').addEventListener('click', () => downloadCardImage('jpeg'));
  document.getElementById('btn-download-pdf').addEventListener('click', downloadCardPDF);
  document.getElementById('btn-download-svg').addEventListener('click', downloadCardSVG);
  document.getElementById('btn-download-vcard').addEventListener('click', downloadvCard);

  // Sharing links
  document.getElementById('btn-copy-card-link').addEventListener('click', () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      showToast('App link copied to clipboard!', 'success');
    });
  });

  document.getElementById('btn-copy-card-html').addEventListener('click', () => {
    const card = getActiveCard();
    const htmlString = activePreviewSide === 'back' ? renderCardBackHTML(card) : renderCardFrontHTML(card);
    navigator.clipboard.writeText(htmlString).then(() => {
      showToast('HTML code snippet copied to clipboard!', 'success');
    });
  });

  document.getElementById('btn-print-card').addEventListener('click', () => {
    window.print();
  });

  // Web Share API support
  const shareBtn = document.getElementById('btn-web-share');
  if (navigator.share) {
    shareBtn.classList.remove('hidden');
    shareBtn.addEventListener('click', () => {
      const card = getActiveCard();
      if (!card) return;
      navigator.share({
        title: `${card.data.fullName} - Digital Business Card`,
        text: `Connect with ${card.data.fullName}, ${card.data.designation} at ${card.data.companyName}`,
        url: window.location.href
      }).then(() => {
        showToast('Shared successfully!', 'success');
      }).catch((err) => {
        console.log('Share canceled or failed:', err);
      });
    });
  }
}

// ==================== LOGIN MODAL ====================
let loginButtonHandler = null;

function initLoginModal() {
  const modal = document.getElementById('modal-login');
  const closeBtn = document.getElementById('btn-close-login-modal');
  const form = document.getElementById('form-login');
  const googleBtn = document.getElementById('btn-google-login');

  closeBtn && closeBtn.addEventListener('click', () => {
    modal.classList.add('hidden');
  });

  modal && modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
  });

  form && form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;

    if (!email || !password) {
      showToast('Please fill in all fields.', 'error');
      return;
    }

    const userData = { email, name: email.split('@')[0], loggedIn: true };
    localStorage.setItem('digitalcard_user', JSON.stringify(userData));
    modal.classList.add('hidden');
    showToast(`Welcome back, ${userData.name}!`, 'success');
    updateLoginButtonState(userData);
  });

  googleBtn && googleBtn.addEventListener('click', () => {
    const demoUser = { email: 'user@gmail.com', name: 'Google User', loggedIn: true, provider: 'google' };
    localStorage.setItem('digitalcard_user', JSON.stringify(demoUser));
    modal.classList.add('hidden');
    showToast('Signed in with Google!', 'success');
    updateLoginButtonState(demoUser);
  });

  const savedUser = localStorage.getItem('digitalcard_user');
  if (savedUser) {
    try {
      const userData = JSON.parse(savedUser);
      if (userData.loggedIn) {
        updateLoginButtonState(userData);
        return;
      }
    } catch (e) {}
  }
  bindLoginButton(null);
}

function bindLoginButton(user) {
  const btn = document.getElementById('btn-login-header');
  if (!btn) return;

  if (loginButtonHandler) {
    btn.removeEventListener('click', loginButtonHandler);
    loginButtonHandler = null;
  }

  if (user && user.loggedIn) {
    btn.textContent = user.name || 'Account';
    btn.classList.add('btn-logged-in');
    loginButtonHandler = () => {
      if (confirm(`Signed in as ${user.email}. Sign out?`)) {
        localStorage.removeItem('digitalcard_user');
        showToast('Signed out successfully', 'success');
        bindLoginButton(null);
      }
    };
  } else {
    btn.textContent = 'Sign In';
    btn.classList.remove('btn-logged-in');
    loginButtonHandler = () => {
      document.getElementById('modal-login').classList.remove('hidden');
    };
  }

  btn.addEventListener('click', loginButtonHandler);
}

function updateLoginButtonState(user) {
  bindLoginButton(user);
}

// ==================== SIGNATURE PAD ====================
let signaturePadState = {
  isDrawing: false,
  hasStrokes: false,
  lastX: 0,
  lastY: 0
};

function initSignaturePad() {
  const modal = document.getElementById('modal-signature-pad');
  const canvas = document.getElementById('signature-canvas');
  const ctx = canvas.getContext('2d');

  document.getElementById('btn-close-signature-modal').addEventListener('click', closeSignaturePad);
  document.getElementById('btn-cancel-signature').addEventListener('click', closeSignaturePad);
  document.getElementById('btn-clear-signature').addEventListener('click', () => clearSignatureCanvas(ctx, canvas));
  document.getElementById('btn-save-signature').addEventListener('click', () => saveSignatureFromPad(canvas));

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeSignaturePad();
  });

  const startDraw = (x, y) => {
    signaturePadState.isDrawing = true;
    signaturePadState.hasStrokes = true;
    signaturePadState.lastX = x;
    signaturePadState.lastY = y;
  };

  const drawLine = (x, y) => {
    if (!signaturePadState.isDrawing) return;
    ctx.beginPath();
    ctx.moveTo(signaturePadState.lastX, signaturePadState.lastY);
    ctx.lineTo(x, y);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    signaturePadState.lastX = x;
    signaturePadState.lastY = y;
  };

  const endDraw = () => {
    signaturePadState.isDrawing = false;
  };

  canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    startDraw((e.clientX - rect.left) * scaleX, (e.clientY - rect.top) * scaleY);
  });

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    drawLine((e.clientX - rect.left) * scaleX, (e.clientY - rect.top) * scaleY);
  });

  canvas.addEventListener('mouseup', endDraw);
  canvas.addEventListener('mouseleave', endDraw);

  canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    startDraw((touch.clientX - rect.left) * scaleX, (touch.clientY - rect.top) * scaleY);
  }, { passive: false });

  canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    drawLine((touch.clientX - rect.left) * scaleX, (touch.clientY - rect.top) * scaleY);
  }, { passive: false });

  canvas.addEventListener('touchend', endDraw);
}

function openSignaturePad() {
  const canvas = document.getElementById('signature-canvas');
  const ctx = canvas.getContext('2d');
  clearSignatureCanvas(ctx, canvas);
  document.getElementById('modal-signature-pad').classList.remove('hidden');
}

function closeSignaturePad() {
  document.getElementById('modal-signature-pad').classList.add('hidden');
}

function clearSignatureCanvas(ctx, canvas) {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(24, canvas.height - 36);
  ctx.lineTo(canvas.width - 24, canvas.height - 36);
  ctx.stroke();
  ctx.setLineDash([]);
  signaturePadState.hasStrokes = false;
}

function saveSignatureFromPad(canvas) {
  if (!signaturePadState.hasStrokes) {
    showToast('Please draw your signature first.', 'error');
    return;
  }

  const base64 = canvas.toDataURL('image/png');
  recordStateChange();
  const card = getActiveCard();
  card.data.signature = base64;
  saveSession();
  toggleImagePreview('signature', base64);
  updateCardPreview();
  updateCardScoreAndCompletion();
  closeSignaturePad();
  showToast('Signature saved! Flip card to see it on the back.', 'success');
}

function downloadCardImage(format) {
  const cardElement = activePreviewSide === 'back' ? document.getElementById('card-canvas-back') : document.getElementById('card-canvas-front');
  
  // Render using html2canvas with scale multiplier for print quality
  window.html2canvas(cardElement, {
    scale: 3, // 3x resolution output
    backgroundColor: null,
    useCORS: true
  }).then(canvas => {
    const link = document.createElement('a');
    link.download = `business_card_${activePreviewSide}.${format}`;
    link.href = canvas.toDataURL(`image/${format === 'jpeg' ? 'jpeg' : 'png'}`);
    link.click();

    // Trigger celebratory confetti on download success
    if (window.confetti) {
      window.confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }

    showToast(`High-resolution ${format.toUpperCase()} downloaded successfully!`, 'success');
  });
}

function downloadCardPDF() {
  const cardElement = activePreviewSide === 'back' ? document.getElementById('card-canvas-back') : document.getElementById('card-canvas-front');

  window.html2canvas(cardElement, {
    scale: 3,
    backgroundColor: null,
    useCORS: true
  }).then(canvas => {
    const imgData = canvas.toDataURL('image/png');
    const { jsPDF } = window.jspdf;

    // Standard business card is 3.5in x 2in (88.9mm x 50.8mm)
    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: [88.9, 50.8]
    });

    pdf.addImage(imgData, 'PNG', 0, 0, 88.9, 50.8);
    pdf.save(`business_card_${activePreviewSide}.pdf`);

    if (window.confetti) {
      window.confetti({ particleCount: 80, spread: 60 });
    }
    showToast('Vector Print PDF downloaded', 'success');
  });
}

function downloadCardSVG() {
  const card = getActiveCard();
  if (!card) return;

  const html = activePreviewSide === 'back' ? renderCardBackHTML(card) : renderCardFrontHTML(card);
  const svgString = `
    <svg xmlns="http://www.w3.org/2000/svg" width="420" height="240" viewBox="0 0 420 240">
      <foreignObject width="100%" height="100%">
        <div xmlns="http://www.w3.org/1999/xhtml" style="font-family:sans-serif; width:100%; height:100%; border-radius:12px; background:${card.settings.bgColor}; color:white; padding:24px;">
          ${html}
        </div>
      </foreignObject>
    </svg>
  `;

  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const link = document.createElement('a');
  link.download = `business_card_${activePreviewSide}.svg`;
  link.href = URL.createObjectURL(blob);
  link.click();
  showToast('SVG file exported', 'success');
}

// Generate VCARD Profile String
function generatevCardString(card) {
  const d = card.data;
  return [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${d.fullName}`,
    `ORG:${d.companyName};${d.department}`,
    `TITLE:${d.designation}`,
    `EMAIL;TYPE=PREF,INTERNET:${d.email}`,
    `TEL;TYPE=CELL:${d.mobile}`,
    `TEL;TYPE=WORK,VOICE:${d.officePhone}`,
    `URL:${d.website}`,
    `ADR;TYPE=WORK:;;${d.address}`,
    'END:VCARD'
  ].join('\n');
}

function downloadvCard() {
  const card = getActiveCard();
  if (!card) return;

  const vcfContent = generatevCardString(card);
  const blob = new Blob([vcfContent], { type: 'text/vcard;charset=utf-8' });
  const link = document.createElement('a');
  link.download = `${card.data.fullName.replace(/\s+/g, '_')}_contact.vcf`;
  link.href = URL.createObjectURL(blob);
  link.click();
  showToast('vCard contact file downloaded!', 'success');
}

// ==================== TOAST & ALERTS ====================
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <i data-lucide="${type === 'success' ? 'check-circle' : 'alert-circle'}"></i>
    <span>${message}</span>
  `;
  container.appendChild(toast);
  initLucide();

  setTimeout(() => {
    toast.style.animation = 'slide-in 0.3s ease reverse forwards';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// ==================== KEYBOARD SHORTCUTS ====================
function initKeyboardShortcuts() {
  // Modal buttons
  document.getElementById('btn-keyboard-shortcuts').addEventListener('click', () => {
    document.getElementById('modal-shortcuts').classList.remove('hidden');
  });

  document.getElementById('btn-close-shortcuts-modal').addEventListener('click', () => {
    document.getElementById('modal-shortcuts').classList.add('hidden');
  });

  document.getElementById('btn-close-shortcuts-done').addEventListener('click', () => {
    document.getElementById('modal-shortcuts').classList.add('hidden');
  });

  window.addEventListener('keydown', (e) => {
    // Esc closes all modals
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-overlay').forEach(m => m.classList.add('hidden'));
      document.getElementById('fullscreen-viewport-overlay').classList.add('hidden');
    }

    // Space flips card preview side (excluding text fields)
    if (e.key === ' ' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
      e.preventDefault();
      document.getElementById('btn-flip-card').click();
    }

    // Ctrl + E switches workspace/home views
    if (e.ctrlKey && e.key.toLowerCase() === 'e') {
      e.preventDefault();
      const isLandingHidden = document.getElementById('view-landing').classList.contains('hidden');
      switchView(isLandingHidden ? 'landing' : 'app');
    }

    // Ctrl + Z / Ctrl + Y Undo Redo shortcuts
    if (e.ctrlKey && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      triggerUndo();
    }
    if (e.ctrlKey && e.key.toLowerCase() === 'y') {
      e.preventDefault();
      triggerRedo();
    }

    // Ctrl + S Save draft alert
    if (e.ctrlKey && e.key.toLowerCase() === 's') {
      e.preventDefault();
      recordStateChange();
      saveSession();
      showToast('Draft auto-saved successfully!', 'success');
    }
  });
}
