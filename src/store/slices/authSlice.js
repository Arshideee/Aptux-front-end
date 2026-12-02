import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { loginApi, meApi, revokeApi, changePasswordApi } from "../../api/authApi";
import { TOKEN_KEYS, errorMessage } from "../../api/axios";

// GET /Auth/me does not return mustChangePassword, so remember it in the browser
const MUST_KEY = "aptux_mustchange";

const saveTokens = (access, refresh) => {
  localStorage.setItem(TOKEN_KEYS.access, access);
  if (refresh) localStorage.setItem(TOKEN_KEYS.refresh, refresh);
};
const clearTokens = () => {
  localStorage.removeItem(TOKEN_KEYS.access);
  localStorage.removeItem(TOKEN_KEYS.refresh);
  localStorage.removeItem(MUST_KEY);
};

export const login = createAsyncThunk("auth/login", async ({ email, password }, { rejectWithValue }) => {
  try {
    const data = await loginApi(email, password); // { accessToken, refreshToken, mustChangePassword, user }
    saveTokens(data.accessToken, data.refreshToken);
    const user = data.user || (await meApi());
    const mustChangePassword = data.mustChangePassword ?? user?.mustChangePassword ?? false;
    if (mustChangePassword) localStorage.setItem(MUST_KEY, "1");
    else localStorage.removeItem(MUST_KEY);
    return { user, mustChangePassword };
  } catch (e) {
    return rejectWithValue(errorMessage(e, "Login failed. Check your email and password."));
  }
});

// Runs on page load: if a token is saved, fetch the user
export const loadMe = createAsyncThunk("auth/loadMe", async (_, { rejectWithValue }) => {
  try {
    return await meApi();
  } catch (e) {
    return rejectWithValue(errorMessage(e));
  }
});

export const logout = createAsyncThunk("auth/logout", async () => {
  try {
    const refresh = localStorage.getItem(TOKEN_KEYS.refresh);
    if (refresh) await revokeApi(refresh);
  } catch {
    /* log out locally even if the server call fails */
  }
});

export const changePassword = createAsyncThunk("auth/changePassword", async (payload, { rejectWithValue }) => {
  try {
    await changePasswordApi(payload); // { currentPassword, newPassword }
    localStorage.removeItem(MUST_KEY);
    return true;
  } catch (e) {
    return rejectWithValue(errorMessage(e));
  }
});

const hasToken = !!localStorage.getItem(TOKEN_KEYS.access);

const slice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    mustChangePassword: false,
    initialized: !hasToken, // false while we check a saved token
    loading: false,
    error: null,
  },
  reducers: {
    forceLogout(state) {
      clearTokens();
      state.user = null;
      state.mustChangePassword = false;
      state.initialized = true;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (b) => {
    b.addCase(login.pending, (s) => {
      s.loading = true;
      s.error = null;
    })
      .addCase(login.fulfilled, (s, a) => {
        s.loading = false;
        s.user = a.payload.user;
        s.mustChangePassword = a.payload.mustChangePassword;
        s.initialized = true;
      })
      .addCase(login.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload;
      })

      .addCase(loadMe.fulfilled, (s, a) => {
        s.user = a.payload;
        s.initialized = true;
        s.mustChangePassword = localStorage.getItem(MUST_KEY) === "1";
      })
      .addCase(loadMe.rejected, (s) => {
        clearTokens();
        s.user = null;
        s.initialized = true;
      })

      .addCase(logout.fulfilled, (s) => {
        clearTokens();
        s.user = null;
        s.mustChangePassword = false;
      })

      .addCase(changePassword.pending, (s) => {
        s.loading = true;
        s.error = null;
      })
      .addCase(changePassword.fulfilled, (s) => {
        s.loading = false;
        s.mustChangePassword = false;
      })
      .addCase(changePassword.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload;
      });
  },
});

export const { forceLogout, clearError } = slice.actions;
export default slice.reducer;

// Selectors (login returns `user.role`, /Auth/me returns `role` too)
export const selectUser = (s) => s.auth.user;
export const selectIsAuthed = (s) => !!s.auth.user;
export const selectIsAdmin = (s) => {
  const u = s.auth.user;
  if (!u) return false;
  const roles = u.roles || (u.role ? [u.role] : []);
  return roles.includes("Admin");
};
