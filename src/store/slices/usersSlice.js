import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  getUsersApi,
  createUserApi,
  updateUserApi,
  resetPasswordApi,
  deactivateUserApi,
  activateUserApi,
} from "../../api/usersApi";
import { errorMessage } from "../../api/axios";

export const fetchUsers = createAsyncThunk("users/fetch", async (_, { rejectWithValue }) => {
  try {
    const data = await getUsersApi();
    return Array.isArray(data) ? data : [];
  } catch (e) {
    return rejectWithValue(errorMessage(e));
  }
});

// Returns { success, message, user, temporaryPassword } (the password is shown only once)
export const createUser = createAsyncThunk("users/create", async (payload, { dispatch, rejectWithValue }) => {
  try {
    const res = await createUserApi(payload); // { email, firstName, lastName, role }
    dispatch(fetchUsers());
    return res;
  } catch (e) {
    return rejectWithValue(errorMessage(e));
  }
});

export const updateUser = createAsyncThunk("users/update", async ({ id, ...payload }, { dispatch, rejectWithValue }) => {
  try {
    await updateUserApi(id, payload); // { firstName, lastName, role }
    dispatch(fetchUsers());
    return true;
  } catch (e) {
    return rejectWithValue(errorMessage(e));
  }
});

export const resetUserPassword = createAsyncThunk("users/resetPassword", async (id, { rejectWithValue }) => {
  try {
    return await resetPasswordApi(id);
  } catch (e) {
    return rejectWithValue(errorMessage(e));
  }
});

export const setUserActive = createAsyncThunk("users/setActive", async ({ id, active }, { dispatch, rejectWithValue }) => {
  try {
    if (active) await activateUserApi(id);
    else await deactivateUserApi(id);
    dispatch(fetchUsers());
    return true;
  } catch (e) {
    return rejectWithValue(errorMessage(e));
  }
});

const slice = createSlice({
  name: "users",
  initialState: {
    items: [],
    loading: false,
    saving: false,
    error: null,
    tempPassword: null, // shown once in a modal, then cleared
    tempPasswordFor: null,
  },
  reducers: {
    clearUsersError(s) {
      s.error = null;
    },
    clearTempPassword(s) {
      s.tempPassword = null;
      s.tempPasswordFor = null;
    },
  },
  extraReducers: (b) => {
    const showTemp = (s, a) => {
      s.saving = false;
      s.tempPassword = a.payload?.temporaryPassword ?? null;
      s.tempPasswordFor = a.payload?.user?.email ?? null;
    };
    const saving = (s) => {
      s.saving = true;
      s.error = null;
    };
    const failed = (s, a) => {
      s.saving = false;
      s.error = a.payload || "Something went wrong.";
    };

    b.addCase(fetchUsers.pending, (s) => {
      s.loading = true;
      s.error = null;
    })
      .addCase(fetchUsers.fulfilled, (s, a) => {
        s.loading = false;
        s.items = a.payload;
      })
      .addCase(fetchUsers.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload || "Could not load users.";
      })

      .addCase(createUser.pending, saving)
      .addCase(createUser.fulfilled, showTemp)
      .addCase(createUser.rejected, failed)

      .addCase(resetUserPassword.pending, saving)
      .addCase(resetUserPassword.fulfilled, showTemp)
      .addCase(resetUserPassword.rejected, failed)

      .addCase(updateUser.pending, saving)
      .addCase(updateUser.fulfilled, (s) => {
        s.saving = false;
      })
      .addCase(updateUser.rejected, failed)

      .addCase(setUserActive.rejected, (s, a) => {
        s.error = a.payload || "Could not change the user.";
      });
  },
});

export const { clearUsersError, clearTempPassword } = slice.actions;
export default slice.reducer;
