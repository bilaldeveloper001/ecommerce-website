import { useState } from "react";

export function ProductImage({
  src,
  alt,
  label,
  eager = false,
}: {
  src: string | null;
  alt: string;
  label: string;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="aspect-[4/5] overflow-hidden bg-linen">
      {src && !failed ? (
        <img
          key={src}
          src={src}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : "auto"}
          decoding="async"
          width={1200}
          height={1500}
          onError={() => setFailed(true)}
          className="animate-fade h-full w-full object-cover"
        />
      ) : (
        <div role="img" aria-label={alt} className="flex h-full items-center justify-center p-4 text-center text-sm text-taupe">
          {label}
        </div>
      )}
    </div>
  );
}
