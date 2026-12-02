const PREFIX = "karyab_";

function createStore(getStore) {
  return {
    get(key, fallback = null) {
      try {
        const raw = getStore().getItem(PREFIX + key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        getStore().setItem(PREFIX + key, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    },
    remove(key) {
      try {
        getStore().removeItem(PREFIX + key);
      } catch {
        /* ignore */
      }
    },
  };
}

export const storage = createStore(() => localStorage);
export const sessionStore = createStore(() => sessionStorage);