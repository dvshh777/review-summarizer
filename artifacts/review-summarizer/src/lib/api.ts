const BASE_PATH = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

export function getApiUrl(path: string): string {
  return `${BASE_PATH}${path}`;
}
