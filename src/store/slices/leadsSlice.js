import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  getLeadsApi,
  getMyLeadsApi,
  getMyCountsApi,
  getLeadApi,
  getLeadHistoryApi,
  getLeadAssignmentsApi,
  updateLeadStatusApi,
  syncLeadsApi,
  exportLeadsApi,
  leadFilterParams,
} from "../../api/leadsApi";
import { errorMessage } from "../../api/axios";

const emptyFilters = {
  search: "",
  status: "",
  assignedToUserId: "",
  unassigned: false,
  range: "AllTime",
  fromDate: "",
  toDate: "",
};

const listResult = (data) => ({
  items: data?.items ?? [],
  total: data?.total ?? 0,
  totalPages: data?.totalPages ?? 1,
});

// ---------- Lists ----------

// Admin list (uses the filters and page in the store)
export const fetchLeads = createAsyncThunk("leads/fetch", async (_, { getState, rejectWithValue }) => {
  const { filters, page, pageSize } = getState().leads;
  try {
    return listResult(await getLeadsApi({ ...leadFilterParams(filters), page, pageSize }));
  } catch (e) {
    return rejectWithValue(errorMessage(e));
  }
});

// BDE list: view is one of MY_VIEWS (All, Today, NotConnected, FollowUp, ...)
export const fetchMyLeads = createAsyncThunk("leads/fetchMine", async ({ view, search, page }, { getState, rejectWithValue }) => {
  try {
    const params = { view, page, pageSize: getState().leads.pageSize };
    if (search) params.search = search;
    return listResult(await getMyLeadsApi(params));
  } catch (e) {
    return rejectWithValue(errorMessage(e));
  }
});

// Live numbers for the BDE menu and dashboard
export const fetchMyCounts = createAsyncThunk("leads/myCounts", async (_, { rejectWithValue }) => {
  try {
    return await getMyCountsApi();
  } catch (e) {
    return rejectWithValue(errorMessage(e, "Could not load your numbers."));
  }
});

// ---------- One lead ----------

export const fetchLeadById = createAsyncThunk("leads/fetchOne", async (id, { rejectWithValue }) => {
  try {
    return await getLeadApi(id);
  } catch (e) {
    return rejectWithValue(errorMessage(e, "Lead not found."));
  }
});

export const fetchLeadHistory = createAsyncThunk("leads/history", async (id, { rejectWithValue }) => {
  try {
    const data = await getLeadHistoryApi(id);
    return Array.isArray(data) ? data : [];
  } catch (e) {
    return rejectWithValue(errorMessage(e, "Could not load the history."));
  }
});

// Admin only
export const fetchLeadAssignments = createAsyncThunk("leads/assignments", async (id, { rejectWithValue }) => {
  try {
    const data = await getLeadAssignmentsApi(id);
    return Array.isArray(data) ? data : [];
  } catch (e) {
    return rejectWithValue(errorMessage(e, "Could not load the assignment history."));
  }
});

// BDE only. nextFollowUpAt must be an ISO string and is required when status is FollowUp.
export const updateLeadStatus = createAsyncThunk(
  "leads/updateStatus",
  async ({ id, status, remarks, nextFollowUpAt }, { dispatch, rejectWithValue }) => {
    try {
      const res = await updateLeadStatusApi(id, { status, remarks, nextFollowUpAt: nextFollowUpAt || null });
      if (!res.success) return rejectWithValue(res.message || "Could not update the status.");
      dispatch(fetchLeadHistory(id));
      dispatch(fetchMyCounts());
      return res; // { success, message, lead }
    } catch (e) {
      return rejectWithValue(errorMessage(e, "Could not update the status."));
    }
  }
);

// ---------- Admin actions ----------

// The API answers 200 with success:false when a sync is already running or failed.
export const syncLeads = createAsyncThunk("leads/sync", async (_, { dispatch, rejectWithValue }) => {
  try {
    const result = await syncLeadsApi();
    if (!result.success) return rejectWithValue(result.message || "Sync failed.");
    dispatch(fetchLeads());
    return result.message || "Sync complete.";
  } catch (e) {
    return rejectWithValue(errorMessage(e, "Sync failed."));
  }
});

// Downloads a CSV of the leads that match the current filters
export const exportLeads = createAsyncThunk("leads/export", async (_, { getState, rejectWithValue }) => {
  try {
    const blob = await exportLeadsApi(leadFilterParams(getState().leads.filters));
    const d = new Date();
    const p = (n) => String(n).padStart(2, "0");
    const name = `leads-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.csv`;

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    return true;
  } catch (e) {
    return rejectWithValue("Could not export the leads. Please try again.");
  }
});

