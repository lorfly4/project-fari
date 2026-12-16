const storageKey = 'cerita-siaga-progres';

function bacaProgres() {
  try {
    const saved = window.localStorage.getItem(storageKey);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function ceritaSelesai(id) {
  try {
    const completed = new Set(bacaProgres());
    completed.add(id);
    window.localStorage.setItem(storageKey, JSON.stringify([...completed]));
  } catch {
    return false;
  }
  return true;
}

export function sudahSelesai(id) {
  return bacaProgres().includes(id);
}
