import type { NextConfig } from "next";

const containerBuild=process.env.PORTFOLIO_CONTAINER_BUILD==="1";
const config: NextConfig = {
  images: { unoptimized: true },
  ...(containerBuild?{output:"standalone",outputFileTracingRoot:process.cwd(),distDir:".next-container",poweredByHeader:false,experimental:{cpus:2},outputFileTracingExcludes:{"/*":["./.local/**/*","./.env*","./docs/**/*","./.git/**/*","../portfolio-backend-*/**/*"]}}:{}),
  async headers() {
    return [
      ...[
        "/",
        "/experience/:path*",
        "/skills",
        "/contact",
        "/build-log/:path*",
        "/privacy",
        "/learning",
        "/work/:path*",
        "/lab/:path*",
        "/demos/:path*",
        "/access/:path*",
        "/admin/:path*",
        "/protected/:path*",
        "/invite/:path*",
      ].map((source) => ({
        source,
        headers: [{ key: "Cache-Control", value: "private, no-store" }],
      })),
      {
        source: "/invite/:path*",
        headers: [{ key: "Referrer-Policy", value: "no-referrer" }],
      },
    ];
  },
};

export default config;