const slice = createSlice({
  name: "leads",
  initialState: {
    // list (admin and BDE share it, only one is on screen at a time)
    items: [],
    total: 0,
    totalPages: 1,
    page: 1,
    pageSize: 25,
    filters: { ...emptyFilters },
    requestId: null,
    loading: false,
    error: null,

    // admin multi-select (lead ids), kept while paging
    selectedIds: [],

    // BDE menu numbers
    myCounts: null,

    // one lead
    lead: null,
    leadLoading: false,
    leadError: null,
    history: [],
    historyLoading: false,
    assignments: [],

    // BDE status update
    statusSaving: false,
    statusError: null,

    // admin sync and export
    syncing: false,
    syncMessage: null,
    syncOk: true,
    exporting: false,
    exportError: null,
  },
  reducers: {
    setFilters(state, a) {
      state.filters = { ...state.filters, ...a.payload };
      state.page = 1;
    },
    resetFilters(state) {
      state.filters = { ...emptyFilters };
      state.page = 1;
    },
    setPage(state, a) {
      state.page = a.payload;
    },

    toggleSelected(state, a) {
      const id = a.payload;
      state.selectedIds = state.selectedIds.includes(id)
        ? state.selectedIds.filter((x) => x !== id)
        : [...state.selectedIds, id];
    },
    // Select or unselect every lead on the current page
    setPageSelection(state, a) {
      const { ids, selected } = a.payload;
      const rest = state.selectedIds.filter((x) => !ids.includes(x));
      state.selectedIds = selected ? [...rest, ...ids] : rest;
    },
    clearSelection(state) {
      state.selectedIds = [];
    },

    clearLead(state) {
      state.lead = null;
      state.leadError = null;
      state.history = [];
      state.assignments = [];
      state.statusError = null;
    },
    clearStatusError(state) {
      state.statusError = null;
    },
    clearSyncMessage(state) {
      state.syncMessage = null;
    },
    clearExportError(state) {
      state.exportError = null;
    },
  },
  extraReducers: (b) => {
    // Only the latest list request may update the screen (avoids out-of-order responses)
    [fetchLeads, fetchMyLeads].forEach((thunk) => {
      b.addCase(thunk.pending, (s, a) => {
        s.loading = true;
        s.error = null;
        s.requestId = a.meta.requestId;
      })
        .addCase(thunk.fulfilled, (s, a) => {
          if (s.requestId !== a.meta.requestId) return;
          s.loading = false;
          s.items = a.payload.items;
          s.total = a.payload.total;
          s.totalPages = a.payload.totalPages;
        })
        .addCase(thunk.rejected, (s, a) => {
          if (s.requestId !== a.meta.requestId) return;
          s.loading = false;
          s.error = a.payload || "Could not load leads.";
        });
    });

    b.addCase(fetchMyCounts.fulfilled, (s, a) => {
      s.myCounts = a.payload;
    })

      .addCase(fetchLeadById.pending, (s) => {
        s.leadLoading = true;
        s.leadError = null;
        s.lead = null;
      })
      .addCase(fetchLeadById.fulfilled, (s, a) => {
        s.leadLoading = false;
        s.lead = a.payload;
      })
      .addCase(fetchLeadById.rejected, (s, a) => {
        s.leadLoading = false;
        s.leadError = a.payload || "Lead not found.";
      })

      .addCase(fetchLeadHistory.pending, (s) => {
        s.historyLoading = true;
      })
      .addCase(fetchLeadHistory.fulfilled, (s, a) => {
        s.historyLoading = false;
        s.history = a.payload;
      })
      .addCase(fetchLeadHistory.rejected, (s) => {
        s.historyLoading = false;
      })

      .addCase(fetchLeadAssignments.fulfilled, (s, a) => {
        s.assignments = a.payload;
      })

      .addCase(updateLeadStatus.pending, (s) => {
        s.statusSaving = true;
        s.statusError = null;
      })
      .addCase(updateLeadStatus.fulfilled, (s, a) => {
        s.statusSaving = false;
        if (a.payload.lead) s.lead = a.payload.lead;
      })
      .addCase(updateLeadStatus.rejected, (s, a) => {
        s.statusSaving = false;
        s.statusError = a.payload || "Could not update the status.";
      })

      .addCase(syncLeads.pending, (s) => {
        s.syncing = true;
        s.syncMessage = null;
      })
      .addCase(syncLeads.fulfilled, (s, a) => {
        s.syncing = false;
        s.syncOk = true;
        s.syncMessage = a.payload;
      })
      .addCase(syncLeads.rejected, (s, a) => {
        s.syncing = false;
        s.syncOk = false;
        s.syncMessage = a.payload || "Sync failed.";
      })

      .addCase(exportLeads.pending, (s) => {
        s.exporting = true;
        s.exportError = null;
      })
      .addCase(exportLeads.fulfilled, (s) => {
        s.exporting = false;
      })
      .addCase(exportLeads.rejected, (s, a) => {
        s.exporting = false;
        s.exportError = a.payload || "Could not export the leads.";
      });
  },
});

export const {
  setFilters,
  resetFilters,
  setPage,
  toggleSelected,
  setPageSelection,
  clearSelection,
  clearLead,
  clearStatusError,
  clearSyncMessage,
  clearExportError,
} = slice.actions;
export default slice.reducer;
