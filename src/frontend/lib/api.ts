import { API_ENDPOINTS } from "@/lib/constants";
import type { CatalogType, House, HousePage, HouseUpdate, Meta, NewHouse, PhotoOrderItem } from "@/types/house";
import type { AuthStatus } from "@/types/user";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request(url: string, options?: RequestInit): Promise<Response> {
  const res = await fetch(url, {
    credentials: "include",
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError((body as { error?: string }).error || `Request failed: ${res.status}`, res.status);
  }
  return res;
}

async function fetchJSON<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await request(url, options);
  return res.json();
}

function sendJSON<T>(url: string, method: string, body: unknown): Promise<T> {
  return fetchJSON(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function houseEndpoint(id: string): string {
  return `${API_ENDPOINTS.HOUSES}/${encodeURIComponent(id)}`;
}

export async function getMeta(): Promise<Meta> {
  return fetchJSON(API_ENDPOINTS.META);
}

export async function updateMeta(managed: number): Promise<Meta> {
  return sendJSON(API_ENDPOINTS.META, "PUT", { managed });
}

export type UploadProgress = (percent: number) => void;

function sendForm<T>(url: string, method: string, data: FormData, onProgress?: UploadProgress): Promise<T> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);
    xhr.withCredentials = true;
    xhr.responseType = "json";
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(xhr.response as T);
        return;
      }
      const body = xhr.response as { error?: string } | null;
      reject(new ApiError(body?.error || `Request failed: ${xhr.status}`, xhr.status));
    };
    xhr.onerror = () => reject(new ApiError("Erro de ligação ao servidor", 0));
    xhr.send(data);
  });
}

export async function getHouses(type: CatalogType | undefined, page: string, rented: boolean): Promise<HousePage> {
  const params = new URLSearchParams();
  if (type) params.set("type", type);
  params.set("page", page);
  if (!rented) params.set("rented", "0");
  return fetchJSON(`${API_ENDPOINTS.HOUSES}?${params.toString()}`);
}

export async function getHouse(id: string): Promise<House> {
  return fetchJSON(houseEndpoint(id));
}

export async function createHouse(house: NewHouse, photos: File[], onProgress?: UploadProgress): Promise<House> {
  const data = new FormData();
  for (const [key, value] of Object.entries(house)) {
    if (value !== undefined) data.append(key, String(value));
  }
  for (const photo of photos) {
    data.append("photos", photo);
  }
  return sendForm(API_ENDPOINTS.HOUSES, "POST", data, onProgress);
}

export async function updateHouse(id: string, data: HouseUpdate): Promise<House> {
  return sendJSON(houseEndpoint(id), "PATCH", data);
}

export async function toggleHouse(id: string): Promise<House> {
  return fetchJSON(`${houseEndpoint(id)}/toggle`, { method: "POST" });
}

export async function deleteHouse(id: string): Promise<void> {
  await request(houseEndpoint(id), { method: "DELETE" });
}

export async function updateHousePhotos(id: string, order: PhotoOrderItem[], photos: File[], onProgress?: UploadProgress): Promise<House> {
  const data = new FormData();
  data.append("order", JSON.stringify(order));
  for (const photo of photos) {
    data.append("photos", photo);
  }
  return sendForm(`${houseEndpoint(id)}/photos`, "PUT", data, onProgress);
}

export async function checkAuthStatus(): Promise<AuthStatus> {
  return fetchJSON(API_ENDPOINTS.AUTH_STATUS, { method: "POST" });
}

export async function logout(returnTo?: string): Promise<{ logoutUrl?: string }> {
  return fetchJSON(API_ENDPOINTS.LOGOUT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ returnTo: returnTo ?? `${window.location.pathname}${window.location.search}` }),
  });
}
