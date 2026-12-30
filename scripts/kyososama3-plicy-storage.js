// Use a game-specific IndexedDB on PLiCy and carry over earlier browser saves.
async function openPlicyStorage() {
  let previous;
  try { previous = window.localStorage; } catch {}
  const records = new Map();
  const db = await new Promise(resolve => {
    let request;
    try { request = indexedDB.open('plicy_kyososama3_243557', 1); }
    catch { resolve(null); return; }
    let decided = false;
    const finish = value => {
      if (decided) { value?.close(); return; }
      decided = true;
      clearTimeout(timer);
      resolve(value);
    };
    const timer = setTimeout(() => finish(null), 2500);
    request.onupgradeneeded = () => request.result.createObjectStore('saves');
    request.onblocked = request.onerror = () => finish(null);
    request.onsuccess = () => {
      const database = request.result;
      if (decided) { database.close(); return; }
      const tx = database.transaction('saves', 'readonly');
      const cursor = tx.objectStore('saves').openCursor();
      const loaded = new Map();
      cursor.onsuccess = () => {
        const entry = cursor.result;
        if (entry) { loaded.set(entry.key, entry.value); entry.continue(); }
      };
      tx.oncomplete = () => {
        if (!decided) for (const [key, value] of loaded) records.set(key, value);
        finish(database);
      };
      tx.onabort = () => { database.close(); finish(null); };
    };
  });

  function save(key, value) {
    let mirrored = false;
    try {
      if (previous) {
        if (value === null) previous.removeItem(key); else previous.setItem(key, value);
        mirrored = true;
      }
    } catch {}
    if (value === null) records.delete(key); else records.set(key, value);
    if (db) {
      try {
        const tx = db.transaction('saves', 'readwrite');
        const store = tx.objectStore('saves');
        if (value === null) store.delete(key); else store.put(value, key);
        tx.onabort = () => {
          if (!mirrored) {
            const warning = document.querySelector('#storage-warning');
            if (warning) warning.textContent = '育成記録を保存できませんでした。遊び方・設定から記録を書き出せます。';
          }
        };
        return;
      } catch {}
    }
    if (!mirrored) throw new Error('Game storage unavailable');
  }

  return {
    getItem(key) {
      if (records.has(key)) return records.get(key);
      let oldValue = null;
      try { oldValue = previous?.getItem(key) ?? null; } catch {}
      if (oldValue !== null && db) {
        try { save(key, oldValue); } catch {}
      }
      return oldValue;
    },
    setItem(key, value) { save(key, String(value)); },
    removeItem(key) { save(key, null); }
  };
}
