import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { API_ENDPOINTS, SITE } from "@/lib/constants";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function houseUrl(id: string): string {
  return `/house/${encodeURIComponent(id)}`;
}

export function imagePageUrl(id: string, index: number | string): string {
  return `/image/${encodeURIComponent(id)}/${index}`;
}

export function houseImageUrl(id: string, index: number | string): string {
  return `${API_ENDPOINTS.IMAGES}/house/${encodeURIComponent(id)}/${index}`;
}

export function temporaryImageUrl(index: number, version: number): string {
  return `${API_ENDPOINTS.IMAGES}/temporary/${index}?v=${version}`;
}

export function mapUrl(address: string): string {
  return `https://www.google.com/maps/embed/v1/place?key=${SITE.mapsKey}&q=${encodeURIComponent(address)}&zoom=16`;
}

export function truncateTip(tip: string): string {
  return tip.length <= 30 ? tip : tip.substring(0, 30) + "...";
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
