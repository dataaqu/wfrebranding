export type Photo = { id: string; width: number; height: number };
/** Sends a photo to the server; throws an Error with a message for the person. */
export async function uploadPhoto(file: File): Promise<Photo> {
  const res = await fetch("/api/admin/media", { method: "POST", body: file }).catch(() => null);
  const data = await res?.json().catch(() => null);
  if (!res?.ok || !data?.id) throw new Error(data?.error ?? "ფოტო ვერ აიტვირთა. შეამოწმეთ ინტერნეტი და სცადეთ თავიდან.");
  return data;
}
export const PHOTO_TYPES = "image/jpeg,image/png,image/webp";
