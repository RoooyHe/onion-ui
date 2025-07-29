module.exports = {
    devServer: {
        proxy: {
            '/api': {  // 请求前缀需与实际接口路径一致
                target: 'http://192.168.0.111:9199', // 目标端口应为9199
                //target: 'http://localhost:9199', // 目标端口应为9199
                changeOrigin: true, // 必须开启以解决跨域
                //pathRewrite: { '^/api': '' } // 移除接口中的/api前缀
            },
            '/auth': {
                target: 'http://192.168.0.111:9199',
                //target: 'http://localhost:9199',
                changeOrigin: true,
                //pathRewrite: { '^/api': '' } // 移除接口中的/api前缀
            }
        }
    }
};