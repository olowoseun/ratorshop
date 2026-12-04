import { createAction } from '@reduxjs/toolkit'

/** The user signed out: every slice holding per-user data resets itself on this action. */
export const signedOut = createAction('session/signedOut')
