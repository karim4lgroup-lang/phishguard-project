// Each browser gets a random id the first time, kept in localStorage.
// The server uses it to show each browser only its own history. No login, no name.
const KEY = "phishguard-client-id";

function makeId() {
  if (window.crypto && window.crypto.randomUUID) return window.crypto.randomUUID();
  return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12);
}

export function getClientId() {
  try {
    let id = localStorage.getItem(KEY);
    if (!id) {
      id = makeId();
      localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    return makeId();
  }
}
