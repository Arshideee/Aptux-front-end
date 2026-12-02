import api from "./axios";

// Admin only: GET /api/Performance/bdes?range=ThisMonth  (or range=Custom&fromDate=&toDate=)
export const getPerformanceApi = (params) => api.get("/Performance/bdes", { params }).then((r) => r.data);
