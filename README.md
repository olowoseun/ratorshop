# RatorShop

RatorShop is a full-stack e-commerce application. The React frontend provides product browsing and search, a shopping cart, account registration and sign-in, checkout, and order history. The Express backend exposes the API for products, users, orders, and image uploads, with MongoDB for persistence and JWT-based authentication. Admin users can manage products, users, and orders.

## Requirements

- Node.js **24 LTS** (see `.nvmrc`; run `nvm use`) and npm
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

The backend listens on `PORT` (default `5000`). The Vite development server reads the same `PORT` from the root `.env` and proxies `/api` and `/uploads` to it, so no other configuration is needed.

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

This starts the Express backend with automatic restart on code changes and the Vite development server. Open [http://localhost:3000](http://localhost:3000). Stop both processes with `Ctrl+C`.

### Start them in separate terminals

In the first terminal, from the repository root, start the backend:

```bash
npm run server
```

In a second terminal, from the repository root, start the frontend:

```bash
npm run client
```

The frontend is available at [http://localhost:3000](http://localhost:3000), and its `/api` requests are proxied to the backend on `PORT` from the root `.env`.

## Run in production

Build both parts, then start the compiled server with `NODE_ENV=production`. It serves the API and the built frontend on `PORT`:

```bash
npm run build:server
npm run build --prefix frontend
NODE_ENV=production npm start
```

On Heroku, `heroku-postbuild` runs both builds and the `Procfile` starts `backend/dist/server.js`.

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

| Command                               | Description                                                                    |
| ------------------------------------- | ------------------------------------------------------------------------------ |
| `npm run dev`                         | Start the backend and frontend together                                        |
| `npm run server`                      | Start only the backend, restarting on changes (`tsx watch`)                    |
| `npm run client`                      | Start only the frontend                                                        |
| `npm run build --prefix frontend`     | Build the frontend for production                                              |
| `npm run build:server`                | Compile the backend TypeScript to `backend/dist`                               |
| `npm start`                           | Run the compiled backend (`backend/dist/server.js`)                            |
| `npm run typecheck`                   | Type-check the backend, tests included                                         |
| `npm run typecheck --prefix frontend` | Type-check the frontend                                                        |
| `npm test`                            | Run the backend API tests (in-memory MongoDB, no `.env` needed)                |
| `npm run test:e2e`                    | Run the browser smoke tests (run `npx playwright install chromium` once first) |
| `npm run lint`                        | Lint the backend and tooling                                                   |
| `npm run lint --prefix frontend`      | Lint the frontend                                                              |
| `npm run format`                      | Format files with Prettier                                                     |
| `npm run format:check`                | Check formatting without changing files                                        |
| `npm run data:import`                 | Replace database users, products, and orders with sample data                  |
| `npm run data:destroy`                | Delete all users, products, and orders in the configured database              |

## Product list API

`GET /api/products` returns `{ products, page, pages, count }`, 10 products per page. It takes these query parameters, all optional. The shop's home page URL uses the same parameters, so a filtered page can be shared or bookmarked.

| Parameter              | Meaning                                                                                   |
| ---------------------- | ----------------------------------------------------------------------------------------- |
| `keyword`              | Name contains this text (case-insensitive)                                                |
| `category`, `brand`    | Exact match; repeat to allow several (`?brand=Apple&brand=Sony`)                          |
| `minPrice`, `maxPrice` | Price range, inclusive                                                                    |
| `rating`               | Average rating at least this (1 to 5)                                                     |
| `inStock`              | `true` to show only products in stock                                                     |
| `sort`                 | `newest`, `price_asc`, `price_desc` or `rating`; default is the order products were added |
| `page`                 | Page number, from 1                                                                       |

An invalid value gets a 400 response whose `message` says what is allowed. `GET /api/products/filters` returns the filter options (categories, brands, minimum ratings and in stock) with the number of products each would show, and the catalogue's price range. It takes the same parameters, and each count applies all the other filters but not its own group, since options within a group add to each other.

## Checks and CI

The backend and frontend are written in strict TypeScript and linted with typescript-eslint's `strict-type-checked` rules. Both use TypeScript 6.0, the newest version typescript-eslint supports.

GitHub Actions (`.github/workflows/ci.yml`) runs on every pull request and every push to `main`:

- **checks:** `format:check`, then typecheck and lint for both packages, the backend tests and both builds
- **e2e:** the Playwright tests in Chromium; when they fail, the report and traces are uploaded as an artifact

To run the same checks locally before pushing:

```bash
npm run format:check
npm run typecheck && npm run typecheck --prefix frontend
npm run lint && npm run lint --prefix frontend
npm test
npm run build:server && npm run build --prefix frontend
npm run test:e2e
```

`npm run test:e2e` starts its own backend and frontend on ports 5055 and 3055. If a Vite dev server for this project is already running, stop it first: Vite allows only one dev server per project.

## Troubleshooting

- **MongoDB connection error:** Confirm that MongoDB is running and `MONGO_URI` in the root `.env` file is correct.
- **Frontend API requests fail:** Confirm the backend is running. The Vite proxy targets `PORT` from the root `.env` (default `5000`); restart the frontend after changing it.
- **PayPal checkout is unavailable:** Set `PAYPAL_CLIENT_ID` to a valid PayPal sandbox client ID and restart the backend.
