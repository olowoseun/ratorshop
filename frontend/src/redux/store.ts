import { configureStore, type ThunkAction, type UnknownAction } from '@reduxjs/toolkit'

import { loadPersistedState } from './persistence'
import cart from './slices/cartSlice'
import { orderReducers } from './slices/orderSlices'
import { productReducers } from './slices/productSlices'
import { userReducers } from './slices/userSlices'

// configureStore adds redux-thunk and the Redux DevTools connection, and in development checks
// that state is never mutated and stays serializable.
export const store = configureStore({
  // The state keys are unchanged from the pre-Toolkit reducers, so screens read the same tree
  reducer: {
    cart,
    ...productReducers,
    ...userReducers,
    ...orderReducers,
  },
  preloadedState: loadPersistedState(),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
export type AppThunk<ReturnType = void> = ThunkAction<ReturnType, RootState, unknown, UnknownAction>
