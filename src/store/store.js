import { configureStore } from "@reduxjs/toolkit";
import authReducer, { forceLogout } from "./slices/authSlice";
import leadsReducer from "./slices/leadsSlice";
import usersReducer from "./slices/usersSlice";
import assignmentsReducer from "./slices/assignmentsSlice";
import performanceReducer from "./slices/performanceSlice";
import { setAuthFailedHandler } from "../api/axios";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    leads: leadsReducer,
    users: usersReducer,
    assignments: assignmentsReducer,
    performance: performanceReducer,
    // add website slices here later, e.g. courses: coursesReducer
  },
});

// If a token refresh fails anywhere, log the user out
setAuthFailedHandler(() => store.dispatch(forceLogout()));
