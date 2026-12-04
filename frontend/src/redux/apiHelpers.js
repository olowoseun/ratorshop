import { createAsyncThunk } from '@reduxjs/toolkit'

import { getErrorMessage } from './getErrorMessage'

/**
 * createAsyncThunk for an API call. A failure is rejected with the user-facing error message,
 * which the slices store as `error`.
 */
export const apiThunk = (typePrefix, request) =>
  createAsyncThunk(typePrefix, async (arg, thunkAPI) => {
    try {
      return await request(arg, thunkAPI)
    } catch (err) {
      return thunkAPI.rejectWithValue(getErrorMessage(err))
    }
  })

/** Axios config with the signed-in user's token. Throws (and so rejects) when signed out. */
export const authConfig = (getState, { json = false } = {}) => ({
  headers: {
    ...(json && { 'Content-Type': 'application/json' }),
    Authorization: `Bearer ${getState().userSignin.userInfo.token}`,
  },
})

/** The state every request slice moves to when its request fails. */
export const failed = (state, action) => ({
  loading: false,
  error: action.payload ?? action.error.message,
})
