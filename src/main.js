/**
 * Full-page scroll: update active nav on scroll;
 * Nav: hover = show page name tooltip, click = scroll to section.
 * Group buy numbers are updated from Firebase Remote Config.
 */
import { fetchGroupBuyConfig, parseGroupBuyValue, isFirebaseConfigured } from './firebase.js';

const sections = document.querySelectorAll('.page');
const nav = document.getElementById('pageNav');
const navLines = document.getElementById('navLines');
const tooltip = document.getElementById('navTooltip');

const PAGE_NAMES = [];
sections.forEach((s) => {
  const name = s.getAttribute('data-name');
  if (name) PAGE_NAMES.push(name);
});

// Build nav: each row = line + page name (name moves with active line when scrolling)
sections.forEach((section, i) => {
  const item = document.createElement('div');
  item.className = 'nav-item';
  item.setAttribute('data-index', String(i));

  const line = document.createElement('button');
  line.type = 'button';
  line.className = 'nav-line';
  line.setAttribute('aria-label', PAGE_NAMES[i] || `Page ${i + 1}`);
  line.setAttribute('data-index', String(i));
  line.setAttribute('data-name', PAGE_NAMES[i] || '');

  const label = document.createElement('span');
  label.className = 'nav-label';
  label.textContent = PAGE_NAMES[i] || '';

  item.appendChild(line);
  item.appendChild(label);
  navLines.appendChild(item);
});

const items = navLines.querySelectorAll('.nav-item');
const lines = navLines.querySelectorAll('.nav-line');

function setActive(index) {
  items.forEach((el, i) => {
    el.classList.toggle('active', i === index);
  });
}

function showTooltip(text, left, top) {
  tooltip.textContent = text;
  tooltip.style.left = left + 'px';
  tooltip.style.top = top + 'px';
  tooltip.classList.add('visible');
}

function hideTooltip() {
  tooltip.classList.remove('visible');
}

// Scroll spy: which section is in view
function updateActiveFromScroll() {
  const viewportMid = window.scrollY + window.innerHeight / 2;
  let activeIndex = 0;
  sections.forEach((section, i) => {
    const top = section.offsetTop;
    const bottom = top + section.offsetHeight;
    if (viewportMid >= top && viewportMid <= bottom) {
      activeIndex = i;
    }
  });
  setActive(activeIndex);
}

// Click nav line -> scroll to section
lines.forEach((line) => {
  line.addEventListener('click', () => {
    const index = parseInt(line.getAttribute('data-index'), 10);
    const section = sections[index];
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  line.addEventListener('mouseenter', (e) => {
    const name = line.getAttribute('data-name');
    if (name) {
      const rect = line.getBoundingClientRect();
      showTooltip(name, 40, rect.top - 4);
    }
  });

  line.addEventListener('mouseleave', hideTooltip);
});

// Hide tooltip when mouse leaves nav area
nav.addEventListener('mouseleave', hideTooltip);

// Scroll listener
window.addEventListener('scroll', updateActiveFromScroll, { passive: true });
// Initial state
updateActiveFromScroll();

// Remote Config: update group buy card numbers (groupBuy1, groupbuy2, groupbuy3)
const REMOTE_CONFIG_KEYS = ['groupBuy1', 'groupbuy2', 'groupbuy3'];
function updateGroupBuyFromRemoteConfig() {
  if (!isFirebaseConfigured()) return;
  fetchGroupBuyConfig()
    .then((config) => {
      [1, 2, 3].forEach((groupIndex) => {
        const key = REMOTE_CONFIG_KEYS[groupIndex - 1];
        const raw = config[key] || '';
        if (!raw) return;
        const { current, max, pct } = parseGroupBuyValue(raw);
        const card = document.querySelector(`.group-card[data-group="${groupIndex}"]`);
        if (!card) return;
        const fill = card.querySelector('.card-progress-fill');
        const pctEl = card.querySelector('.card-progress-pct');
        const textEl = card.querySelector('.progress-text');
        if (fill) fill.style.width = `${pct}%`;
        if (pctEl) pctEl.textContent = `${pct}%`;
        if (textEl) {
          textEl.textContent = pct >= 80 || current >= max ? `快額! ${current}/${max}` : `${current}/${max}`;
        }
      });
    })
    .catch(() => { /* keep default values on error */ });
}
updateGroupBuyFromRemoteConfig();
