export const CURRENT_STORAGE_SCHEMA = 2;

export function readVersionedStorage(storage, key, legacyKey, normalize, fallback) {
  try {
    const current = storage?.getItem(key);
    if (current) {
      if (current.length > 2_000_000) return fallback;
      const record = JSON.parse(current);
      if (record?.schemaVersion === CURRENT_STORAGE_SCHEMA) return normalize(record.data, fallback);
    }
    const legacy = storage?.getItem(legacyKey);
    if (!legacy) return fallback;
    if (legacy.length > 2_000_000) return fallback;
    let legacyData;
    try { legacyData = JSON.parse(legacy); } catch { legacyData = legacy; }
    const data = normalize(legacyData, fallback);
    // A full/blocked store must not hide a valid legacy record that was read successfully.
    writeVersionedStorage(storage, key, data);
    return data;
  } catch {
    return fallback;
  }
}

export function writeVersionedStorage(storage, key, data) {
  try {
    if (!storage) return false;
    storage.setItem(key, JSON.stringify({ schemaVersion: CURRENT_STORAGE_SCHEMA, data }));
    return true;
  } catch {
    return false;
  }
}
