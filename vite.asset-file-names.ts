import type { PreRenderedAsset } from "rollup";

export function assetFileNames(asset: PreRenderedAsset): string {
  const extension = asset.names[0]?.split(".").pop()?.toLowerCase();
  if (extension === "svg") return "icons/[name]-[hash][extname]";
  if (extension && /^(avif|gif|ico|jpe?g|png|webp)$/.test(extension)) {
    return "img/[name]-[hash][extname]";
  }
  if (extension && /^(otf|ttf|woff2?)$/.test(extension)) {
    return "font/[name]-[hash][extname]";
  }
  return "assets/[name]-[hash][extname]";
}
