export type StorageMode = 'local' | 'cloud';
const project = new URL(
  import.meta.env.VITE_SUPABASE_URL || 'https://unconfigured.invalid',
).hostname;
export const readMode = (userId: string): StorageMode | null => {
  try {
    const mode = localStorage.getItem(`mynance:${project}:${userId}:mode`);
    return mode === 'local' || mode === 'cloud' ? mode : null;
  } catch {
    return null;
  }
};
export function writeMode(userId: string, mode: StorageMode) {
  localStorage.setItem(`mynance:${project}:${userId}:mode`, mode);
}
export function rememberedLocalUser() {
  try {
    const id = localStorage.getItem(`mynance:${project}:local-user`);
    return id && readMode(id) === 'local' ? id : null;
  } catch {
    return null;
  }
}
export function rememberLocalUser(userId: string) {
  localStorage.setItem(`mynance:${project}:local-user`, userId);
}
export function forgetLocalUser() {
  localStorage.removeItem(`mynance:${project}:local-user`);
}

export function rememberDisplayEmail(userId: string, email: string) {
  try {
    localStorage.setItem(`mynance:${project}:${userId}:display-email`, email);
  } catch {}
}
export function readDisplayEmail(userId: string) {
  try {
    return (
      localStorage.getItem(`mynance:${project}:${userId}:display-email`) || ''
    );
  } catch {
    return '';
  }
}
