import type { SourceImage } from "./types";

export async function decodeImage(file: Blob, fallbackUrl: string): Promise<SourceImage> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
      if (bitmap.width > 0 && bitmap.height > 0) {
        return {
          source: bitmap,
          width: bitmap.width,
          height: bitmap.height,
          close: () => bitmap.close(),
        };
      }
      bitmap.close();
    } catch {
      // Some browsers reject the options object or cannot decode the format this way;
      // the <img> decoder below handles those cases.
    }
  }

  return decodeWithImageElement(fallbackUrl);
}

function decodeWithImageElement(url: string): Promise<SourceImage> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => {
      if (!image.naturalWidth || !image.naturalHeight) {
        reject(new Error("decode-failed"));
        return;
      }
      resolve({
        source: image,
        width: image.naturalWidth,
        height: image.naturalHeight,
        close: () => {},
      });
    };
    image.onerror = () => reject(new Error("decode-failed"));
    image.src = url;
  });
}
