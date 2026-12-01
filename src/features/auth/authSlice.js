import { createSlice } from '@reduxjs/toolkit'

// The access token lives ONLY here (memory). It is never written to
// localStorage / sessionStorage. The refresh token is an httpOnly cookie
// that JavaScript cannot read.
const initialState = {
  user: null,
  accessToken: null,
  status: 'idle', // 'idle' | 'loading' | 'authenticated' | 'unauthenticated'
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    bootstrapStarted(state) {
      state.status = 'loading'
    },
    sessionEstablished(state, { payload }) {
      state.user = payload.user
      state.accessToken = payload.access
      state.status = 'authenticated'
    },
    sessionCleared(state) {
      state.user = null
      state.accessToken = null
      state.status = 'unauthenticated'
    },
    userUpdated(state, { payload }) {
      state.user = payload
    },
  },
})

export const { bootstrapStarted, sessionEstablished, sessionCleared, userUpdated } =
  authSlice.actions

export const selectUser = (state) => state.auth.user
export const selectAccessToken = (state) => state.auth.accessToken
export const selectAuthStatus = (state) => state.auth.status

export default authSlice.reducer
