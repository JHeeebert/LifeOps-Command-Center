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
      { src: "/favicon.ico", sizes: "any", type: "image/x-icon" },
    ],
  };
}
