export type HouseType = 0 | 1 | 2;

export type CatalogType = "room" | "apartment";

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
}

export interface HousePage {
  houses: House[];
  page: number;
  pages: number;
}

export interface NewHouse extends Partial<HouseFeatures> {
  id?: string;
  type: 1 | 2;
  title: string;
  address: string;
  description?: string;
  tip?: string;
  wc: number;
}

export type HouseUpdate = Partial<Pick<House, "title" | "address" | "description" | "tip" | "wc"> & HouseFeatures>;

export interface Meta {
  managed: number;
}

export interface PhotoCount {
  count: number;
}
