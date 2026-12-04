import { configureStore } from '@reduxjs/toolkit'

import rootReducer from './reducers'
import { loadPersistedState } from './persistence'

// configureStore adds redux-thunk and the Redux DevTools connection, and in development checks
// that state is never mutated and stays serializable.
export const store = configureStore({
  reducer: rootReducer,
  preloadedState: loadPersistedState(),
})
