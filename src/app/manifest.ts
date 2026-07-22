import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "LifeOps Command Center",
    short_name: "LifeOps",
    description: "Synthetic personal operations and execution visibility demo.",
    start_url: "/",
    display: "standalone",
    background_color: "#0b1014",
    theme_color: "#0b1014",
    orientation: "portrait-primary",
    icons: [
      { src: "/app-icon?size=192", sizes: "192x192", type: "image/png" },
      { src: "/app-icon?size=512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
