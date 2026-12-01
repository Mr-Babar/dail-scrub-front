import { createSlice, nanoid } from '@reduxjs/toolkit'
import { sessionCleared } from '../auth/authSlice'

const MAX_TOASTS = 5

const initialState = {
  toasts: [], // [{id, type: 'success'|'error'|'info', message}]
  sidebarOpen: false, // only matters on small screens
  selectedBranchId: null, // Company Admin only. null = "All branches"
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toastAdded: {
      reducer(state, { payload }) {
        state.toasts.push(payload)
        if (state.toasts.length > MAX_TOASTS) state.toasts.shift()
      },
      prepare(type, message) {
        return { payload: { id: nanoid(), type, message } }
      },
    },
    toastRemoved(state, { payload: id }) {
      state.toasts = state.toasts.filter((toast) => toast.id !== id)
    },
    sidebarSet(state, { payload }) {
      state.sidebarOpen = Boolean(payload)
    },
    branchSelected(state, { payload }) {
      state.selectedBranchId = payload || null
    },
  },
  extraReducers: (builder) => {
    // A new person must never inherit the previous person's UI selections.
    builder.addCase(sessionCleared, (state) => {
      state.selectedBranchId = null
      state.sidebarOpen = false
    })
  },
})

export const { toastAdded, toastRemoved, sidebarSet, branchSelected } = uiSlice.actions

export const selectToasts = (state) => state.ui.toasts
export const selectSidebarOpen = (state) => state.ui.sidebarOpen
export const selectSelectedBranchId = (state) => state.ui.selectedBranchId

export default uiSlice.reducer
