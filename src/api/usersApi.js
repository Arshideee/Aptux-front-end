import api from "./axios";

export const getUsersApi = () => api.get("/Users").then((r) => r.data);
export const createUserApi = (payload) => api.post("/Users", payload).then((r) => r.data);
export const updateUserApi = (id, payload) => api.patch(`/Users/${id}`, payload).then((r) => r.data);
export const resetPasswordApi = (id) => api.post(`/Users/${id}/reset-password`).then((r) => r.data);
export const deactivateUserApi = (id) => api.post(`/Users/${id}/deactivate`).then((r) => r.data);
export const activateUserApi = (id) => api.post(`/Users/${id}/activate`).then((r) => r.data);
