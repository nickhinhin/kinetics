import { fetchGroupBuyConfig, parseGroupBuyValue, isFirebaseConfigured } from './firebase.js';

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
        const text = card.querySelector('.progress-text');

        if (fill) fill.style.width = `${pct}%`;
        if (text) {
          text.textContent = pct >= 80 || current >= max
            ? `快額! ${current}/${max} 已加入`
            : `${current}/${max} 已加入`;
        }
      });
    })
    .catch(() => {
      // Keep local defaults when remote config fetch fails.
    });
}

updateGroupBuyFromRemoteConfig();
