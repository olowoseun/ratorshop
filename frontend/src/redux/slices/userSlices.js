// One slice per piece of user state, each keeping the shape of the reducer it replaced.
import { createSlice } from '@reduxjs/toolkit'
import axios from 'axios'

import { apiThunk, authConfig, failed } from '../apiHelpers'
import { signedOut } from '../sessionActions'

const jsonConfig = { headers: { 'Content-Type': 'application/json' } }

// ---------- Thunks ----------

export const signin = apiThunk('userSignin/signin', async ({ email, password }) => {
  const { data } = await axios.post('/api/users/signin', { email, password }, jsonConfig)
  localStorage.setItem('userInfo', JSON.stringify(data))
  return data
})

export const signup = apiThunk('userSignup/signup', async ({ name, email, password }) => {
  const { data } = await axios.post('/api/users/', { name, email, password }, jsonConfig)
  localStorage.setItem('userInfo', JSON.stringify(data))
  return data
})

export const signout = () => (dispatch) => {
  localStorage.removeItem('userInfo')
  dispatch(signedOut())
}

/** `id` is a user id, or 'profile' for the signed-in user. */
export const getUserDetails = apiThunk(
  'userDetails/load',
  async (id, { getState }) =>
    (await axios.get(`/api/users/${id}`, authConfig(getState, { json: true }))).data
)

export const userUpdateProfile = apiThunk(
  'userUpdateProfile/update',
  async (user, { getState }) => {
    const { data } = await axios.put('/api/users/profile', user, authConfig(getState, { json: true }))
    localStorage.setItem('userInfo', JSON.stringify(data))
    return data
  }
)

export const listUsers = apiThunk(
  'userList/load',
  async (_, { getState }) => (await axios.get('/api/users', authConfig(getState))).data
)

export const deleteUser = apiThunk('userDelete/delete', async (id, { getState }) => {
  await axios.delete(`/api/users/${id}`, authConfig(getState))
})

export const updateUser = apiThunk(
  'userUpdate/update',
  async (user, { getState }) =>
    (await axios.put(`/api/users/${user._id}`, user, authConfig(getState, { json: true }))).data
)

// ---------- Slices ----------

// Signing up and updating the profile also sign the user in with the returned details
const signedIn = (state, { payload }) => ({ loading: false, userInfo: payload })

const userSigninSlice = createSlice({
  name: 'userSignin',
  initialState: {},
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

const userSignupSlice = createSlice({
  name: 'userSignup',
  initialState: {},
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(signup.pending, () => ({ loading: true }))
      .addCase(signup.fulfilled, (state, { payload }) => ({ loading: false, userInfo: payload }))
      .addCase(signup.rejected, failed)
  },
})

const userDetailsSlice = createSlice({
  name: 'userDetails',
  initialState: { user: {} },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getUserDetails.pending, (state) => ({ ...state, loading: true }))
      .addCase(getUserDetails.fulfilled, (state, { payload }) => ({ loading: false, user: payload }))
      .addCase(getUserDetails.rejected, failed)
      // An admin's edit returns the saved user, which becomes the details shown
      .addCase(updateUser.fulfilled, (state, { payload }) => ({ loading: false, user: payload }))
      .addCase(signedOut, () => ({ user: {} }))
  },
})

const userUpdateProfileSlice = createSlice({
  name: 'userUpdateProfile',
  initialState: {},
  reducers: {
    userUpdateProfileReset: () => ({}),
  },
  extraReducers: (builder) => {
    builder
      .addCase(userUpdateProfile.pending, () => ({ loading: true }))
      .addCase(userUpdateProfile.fulfilled, (state, { payload }) => ({
        loading: false,
        success: true,
        userInfo: payload,
      }))
      .addCase(userUpdateProfile.rejected, failed)
  },
})

const userListSlice = createSlice({
  name: 'userList',
  initialState: { users: [] },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(listUsers.pending, () => ({ loading: true }))
      .addCase(listUsers.fulfilled, (state, { payload }) => ({ loading: false, users: payload }))
      .addCase(listUsers.rejected, failed)
      .addCase(signedOut, () => ({ users: [] }))
  },
})

const userDeleteSlice = createSlice({
  name: 'userDelete',
  initialState: {},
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
  initialState: { user: {} },
  reducers: {
    userUpdateReset: () => ({ user: {} }),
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
