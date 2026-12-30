import type { NextConfig } from 'next'

const config: NextConfig = {
  // This project has its own lockfile, so don't look for one in the folders above.
  turbopack: { root: __dirname },
  poweredByHeader: false,
}

export default config
