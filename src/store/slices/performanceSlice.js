import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getPerformanceApi } from "../../api/performanceApi";
import { errorMessage } from "../../api/axios";

// Admin dashboard: one row per BDE, plus totals and the unassigned pool
export const fetchPerformance = createAsyncThunk("performance/fetch", async (_, { getState, rejectWithValue }) => {
  const { range, fromDate, toDate } = getState().performance;
  try {
    const params = { range };
    if (range === "Custom") {
      if (fromDate) params.fromDate = fromDate;
      if (toDate) params.toDate = toDate;
    }
    return await getPerformanceApi(params); // { bdes: [...], totals: {...}, unassignedLeads }
  } catch (e) {
    return rejectWithValue(errorMessage(e, "Could not load the performance report."));
  }
});

const slice = createSlice({
  name: "performance",
  initialState: {
    range: "ThisMonth",
    fromDate: "",
    toDate: "",
    report: null,
    requestId: null,
    loading: false,
    error: null,
  },
  reducers: {
    setPerfRange(state, a) {
      Object.assign(state, a.payload); // { range, fromDate, toDate }
    },
  },
  extraReducers: (b) => {
    b.addCase(fetchPerformance.pending, (s, a) => {
      s.loading = true;
      s.error = null;
      s.requestId = a.meta.requestId;
    })
      .addCase(fetchPerformance.fulfilled, (s, a) => {
        if (s.requestId !== a.meta.requestId) return;
        s.loading = false;
        s.report = a.payload;
      })
      .addCase(fetchPerformance.rejected, (s, a) => {
        if (s.requestId !== a.meta.requestId) return;
        s.loading = false;
        s.error = a.payload || "Could not load the performance report.";
      });
  },
});

export const { setPerfRange } = slice.actions;
export default slice.reducer;
