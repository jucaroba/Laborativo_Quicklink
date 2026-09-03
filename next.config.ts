import type { NextConfig } from "next";

// Build estático (Hostinger) cuando STATIC_EXPORT=1: genera HTML plano en /out
// e imágenes sin optimizar. En dev/Vercel se mantiene el modo servidor con el
// API route de contacto.
const isStatic = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  ...(isStatic ? { output: "export", images: { unoptimized: true } } : {}),
};

export default nextConfig;
