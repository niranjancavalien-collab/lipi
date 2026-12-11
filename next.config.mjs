/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return { beforeFiles: [{ source: '/', destination: '/lipi.html' }, { source: '/studio', destination: '/studio.html' }] };
  },
};
export default nextConfig;
