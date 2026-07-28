import type { UploadSignature } from "@/lib/actions/cloudinary";

/** Uploads a file straight from the browser to Cloudinary using a signed request. */
export const uploadToCloudinary = async (
  file: File,
  sig: UploadSignature,
): Promise<string> => {
  const fd = new FormData();
  fd.set("file", file);
  fd.set("api_key", sig.apiKey);
  fd.set("timestamp", String(sig.timestamp));
  fd.set("folder", sig.folder);
  fd.set("signature", sig.signature);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`,
    { method: "POST", body: fd },
  );
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.error?.message ?? `Upload failed (${res.status})`);
  }
  const data = (await res.json()) as { secure_url: string };
  return data.secure_url;
};
