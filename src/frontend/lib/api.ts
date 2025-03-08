import { API_ENDPOINTS } from "@/lib/constants";
import type { CatalogType, House, HousePage, HouseUpdate, Meta, NewHouse, PhotoCount } from "@/types/house";
import type { AuthStatus, LoginResponse } from "@/types/user";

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

export async function getHouses(type: CatalogType | undefined, page: string): Promise<HousePage> {
  const params = new URLSearchParams();
  if (type) params.set("type", type);
  params.set("page", page);
  return fetchJSON(`${API_ENDPOINTS.HOUSES}?${params.toString()}`);
}

export async function getHouse(id: string): Promise<House> {
  return fetchJSON(houseEndpoint(id));
}

export async function createHouse(data: NewHouse): Promise<House> {
  return sendJSON(API_ENDPOINTS.HOUSES, "POST", data);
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

export async function getPhotos(): Promise<PhotoCount> {
  return fetchJSON(API_ENDPOINTS.PHOTOS);
}

export async function uploadPhotos(files: FileList): Promise<PhotoCount> {
  const data = new FormData();
  for (const file of Array.from(files)) {
    data.append("photos", file);
  }
  return fetchJSON(API_ENDPOINTS.PHOTOS, { method: "POST", body: data });
}

export async function clearPhotos(): Promise<PhotoCount> {
  return fetchJSON(API_ENDPOINTS.PHOTOS, { method: "DELETE" });
}

export async function checkAuthStatus(): Promise<AuthStatus> {
  return fetchJSON(API_ENDPOINTS.AUTH_STATUS, { method: "POST" });
}

export async function login(email: string, password: string): Promise<LoginResponse> {
  return sendJSON(API_ENDPOINTS.LOGIN, "POST", { email, password });
}

export async function logout(): Promise<void> {
  await fetchJSON(API_ENDPOINTS.LOGOUT, { method: "POST" });
}
