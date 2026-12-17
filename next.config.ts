import type {NextConfig} from "next";

const nextConfig:NextConfig={
 poweredByHeader:false,
 reactStrictMode:true,
 experimental:{cpus:2},
 images:{formats:["image/avif","image/webp"]},
 // BEFORE the public filesystem: all scheduled message media is date-gated.
 async redirects(){
  return [{source:"/series/:path*",destination:"/mensajes",permanent:true},{source:"/temporadas/:path*",destination:"/mensajes",permanent:true}];
 },
 async rewrites(){
  return {beforeFiles:[
   {source:"/mensajes/:filename(pd-\\d{3}-[a-z0-9-]+).png",destination:"/api/mensajes/portada/:filename"},
   {source:"/mensajes/historias/:code(pd-\\d{3}).png",destination:"/api/mensajes/historia/:code"},
   {source:"/articulos/art-:id(\\d{3}).png",destination:"/api/articulos/portada/art-:id"},
   // Social crawlers can request the JPEG without exposing the private storage or other API routes.
   {source:"/articulos/art-:id(\\d{3})-social-v1.jpg",destination:"/api/articulos/portada/art-:id-social-v1.jpg"}
  ]};
 },
 async headers(){
  return [{
   source:"/:path*",
   headers:[
    {key:"X-Content-Type-Options",value:"nosniff"},
    {key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},
    {key:"X-Frame-Options",value:"DENY"},
    {key:"Permissions-Policy",value:"camera=(), microphone=(), geolocation=(), payment=()"},
    {key:"X-Permitted-Cross-Domain-Policies",value:"none"}
   ]
  }];
 }
};
export default nextConfig;
