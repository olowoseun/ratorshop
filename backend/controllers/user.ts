import type { Response } from 'express'
import type { ParamsDictionary } from 'express-serve-static-core'
import asyncHandler from 'express-async-handler'

import { getAuthUser } from '../middleware/auth.js'
import User, { type UserDocument } from '../models/user.js'
import type {
  MessageResponse,
  RegisterBody,
  SignInBody,
  UpdateProfileBody,
  UpdateUserBody,
  UserInfo,
  UserProfile,
} from '../types/api.js'
import generateToken from '../utils/generateToken.js'

type IdParams = { id: string }

/**
 * Responds 400 if `email` belongs to a user other than `user`. The unique index would reject it
 * anyway, but with a raw database error.
 */
async function assertEmailAvailable(
  email: string | undefined,
  user: UserDocument,
  res: Response
): Promise<void> {
  if (!email || email === user.email) return
  const owner = await User.exists({ email })
  if (owner && !owner._id.equals(user._id)) {
    res.status(400)
    throw new Error('Email is already in use')
  }
}

const toProfile = (user: UserDocument): UserProfile => ({
  _id: user._id.toString(),
  name: user.name,
  email: user.email,
  isAdmin: user.isAdmin,
})

const toUserInfo = (user: UserDocument): UserInfo => ({
  ...toProfile(user),
  token: generateToken(user._id),
})

// @desc Auth user & get token
// @route POST /api/users/signin
// @access Public
const authUser = asyncHandler<ParamsDictionary, UserInfo, SignInBody>(async (req, res) => {
  const { email, password } = req.body
  const user = await User.findOne({ email })

  if (user && (await user.matchPassword(password))) {
    res.json(toUserInfo(user))
    return
  }

  res.status(401)
  throw new Error('Invalid email or password')
})

// @desc Register a new user
// @route POST /api/users
// @access Public
const registerUser = asyncHandler<ParamsDictionary, UserInfo, RegisterBody>(async (req, res) => {
  const { name, email, password } = req.body
  const foundUser = await User.findOne({ email })

  if (foundUser) {
    res.status(400)
    throw new Error('User already exists')
  }

  const user = await User.create({
    name,
    email,
    password,
  })

  res.status(201).json(toUserInfo(user))
})

// @desc Get user profile
// @route GET /api/users/profile
// @access Private
const getUserProfile = asyncHandler<ParamsDictionary, UserProfile>(async (req, res) => {
  const user = await User.findById(getAuthUser(req, res)._id)

  if (!user) {
    res.status(404)
    throw new Error('User not found')
  }

  res.json(toProfile(user))
})

// @desc Update user profile
// @route PUT /api/users/profile
// @access Private
const updateUserProfile = asyncHandler<ParamsDictionary, UserInfo, UpdateProfileBody>(
  async (req, res) => {
    const user = await User.findById(getAuthUser(req, res)._id)

    if (!user) {
      res.status(404)
      throw new Error('User not found')
    }

    await assertEmailAvailable(req.body.email, user, res)

    user.name = req.body.name || user.name
    user.email = req.body.email || user.email
    if (req.body.password) {
      user.password = req.body.password
    }

    const updatedUser = await user.save()
    res.json(toUserInfo(updatedUser))
  }
)

// @desc Get all users
// @route GET /api/users
// @access Private/Admin
const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find({})
  res.json(users)
})

// @desc Delete a user
// @route DELETE /api/users/:id
// @access Private/Admin
const deleteUser = asyncHandler<IdParams, MessageResponse>(async (req, res) => {
  const user = await User.findById(req.params.id)

  if (!user) {
    res.status(404)
    throw new Error('User not found')
  }
  await user.deleteOne()
  res.json({ message: 'User removed' })
})

// @desc Get user by Id
// @route GET /api/users/:id
// @access Private/Admin
const getUserById = asyncHandler<IdParams>(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password')

  if (!user) {
    res.status(404)
    throw new Error('User not found')
  }
  res.json(user)
})

// @desc Update user
// @route PUT /api/users/:id
// @access Private/Admin
const updateUser = asyncHandler<IdParams, UserProfile, UpdateUserBody>(async (req, res) => {
  const user = await User.findById(req.params.id)

  if (!user) {
    res.status(404)
    throw new Error('User not found')
  }

  await assertEmailAvailable(req.body.email, user, res)

  user.name = req.body.name || user.name
  user.email = req.body.email || user.email
  // `||` would ignore `false`, so an admin could never be demoted
  if (typeof req.body.isAdmin === 'boolean') {
    user.isAdmin = req.body.isAdmin
  }

  const updatedUser = await user.save()
  res.json(toProfile(updatedUser))
})

export {
  authUser,
  deleteUser,
  getUsers,
  getUserById,
  getUserProfile,
  registerUser,
  updateUser,
  updateUserProfile,
}
