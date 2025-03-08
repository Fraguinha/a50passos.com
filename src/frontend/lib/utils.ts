import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { API_ENDPOINTS, SITE } from "@/lib/constants";
import type { House, ImageSize } from "@/types/house";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function houseUrl(id: string): string {
  return `/house/${encodeURIComponent(id)}`;
}

export function imagePageUrl(id: string, index: number | string): string {
  return `/image/${encodeURIComponent(id)}/${index}`;
}

export function houseImageUrl(house: Pick<House, "id" | "updated_at">, index: number, size?: ImageSize): string {
  const query = `v=${Date.parse(house.updated_at)}${size ? `&size=${size}` : ""}`;
  return `${API_ENDPOINTS.IMAGES}/house/${encodeURIComponent(house.id)}/${index}?${query}`;
}

export function whatsappUrl(text: string): string {
  return `${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function houseWhatsappMessage(house: Pick<House, "id" | "title">): string {
  return `Olá! Tenho interesse no imóvel ${house.title} (${window.location.origin}${houseUrl(house.id)})`;
}

export function mapUrl(address: string): string {
  return `https://www.google.com/maps/embed/v1/place?key=${SITE.mapsKey}&q=${encodeURIComponent(address)}&zoom=16`;
}

export function paginationPages(current: number, pages: number, size: number): number[] {
  const offset = Math.floor(size / 2);
  const result: number[] = [];
  let counter = 0;
  for (
    let i = current - offset - (current + offset - pages >= 0 ? current + offset - pages : -1);
    i <= pages && counter < size;
    i++
  ) {
    if (i > 0) {
      result.push(i);
      counter += 1;
    }
  }
  return result;
}
