import api from "./axios";

// All admin only. Each returns { success, message, assigned, skipped, perBde }.

// One lead, many leads to one BDE, or reassign: { leadIds: [1,2], bdeUserId }
export const assignLeadsApi = (payload) => api.post("/lead-assignments/assign", payload).then((r) => r.data);

// Equal split among BDEs: { leadIds: [...], bdeUserIds: [...] }
export const distributeLeadsApi = (payload) => api.post("/lead-assignments/distribute", payload).then((r) => r.data);

// Manual quantity per BDE from the unassigned pool: { allocations: [{ bdeUserId, count }] }
export const distributeQuantitiesApi = (payload) =>
  api.post("/lead-assignments/distribute-quantities", payload).then((r) => r.data);
