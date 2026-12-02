import api from "./axios";

// Query params shared by the lead list and the CSV export (paging is added by the caller)
export const leadFilterParams = (f) => {
  const p = {};
  if (f.search) p.search = f.search;
  if (f.status) p.status = f.status;
  if (f.assignedToUserId) p.assignedToUserId = f.assignedToUserId;
  if (f.unassigned) p.unassigned = true;
  if (f.range && f.range !== "AllTime") {
    p.range = f.range;
    if (f.range === "Custom") {
      if (f.fromDate) p.fromDate = f.fromDate;
      if (f.toDate) p.toDate = f.toDate;
    }
  }
  return p;
};

// Admin and BDE: GET /api/Leads (a BDE automatically gets only their own leads)
export const getLeadsApi = (params) => api.get("/Leads", { params }).then((r) => r.data);
export const getLeadApi = (id) => api.get(`/Leads/${id}`).then((r) => r.data);

// BDE menu: GET /api/Leads/my?view=Today&search=&page=&pageSize=  and  /my/counts
export const getMyLeadsApi = (params) => api.get("/Leads/my", { params }).then((r) => r.data);
export const getMyCountsApi = () => api.get("/Leads/my/counts").then((r) => r.data);

// Status history (owner BDE or admin) and assignment history (admin)
export const getLeadHistoryApi = (id) => api.get(`/Leads/${id}/history`).then((r) => r.data);
export const getLeadAssignmentsApi = (id) => api.get(`/Leads/${id}/assignments`).then((r) => r.data);

// BDE only: { status: "FollowUp", remarks, nextFollowUpAt }
export const updateLeadStatusApi = (id, payload) => api.put(`/Leads/${id}/status`, payload).then((r) => r.data);

// Admin only
export const syncLeadsApi = () => api.post("/Leads/sync").then((r) => r.data);
export const exportLeadsApi = (params) => api.get("/Leads/export", { params, responseType: "blob" }).then((r) => r.data);
