import request from '@/utils/request'
// 获取新客广告统计数据分页列表
export const getPage = (params: any) => {
    return request({
        url: '/api/v1/ad/new/stat/page',
        method: 'get',
        params
    })
}