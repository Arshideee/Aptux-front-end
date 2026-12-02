import api from "./axios";

export const loginApi = (email, password) => api.post("/Auth/login", { email, password }).then((r) => r.data);
export const meApi = () => api.get("/Auth/me").then((r) => r.data);
export const revokeApi = (refreshToken) => api.post("/Auth/revoke-token", { refreshToken });
export const changePasswordApi = (payload) => api.post("/Auth/change-password", payload);
