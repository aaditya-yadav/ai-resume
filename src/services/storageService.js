const STORAGE_KEY = 'atsHistory';
const THEME_KEY = 'theme';

export function getHistory() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : [];
}

export function saveHistoryItem(item) {
  const history = getHistory();
  history.unshift(item);
  if (history.length > 5) history.pop();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  return history;
}

export function deleteHistoryItem(index) {
  const history = getHistory();
  history.splice(index, 1);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  return history;
}

export function getTheme() {
  return localStorage.getItem(THEME_KEY);
}

export function saveTheme(theme) {
  localStorage.setItem(THEME_KEY, theme);
}
