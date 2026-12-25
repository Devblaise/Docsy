import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Loads its optional parts (PDF, OCR) from its own folder at run time.
  serverExternalPackages: ["officeparser"],
}

export default nextConfig
