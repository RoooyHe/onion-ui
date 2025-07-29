module.exports = {
    devServer: {
        proxy: {
            '/api': {  // 请求前缀需与实际接口路径一致
                target: 'http://8.220.211.177:9199', // 目标端口应为9199
                changeOrigin: true, // 必须开启以解决跨域
                //pathRewrite: { '^/api': '' } // 移除接口中的/api前缀
            },
            '/auth': {
                target: 'http://8.220.211.177:9199',
                changeOrigin: true,
                //pathRewrite: { '^/api': '' } // 移除接口中的/api前缀
            }
        }
    }
};