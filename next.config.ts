import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    // The result card prints the short URL <domain>/r/<slug>.
    return [
      {
        source: "/r/:archetype",
        destination: "/result/:archetype",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
