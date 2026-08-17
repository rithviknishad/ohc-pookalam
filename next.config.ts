import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The Docker image runs the standalone server.
  output: "standalone",
  // better-sqlite3 is a native module. Do not bundle it.
  serverExternalPackages: ["better-sqlite3"],
  experimental: {
    // Use 1 build worker. More workers open the SQLite file at the same time
    // and cause a database lock.
    cpus: 1,
  },
};

export default nextConfig;
