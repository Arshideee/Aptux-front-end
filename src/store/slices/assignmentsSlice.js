import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { assignLeadsApi, distributeLeadsApi, distributeQuantitiesApi } from "../../api/assignmentsApi";
import { errorMessage } from "../../api/axios";

// Each thunk resolves with { success, message, assigned, skipped, perBde }.
// Callers use `.unwrap()`; a failure throws the error message as a string.
const make = (name, call) =>
  createAsyncThunk(`assignments/${name}`, async (payload, { rejectWithValue }) => {
    try {
      const res = await call(payload);
      if (!res.success) return rejectWithValue(res.message || "Could not assign the leads.");
      return res;
    } catch (e) {
      return rejectWithValue(errorMessage(e, "Could not assign the leads."));
    }
  });

// { leadIds, bdeUserId }: one lead, many leads to one BDE, or reassign
export const assignLeads = make("assign", assignLeadsApi);
// { leadIds, bdeUserIds }: equal split
export const distributeLeads = make("distribute", distributeLeadsApi);
// { allocations: [{ bdeUserId, count }] }: from the unassigned pool, oldest first
export const distributeQuantities = make("quantities", distributeQuantitiesApi);

const slice = createSlice({
  name: "assignments",
  initialState: { saving: false },
  reducers: {},
  extraReducers: (b) => {
    [assignLeads, distributeLeads, distributeQuantities].forEach((thunk) => {
      b.addCase(thunk.pending, (s) => {
        s.saving = true;
      })
        .addCase(thunk.fulfilled, (s) => {
          s.saving = false;
        })
        .addCase(thunk.rejected, (s) => {
          s.saving = false;
        });
    });
  },
});

export default slice.reducer;
