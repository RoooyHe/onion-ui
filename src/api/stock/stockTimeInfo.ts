export const stockTimeInfoPage = (
    pageNum: number,
    pageSize: number,
    sku?: string,
    vendorItemId?: number,
    phase?: string,
    status?: boolean,
) =>
    request.get("/api/v1/stock/time-info/page", {
        params: {
            pageNum,
            pageSize,
            sku,
            vendorItemId,
            phase,
            status,
        },
    });

export const stockTimeInfoUpdateStatus = (data: {
    id: string;
    status?: boolean;
}) => request.put("/api/v1/stock/time-info/update-status", data);

export const stockTimeInfoExport = (
    sku?: string,
    vendorItemId?: number,
    phase?: string,
    status?: boolean,
) =>
    request.get("/api/v1/stock/time-info/export", {
        params: {
            sku,
            vendorItemId,
            phase,
            status,
        },
        responseType: "blob",
    });

export const stockTimeInfoByStockInfoId = (
    stockInfoId: string,
    pageNum: number,
    pageSize: number,
) =>
    request.get(`/api/v1/stock/time-info/by-stock-info/${stockInfoId}`, {
        params: {
            pageNum,
            pageSize,
        },
    });