import { createAsyncThunk, type GetThunkAPI } from '@reduxjs/toolkit'
import type { AxiosRequestConfig } from 'axios'

import { getErrorMessage } from './getErrorMessage'
import type { RootState } from './store'

type ThunkConfig = { state: RootState; rejectValue: string }

/**
 * createAsyncThunk for an API call. A failure is rejected with the user-facing error message,
 * which the slices store as `error`.
 */
export const apiThunk = <Returned, Arg = void>(
  typePrefix: string,
  request: (arg: Arg, thunkAPI: GetThunkAPI<ThunkConfig>) => Promise<Returned>
) =>
  createAsyncThunk<Returned, Arg, ThunkConfig>(typePrefix, async (arg, thunkAPI) => {
    try {
      return await request(arg, thunkAPI)
    } catch (err) {
      return thunkAPI.rejectWithValue(getErrorMessage(err))
    }
  })

/** Axios config with the signed-in user's token. Throws (and so rejects) when signed out. */
export function authConfig(
  getState: () => RootState,
  { json = false }: { json?: boolean } = {}
): AxiosRequestConfig {
  const { userInfo } = getState().userSignin
  if (!userInfo) throw new Error('Not signed in')
  return {
    headers: {
      ...(json && { 'Content-Type': 'application/json' }),
      Authorization: `Bearer ${userInfo.token}`,
    },
  }
}

/** The state every request slice moves to when its request fails. */
export const failed = (
  _state: unknown,
  action: { payload?: string; error: { message?: string } }
): { loading: false; error: string | undefined } => ({
  loading: false,
  error: action.payload ?? action.error.message,
})
