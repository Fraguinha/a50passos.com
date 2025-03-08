import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as api from "@/lib/api";
import type { CatalogType, HouseUpdate } from "@/types/house";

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

export function useHouses(type: CatalogType | undefined, page: string) {
  return useQuery({
    queryKey: ["houses", type ?? "all", page],
    queryFn: () => api.getHouses(type, page),
  });
}

export function useHouse(id: string) {
  return useQuery({
    queryKey: ["house", id],
    queryFn: () => api.getHouse(id),
  });
}

export function useCreateHouse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.createHouse,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["houses"] });
      queryClient.invalidateQueries({ queryKey: ["photos"] });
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

export function usePhotos(enabled: boolean) {
  return useQuery({
    queryKey: ["photos"],
    queryFn: api.getPhotos,
    enabled,
  });
}

export function useUploadPhotos() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.uploadPhotos,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["photos"] });
    },
  });
}

export function useClearPhotos() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.clearPhotos,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["photos"] });
    },
  });
}
