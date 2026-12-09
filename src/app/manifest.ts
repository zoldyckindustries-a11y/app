import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ZapLens",
    short_name: "ZapLens",
    description: "Central de investigação, jornada e dossiês ZapLens.",
    start_url: "/relatorio",
    display: "standalone",
    background_color: "#0d0d0b",
    theme_color: "#0d0d0b",
    orientation: "portrait",
  };
}
