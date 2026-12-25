let connection;
export async function openDB() {
  connection = await new Promise((resolve, reject) => {
    const request = indexedDB.open("shadow-studio", 1);
    request.onupgradeneeded = () => {
      for (const name of ["courses", "files"])
        request.result.createObjectStore(name);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(Error("blocked"));
  });
  connection.onversionchange = () => connection.close();
}
export async function get(store, key = undefined) {
  const db = connection;
  return new Promise((resolve, reject) => {
    const s = db.transaction(store).objectStore(store);
    const r = key === undefined ? s.getAll() : s.get(key);
    r.onsuccess = () => {
      const v = r.result;
      resolve(
        v?.bytes instanceof ArrayBuffer
          ? new File([v.bytes], v.name, { type: v.type })
          : v,
      );
    };
    r.onerror = () => reject(r.error);
  });
}
export async function putCourse(course, files = []) {
  if (!connection) throw Error("storage");
  // Some WebKit ports cannot persist File objects in IndexedDB.
  const entries = [];
  for (const f of files) {
    if (!window.AudioContext && f.size <= 8e6)
      entries.push({
        bytes: await f.arrayBuffer(),
        name: f.name,
        type: f.type,
      });
    else entries.push(f);
  }
  const tx = connection.transaction(["courses", "files"], "readwrite");
  const done = new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve(true);
    tx.onabort = () => reject(Error("storage"));
  });
  tx.objectStore("courses").put(course, course.id);
  for (const f of entries) tx.objectStore("files").put(f, [course.id, f.name]);
  return done;
}
