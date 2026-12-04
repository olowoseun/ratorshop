import bcrypt from 'bcryptjs'
import { Schema, model, type HydratedDocument, type Model } from 'mongoose'

export interface IUser {
  name: string
  email: string
  password: string
  isAdmin: boolean
}

export interface IUserMethods {
  matchPassword(plainPassword: string): Promise<boolean>
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- no query helpers
export type UserModel = Model<IUser, {}, IUserMethods>
export type UserDocument = HydratedDocument<IUser, IUserMethods>

const userSchema = new Schema<IUser, UserModel, IUserMethods>(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    isAdmin: {
      type: Boolean,
      required: true,
      default: false,
    },
  },
  { timestamps: true }
)

userSchema.method('matchPassword', async function (plainPassword: string): Promise<boolean> {
  return await bcrypt.compare(plainPassword, this.password)
})

userSchema.pre('save', async function () {
  // Only hash when the password changed; otherwise the stored hash would be hashed again
  if (!this.isModified('password')) return

  const salt = await bcrypt.genSalt(10)
  this.password = await bcrypt.hash(this.password, salt)
})

const User = model<IUser, UserModel>('User', userSchema)

export default User
