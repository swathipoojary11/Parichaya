/** @type {import('next').NextConfig} */
const nextConfig = {
  // pdf-parse / pdfjs-dist ship dynamic worker + wasm loading that Turbopack
  // cannot statically bundle. Keeping them external lets the server route
  // require them from node_modules at runtime.
  serverExternalPackages: ['pdf-parse', 'pdfjs-dist', '@napi-rs/canvas'],
};

export default nextConfig;
