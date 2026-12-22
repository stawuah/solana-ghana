export default {
  poweredByHeader: false,
  // This app sits inside a larger repository; keep the build scoped to this folder.
  turbopack: { root: import.meta.dirname },
  async headers() { return [{source: '/:path*', headers: [
    {key:'X-Content-Type-Options',value:'nosniff'},
    {key:'X-Frame-Options',value:'DENY'},
    {key:'Referrer-Policy',value:'same-origin'},
  ]}]; },
};
