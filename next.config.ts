import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Dev-only indicator defaults to bottom-left, which now overlaps the
  // mobile bottom tab bar's first tab. Every corner touches something in
  // the new edge-to-edge mobile layout (logo top-left, header controls
  // top-right, Edit tab bottom-left) — bottom-right lands on the least
  // load-bearing spot (the AI tab).
  devIndicators: {
    position: "bottom-right",
  },
  async headers() {
    return [
      {
        // Always re-validate the service worker itself so updates roll out
        // promptly instead of a stale worker getting pinned by the browser.
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
};

export default nextConfig;

import('@opennextjs/cloudflare').then(m => m.initOpenNextCloudflareForDev());
