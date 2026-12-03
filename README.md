# RatorShop

RatorShop is a full-stack e-commerce application. The React frontend provides product browsing and search, a shopping cart, account registration and sign-in, checkout, and order history. The Express backend exposes the API for products, users, orders, and image uploads, with MongoDB for persistence and JWT-based authentication. Admin users can manage products, users, and orders.

## Requirements

- Node.js **24** (see `.nvmrc`; run `nvm use`) and npm. Node 25 and newer cannot run the current `jsonwebtoken` version.
- MongoDB running locally, or a MongoDB Atlas connection URI
- A PayPal client ID to enable PayPal checkout (optional for starting the app)

## Configure the backend

From the repository root, create a `.env` file:

```env
MONGO_URI=mongodb://127.0.0.1:27017/ratorshop
JWT_SECRET=replace-this-with-a-long-random-secret
SEED_USER_PASSWORD=replace-with-a-local-seed-password
PORT=5001
NODE_ENV=development
PAYPAL_CLIENT_ID=your-paypal-sandbox-client-id
```

Replace `MONGO_URI` with your MongoDB connection string if you use Atlas. Choose a local value for `SEED_USER_PASSWORD` before importing sample data. Keep the `.env` file in the repository root; it is ignored by Git. `PAYPAL_CLIENT_ID` can be left empty if you are not testing PayPal checkout.

The backend defaults to port `5050`, but the frontend's development proxy is configured for `http://127.0.0.1:5001`. Set `PORT=5001` as above so the two applications can communicate. If you choose another backend port, update the `proxy` value in `frontend/package.json` to match.

## Install dependencies

Run these commands from the repository root:

```bash
npm install
npm install --prefix frontend
```

## Start the frontend and backend

Make sure MongoDB is running and the root `.env` file is configured before starting the server.

### Start both together

From the repository root:

```bash
npm run dev
```

This starts the Express backend with automatic restart on code changes and the React development server. Open [http://localhost:3000](http://localhost:3000). Stop both processes with `Ctrl+C`.

### Start them in separate terminals

In the first terminal, from the repository root, start the backend:

```bash
npm run server
```

In a second terminal, from the repository root, start the frontend:

```bash
npm run client
```

The frontend is available at [http://localhost:3000](http://localhost:3000), and its `/api` requests are proxied to the backend on port `5001`.

## Optional: load sample data

With `MONGO_URI` and `SEED_USER_PASSWORD` configured in the root `.env`, run this from the repository root to load the sample users and products:

```bash
npm run data:import
```

**Warning:** importing sample data first deletes all existing orders, products, and users in the database referenced by `MONGO_URI`. Do not run this against a database containing data you need.

All sample accounts use the password set in `SEED_USER_PASSWORD`:

| Role     | Email               |
| -------- | ------------------- |
| Admin    | `admin@example.com` |
| Customer | `user1@example.com` |
| Customer | `user2@example.com` |

These are development-only credentials; do not use them in a deployed environment.

## Useful commands

Run these from the repository root unless noted otherwise:

| Command                           | Description                                                       |
| --------------------------------- | ----------------------------------------------------------------- |
| `npm run dev`                     | Start the backend and frontend together                           |
| `npm run server`                  | Start only the backend with `nodemon`                             |
| `npm run client`                  | Start only the frontend                                           |
| `npm start --prefix frontend`     | Alternative way to start only the frontend                        |
| `npm run build --prefix frontend` | Build the frontend for production                                 |
| `npm test`                        | Run the backend API tests (in-memory MongoDB, no `.env` needed)   |
| `npm run format`                  | Format files with Prettier                                        |
| `npm run data:import`             | Replace database users, products, and orders with sample data     |
| `npm run data:destroy`            | Delete all users, products, and orders in the configured database |

## Troubleshooting

- **MongoDB connection error:** Confirm that MongoDB is running and `MONGO_URI` in the root `.env` file is correct.
- **Frontend API requests fail:** Confirm the backend is running and that its `PORT` matches the frontend proxy in `frontend/package.json` (default proxy port: `5001`).
- **PayPal checkout is unavailable:** Set `PAYPAL_CLIENT_ID` to a valid PayPal sandbox client ID and restart the backend.
