/** SHA-256 of the temporary shared password "mosaic" (UTF-8). */
export const ACCESS_PASSWORD_HASH =
  "19818c00e27a53819a4ce1341ee0794353501110ebecd1c9884db188843988d0";

const STORAGE_KEY = "mosaic.v1.accessUnlocked";

export async function hashPassword(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function isAccessUnlocked(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function unlockAccess(): void {
  try {
    localStorage.setItem(STORAGE_KEY, "1");
  } catch {
    // ignore
  }
}

export function lockAccess(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
