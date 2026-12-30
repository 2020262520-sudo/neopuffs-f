/** @type {import('next').NextConfig} */
const nextConfig = {
    experimental: {
        serverComponentsExternalPackages: [],
    },
    async headers() {
        return [
            {
                source: "/.well-known/:path*",
                headers: [
                    {
                        key: "Access-Control-Allow-Origin",
                        value: "*",
                    },
                    {
                        key: "Access-Control-Allow-Methods",
                        value: "GET, POST, PUT, DELETE, OPTIONS",
                    },
                    {
                        key: "Access-Control-Allow-Headers",
                        value: "Content-Type, Authorization",
                    },
                ],
            },
        ];
    },
    async rewrites() {
        const apiBaseUrl = (
            process.env.API_BASE_URL || "http://127.0.0.1:3001"
        ).replace(/\/+$/, "");

        return [
            {
                source: "/api/:path*",
                destination: `${apiBaseUrl}/:path*`,
            },
        ];
    },
    // async rewrites() {
    //     return [
    //         {
    //             source: "/api/:path*",
    //             destination: "http://127.0.0.1:3001/:path*",
    //         },
    //     ];
    // },
    // Webpack configuration for better debugging
    webpack: (config, { dev, isServer }) => {
        if (dev && !isServer) {
            config.devtool = "eval-source-map";
        }
        return config;
    },
};

export default nextConfig;
