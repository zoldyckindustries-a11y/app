import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ZapLens",
    short_name: "ZapLens",
    description: "Central de análise, jornada e relatórios ZapLens.",
    start_url: "/relatorio",
    display: "standalone",
    background_color: "#121212",
    theme_color: "#121212",
    orientation: "portrait",
  };
}
