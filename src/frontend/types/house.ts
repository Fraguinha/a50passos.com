export type HouseType = 0 | 1 | 2;

export type CatalogType = "room" | "apartment";

export type ImageSize = "card" | "thumb";

export interface HouseFeatures {
  suite: boolean;
  elevator: boolean;
  dinningroom: boolean;
  balcony: boolean;
  gardin: boolean;
}

export interface House extends HouseFeatures {
  id: string;
  type: HouseType;
  title: string;
  address: string;
  description: string;
  tip: string;
  wc: number;
  available: boolean;
  photos: number;
  published_at: string;
  updated_at: string;
}

export interface HousePage {
  houses: House[];
  page: number;
  pages: number;
  total: number;
  available: number;
}

export interface NewHouse extends HouseFeatures {
  id?: string;
  type: 1 | 2;
  title: string;
  address: string;
  description?: string;
  tip?: string;
  wc: number;
}

export type HouseUpdate = Partial<Pick<House, "title" | "address" | "description" | "tip" | "wc"> & HouseFeatures>;

export type PhotoOrderItem = { existing: number } | { new: number };

export interface Meta {
  managed: number;
}
