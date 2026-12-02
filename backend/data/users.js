import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

const seedPassword = process.env.SEED_USER_PASSWORD;

if (!seedPassword) {
  throw new Error(
    "SEED_USER_PASSWORD must be set in the root .env file before importing sample data.",
  );
}

const users = [
  {
    name: "Demo Admin",
    email: "admin@example.com",
    password: bcrypt.hashSync(seedPassword, 10),
    isAdmin: true,
  },
  {
    name: "Demo User One",
    email: "user1@example.com",
    password: bcrypt.hashSync(seedPassword, 10),
  },
  {
    name: "Demo User Two",
    email: "user2@example.com",
    password: bcrypt.hashSync(seedPassword, 10),
  },
];

export default users;
