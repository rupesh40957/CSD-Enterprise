import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CSD Enterprises | Industrial Automation & IT Infrastructure",
    short_name: "CSD Enterprises",
    description:
      "Turnkey PLC/SCADA, explosion-proof CCTV surveillance, hydrometrology AWS, OFC networks, and offshore Satcom solutions across India.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#060b18",
    theme_color: "#060b18",
    categories: ["business", "utilities", "productivity"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Engineering Services",
        short_name: "Services",
        description: "Browse 18+ turnkey automation and telemetry verticals",
        url: "/services",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Featured Projects",
        short_name: "Projects",
        description: "Explore nationwide ONGC, IOCL, and Railways deployments",
        url: "/projects",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Request Technical Quote",
        short_name: "Get Quote",
        description: "Initiate an engineering RFQ or 24*7 helpline ticket",
        url: "/#contact",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
    ],
  };
}
