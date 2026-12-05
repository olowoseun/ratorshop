// One slice per piece of user state, each keeping the shape of the reducer it replaced.
import { createSlice } from '@reduxjs/toolkit'
import axios from 'axios'

import type {
  RequestStatus,
  UpdateProfileBody,
  UpdateUserBody,
  UserInfo,
  UserProfile,
} from '../../types'
import { apiThunk, authConfig, failed } from '../apiHelpers'
import { signedOut } from '../sessionActions'
import type { AppThunk } from '../store'

const jsonConfig = { headers: { 'Content-Type': 'application/json' } }

// ---------- Thunks ----------

export const signin = apiThunk<UserInfo, { email: string; password: string }>(
  'userSignin/signin',
  async ({ email, password }) => {
    const { data } = await axios.post<UserInfo>(
      '/api/users/signin',
      { email, password },
      jsonConfig
    )
    localStorage.setItem('userInfo', JSON.stringify(data))
    return data
  }
)

export const signup = apiThunk<UserInfo, { name: string; email: string; password: string }>(
  'userSignup/signup',
  async ({ name, email, password }) => {
    const { data } = await axios.post<UserInfo>(
      '/api/users/',
      { name, email, password },
      jsonConfig
    )
    localStorage.setItem('userInfo', JSON.stringify(data))
    return data
  }
)

export const signout = (): AppThunk => (dispatch) => {
  // Everything saved between visits (see persistence.ts) belongs to this user. The cart resets
  // on signedOut, so its saved copy goes too, or a reload would bring it back for the next user.
  for (const key of ['userInfo', 'cartItems', 'shippingAddress', 'paymentMethod']) {
    localStorage.removeItem(key)
  }
  dispatch(signedOut())
}

/** `id` is a user id, or 'profile' for the signed-in user. */
export const getUserDetails = apiThunk<UserProfile, string>(
  'userDetails/load',
  async (id, { getState }) =>
    (await axios.get<UserProfile>(`/api/users/${id}`, authConfig(getState, { json: true }))).data
)

export const userUpdateProfile = apiThunk<UserInfo, UpdateProfileBody>(
  'userUpdateProfile/update',
  async (user, { getState }) => {
    const { data } = await axios.put<UserInfo>(
      '/api/users/profile',
      user,
      authConfig(getState, { json: true })
    )
    localStorage.setItem('userInfo', JSON.stringify(data))
    return data
  }
)

export const listUsers = apiThunk<UserProfile[]>(
  'userList/load',
  async (_, { getState }) =>
    (await axios.get<UserProfile[]>('/api/users', authConfig(getState))).data
)

export const deleteUser = apiThunk<undefined, string>(
  'userDelete/delete',
  async (id, { getState }) => {
    await axios.delete(`/api/users/${id}`, authConfig(getState))
  }
)

export const updateUser = apiThunk<UserProfile, UpdateUserBody & { _id: string }>(
  'userUpdate/update',
  async (user, { getState }) =>
    (
      await axios.put<UserProfile>(
        `/api/users/${user._id}`,
        user,
        authConfig(getState, { json: true })
      )
    ).data
)

// ---------- Slices ----------

export interface UserSigninState extends RequestStatus {
  userInfo?: UserInfo | null
}

// Signing up and updating the profile also sign the user in with the returned details
const signedIn = (_state: unknown, { payload }: { payload: UserInfo }) => ({
  loading: false,
  userInfo: payload,
})

const userSigninSlice = createSlice({
  name: 'userSignin',
  initialState: {} as UserSigninState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(signin.pending, () => ({ loading: true }))
      .addCase(signin.fulfilled, signedIn)
      .addCase(signin.rejected, failed)
      .addCase(signup.fulfilled, signedIn)
      .addCase(userUpdateProfile.fulfilled, signedIn)
      .addCase(signedOut, () => ({}))
  },
})

export interface UserSignupState extends RequestStatus {
  userInfo?: UserInfo
}

const userSignupSlice = createSlice({
  name: 'userSignup',
  initialState: {} as UserSignupState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(signup.pending, () => ({ loading: true }))
      .addCase(signup.fulfilled, signedIn)
      .addCase(signup.rejected, failed)
  },
})

export interface UserDetailsState extends RequestStatus {
  user?: UserProfile
}

const userDetailsSlice = createSlice({
  name: 'userDetails',
  initialState: {} as UserDetailsState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getUserDetails.pending, (state) => ({ ...state, loading: true }))
      .addCase(getUserDetails.fulfilled, (_state, { payload }) => ({
        loading: false,
        user: payload,
      }))
      .addCase(getUserDetails.rejected, failed)
      // An admin's edit returns the saved user, which becomes the details shown
      .addCase(updateUser.fulfilled, (_state, { payload }) => ({ loading: false, user: payload }))
      .addCase(signedOut, () => ({}))
  },
})

export interface UserUpdateProfileState extends RequestStatus {
  userInfo?: UserInfo
}

const userUpdateProfileSlice = createSlice({
  name: 'userUpdateProfile',
  initialState: {} as UserUpdateProfileState,
  reducers: {
    userUpdateProfileReset: () => ({}),
  },
  extraReducers: (builder) => {
    builder
      .addCase(userUpdateProfile.pending, () => ({ loading: true }))
      .addCase(userUpdateProfile.fulfilled, (_state, { payload }) => ({
        loading: false,
        success: true,
        userInfo: payload,
      }))
      .addCase(userUpdateProfile.rejected, failed)
  },
})

export interface UserListState extends RequestStatus {
  users?: UserProfile[]
}

const userListSlice = createSlice({
  name: 'userList',
  initialState: { users: [] } as UserListState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(listUsers.pending, () => ({ loading: true }))
      .addCase(listUsers.fulfilled, (_state, { payload }) => ({ loading: false, users: payload }))
      .addCase(listUsers.rejected, failed)
      .addCase(signedOut, () => ({ users: [] }))
  },
})

const userDeleteSlice = createSlice({
  name: 'userDelete',
  initialState: {} as RequestStatus,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(deleteUser.pending, () => ({ loading: true }))
      .addCase(deleteUser.fulfilled, () => ({ loading: false, success: true }))
      .addCase(deleteUser.rejected, failed)
  },
})

const userUpdateSlice = createSlice({
  name: 'userUpdate',
  initialState: {} as RequestStatus,
  reducers: {
    userUpdateReset: () => ({}),
  },
  extraReducers: (builder) => {
    builder
      .addCase(updateUser.pending, () => ({ loading: true }))
      .addCase(updateUser.fulfilled, () => ({ loading: false, success: true }))
      .addCase(updateUser.rejected, failed)
  },
})

export const { userUpdateProfileReset } = userUpdateProfileSlice.actions
export const { userUpdateReset } = userUpdateSlice.actions

export const userReducers = {
  userSignin: userSigninSlice.reducer,
  userSignup: userSignupSlice.reducer,
  userDetails: userDetailsSlice.reducer,
  userUpdateProfile: userUpdateProfileSlice.reducer,
  userList: userListSlice.reducer,
  userDelete: userDeleteSlice.reducer,
  userUpdate: userUpdateSlice.reducer,
}
