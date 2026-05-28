/** App slug used in URLs (must match `basePath` in next.config.ts). */
export const APP_BASE_PATH = "/dress-coordination";

export function appPath(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${APP_BASE_PATH}${normalized}`;
}
