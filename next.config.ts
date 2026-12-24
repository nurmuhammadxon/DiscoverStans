import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    devIndicators: false,
    images: {
        remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
    },
    outputFileTracingIncludes: {
        "/**": ["./public/locales/**", "./content/blog/**"],
    },
};

export default nextConfig;