"use client";

const REDES = [
  { alt: "facebook", src: "/icons/facebook_logo.svg" },
  { alt: "threads", src: "/icons/threads_logo.svg" },
  { alt: "instagram", src: "/icons/instagram_logo.svg" },
  { alt: "x", src: "/icons/x_logo.svg" },
  { alt: "tinder", src: "/icons/tinder_logo.svg" },
  { alt: "badoo", src: "/icons/badoo_logo.svg" },
] as const;

export default function RedesSociaisStack() {
  return (
    <div style={{ display: "flex", alignItems: "center" }}>
      {REDES.map((rede, i) => (
        <div
          key={rede.alt}
          style={{
            borderRadius: "var(--radius-full)",
            border: "1.4px dashed var(--line-strong)",
            background: "var(--surface-2)",
            padding: 2,
            marginLeft: i > 0 ? -10 : 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt={rede.alt}
            loading="lazy"
            width={28}
            height={28}
            decoding="async"
            src={rede.src}
            style={{
              width: 28,
              height: 28,
              borderRadius: "var(--radius-full)",
              display: "block",
            }}
          />
        </div>
      ))}
    </div>
  );
}
