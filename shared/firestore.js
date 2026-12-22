// Helper bersama untuk api/og-meta.js (Vercel function) dan scripts/generate-sitemap.js.
// Mengonversi format nilai REST API Firestore menjadi nilai JS biasa.

export function parseFirestoreValue(field) {
  if (!field) return null;
  if (field.stringValue !== undefined) return field.stringValue;
  if (field.integerValue !== undefined) return Number(field.integerValue);
  if (field.doubleValue !== undefined) return Number(field.doubleValue);
  if (field.booleanValue !== undefined) return field.booleanValue;
  if (field.arrayValue && field.arrayValue.values) {
    return field.arrayValue.values.map(parseFirestoreValue);
  }
  if (field.mapValue && field.mapValue.fields) {
    const obj = {};
    for (const [key, val] of Object.entries(field.mapValue.fields)) {
      obj[key] = parseFirestoreValue(val);
    }
    return obj;
  }
  return null;
}

export function parseFirestoreDoc(doc) {
  if (!doc || !doc.fields) return null;
  const data = {};
  for (const [key, value] of Object.entries(doc.fields)) {
    data[key] = parseFirestoreValue(value);
  }
  return data;
}
