/* eslint-disable @next/next/no-img-element -- signed, short-lived storage URLs; next/image would cache them past expiry */
import { cn } from "@/components/ui/cn";
import { fileKind, type StoredAsset } from "../api";

const icons = { image: "🖼️", video: "🎬", pdf: "📕", document: "📄" } as const;

export function FileThumb({ asset, className }: { asset: StoredAsset; className?: string }) {
  const kind = fileKind(asset);
  if (kind === "image" && asset.url) {
    return <img src={asset.url} alt={asset.altText ?? ""} loading="lazy" referrerPolicy="no-referrer" className={cn("object-cover", className)} />;
  }
  return (
    <span aria-hidden="true" className={cn("grid place-items-center bg-slate-100 text-3xl", className)}>
      {icons[kind]}
    </span>
  );
}
