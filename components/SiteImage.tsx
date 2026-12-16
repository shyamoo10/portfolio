"use client";

import Image from "next/image";
import { useState } from "react";
import { SUPABASE_URL } from "@/lib/supabase/config";

const BLUR_DATA_URL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

function supabaseHost(): string {
  try {
    return new URL(SUPABASE_URL).hostname;
  } catch {
    return "";
  }
}

function canOptimize(src: string): boolean {
  if (src.startsWith("/")) return true;
  try {
    const url = new URL(src);
    const host = supabaseHost();
    return Boolean(host) && url.protocol === "https:" && url.hostname === host;
  } catch {
    return false;
  }
}

/**
 * Image with a reserved box, a neutral skeleton or initials while it loads,
 * and a blur placeholder. Photos keep their natural shape (object-fit: contain).
 */
export default function SiteImage({
  src,
  alt,
  className = "",
  width = 600,
  height = 600,
  sizes,
  initials = "",
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  sizes?: string;
  initials?: string;
  priority?: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const usable = Boolean(src) && !failed;
  const optimized = usable && canOptimize(src);
  const fallbackText = initials || alt.trim().slice(0, 2).toUpperCase() || "?";

  return (
    <span
      className={`site-img ${className}`.trim()}
      data-loaded={loaded ? "true" : "false"}
    >
      {!loaded ? (
        <span className="site-img-fallback" aria-hidden="true">
          {failed || !src ? fallbackText : null}
        </span>
      ) : null}
      {usable ? (
        optimized ? (
          <Image
            src={src}
            alt={alt}
            width={width}
            height={height}
            sizes={sizes}
            className="site-img-el"
            placeholder="blur"
            blurDataURL={BLUR_DATA_URL}
            priority={priority}
            onLoad={() => setLoaded(true)}
            onError={() => {
              setFailed(true);
              setLoaded(true);
            }}
          />
        ) : (
          // External image from a host that is not in next.config.ts.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={alt}
            width={width}
            height={height}
            className="site-img-el"
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            onLoad={() => setLoaded(true)}
            onError={() => {
              setFailed(true);
              setLoaded(true);
            }}
          />
        )
      ) : null}
    </span>
  );
}
