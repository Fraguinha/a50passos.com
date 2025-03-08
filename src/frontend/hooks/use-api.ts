import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as api from "@/lib/api";
import type { CatalogType, HouseUpdate, NewHouse, PhotoOrderItem } from "@/types/house";

export function useMeta() {
  return useQuery({
    queryKey: ["meta"],
    queryFn: api.getMeta,
  });
}

export function useUpdateMeta() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.updateMeta,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["meta"] });
    },
  });
}

export function useHouses(type: CatalogType | undefined, page: string, rented: boolean) {
  return useQuery({
    queryKey: ["houses", type ?? "all", page, rented],
    queryFn: () => api.getHouses(type, page, rented),
  });
}

export function useHouse(id: string, enabled = true) {
  return useQuery({
    queryKey: ["house", id],
    queryFn: () => api.getHouse(id),
    enabled,
  });
}

interface CreateHouseVariables {
  house: NewHouse;
  photos: File[];
  onProgress?: api.UploadProgress;
}

export const CREATE_HOUSE_MUTATION = ["house", "create"];

export function useCreateHouse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: CREATE_HOUSE_MUTATION,
    mutationFn: ({ house, photos, onProgress }: CreateHouseVariables) => api.createHouse(house, photos, onProgress),
    onSuccess: (house) => {
      queryClient.setQueryData(["house", house.id], house);
      queryClient.invalidateQueries({ queryKey: ["houses"] });
    },
  });
}

export function useUpdateHouse(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: HouseUpdate) => api.updateHouse(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["houses"] });
      queryClient.invalidateQueries({ queryKey: ["house", id] });
    },
  });
}

export function useToggleHouse(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api.toggleHouse(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["houses"] });
      queryClient.invalidateQueries({ queryKey: ["house", id] });
    },
  });
}

export function useDeleteHouse(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api.deleteHouse(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["houses"] });
      queryClient.removeQueries({ queryKey: ["house", id] });
    },
  });
}

interface UpdateHousePhotosVariables {
  order: PhotoOrderItem[];
  photos: File[];
  onProgress?: api.UploadProgress;
}

export function housePhotosMutation(id: string) {
  return ["house", id, "photos"];
}

export function useUpdateHousePhotos(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: housePhotosMutation(id),
    mutationFn: ({ order, photos, onProgress }: UpdateHousePhotosVariables) => api.updateHousePhotos(id, order, photos, onProgress),
    onSuccess: (house) => {
      queryClient.setQueryData(["house", id], house);
      queryClient.invalidateQueries({ queryKey: ["houses"] });
    },
  });
}
