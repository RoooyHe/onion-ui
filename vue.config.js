module.exports = {
    devServer: {
        proxy: {
            '/api': {
                target: 'http://192.168.0.103:9199',
                changeOrigin: true,
                pathRewrite: { '^/api': '' }
            }
        }
    }
};