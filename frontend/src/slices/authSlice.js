import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: JSON.parse(localStorage.getItem("craftpass_user") || "null"),
  accessToken: localStorage.getItem("craftpass_access") || null
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      localStorage.setItem("craftpass_user", JSON.stringify(action.payload.user));
      localStorage.setItem("craftpass_access", action.payload.accessToken);
    },
    clearCredentials: (state) => {
      state.user = null;
      state.accessToken = null;
      localStorage.removeItem("craftpass_user");
      localStorage.removeItem("craftpass_access");
    }
  }
});

export const { setCredentials, clearCredentials } = authSlice.actions;
export default authSlice.reducer;
