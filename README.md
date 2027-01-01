# Plantify

Plantify is an online plant shop for customers in Nepal. Customers can browse and buy plants, pay with cash on delivery, follow their orders and keep a watering schedule for the plants they have at home. An admin area manages orders and products.

It was built as a 6th-semester User Experience project from our own Figma design.

## Features

**Customers**

- Browse 21 products in 5 categories, with search, price filter and sorting
- See light, water, pet safety and stock details for each product
- Save plants for later, with or without an account
- Register or sign in to add plants to the cart and check out with cash on delivery
- See an order confirmation, order history and order status
- Use a dashboard with their plants, today's care tasks, recent orders and account details
- Change their name, email, care notes and password in Settings
- Reset a forgotten password with an emailed link that works once and expires after 30 minutes
- Switch between light and dark themes on phone, tablet or desktop

**Admins**

- See orders to send, delivered sales, customer numbers and low stock
- Search and filter orders, set an arrival date, and mark orders in transit, delivered or cancelled
- Add, edit and delete products, and upload photos
- See and search the email addresses saved from the newsletter form

## Built with

| Part | Technology |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4, React Hook Form, Zod |
| Backend | Node.js, Express 5, TypeScript, Mongoose 9 |
| Database | MongoDB |
| Sign-in | JSON Web Tokens, with passwords hashed by bcrypt |

## Getting started

You need [Node.js](https://nodejs.org) 20.19 or newer and [MongoDB](https://www.mongodb.com/try/download/community) running on your computer.

1. **Install the packages**

   ```bash
   cd backend
   npm install
   cd ../frontend
   npm install
   ```

2. **Create the backend settings file**

   ```bash
   cd ../backend
   cp .env.example .env
   ```

   Open `.env` and replace `JWT_SECRET` with a long random text. The other values work as they are.

3. **Add the products and the admin account**, still in `backend`

   ```bash
   npm run seed
   npm run seed:admin
   ```

4. **Start the site**

   ```bash
   cd ../frontend
   npm run dev
   ```

   This also starts the backend if it is not already running.

5. Open <http://localhost:3000>.

## Accounts for testing

| Account | Email | Password | How to create it |
|---|---|---|---|
| Admin | `admin@gmail.com` | `admin123` | `npm run seed:admin` |
| Demo customer, with sample plants and orders | `aarav@plantify.test` | `plantify-demo` | `npm run seed:demo` (optional) |

Both use the normal sign-in page at <http://localhost:3000/login>. You can also register your own customer account.

These passwords are for local use only. Change the admin password before putting the site online.

## Trying the whole flow

1. Choose **Add to Cart** on a plant, then register and sign in when asked.
2. Add the plant, choose **Proceed to Checkout**, fill in the delivery details and place the order.
3. Open **My Orders** to see its status.
4. In a private window, sign in as the admin and mark the order **In Transit**.
5. Refresh **My Orders** to see the new status.

## Commands

| Folder | Command | What it does |
|---|---|---|
| `frontend` | `npm run dev` | Starts the site, and the backend if needed |
| `frontend` | `npm run build` | Builds the site for production |
| `frontend` | `npm run lint` | Checks the code style |
| `backend` | `npm run dev` | Starts only the backend |
| `backend` | `npm run seed` | Adds the products, or resets their prices and stock |
| `backend` | `npm run seed:admin` | Creates the admin account, or resets its password |
| `backend` | `npm run seed:demo` | Creates or resets the demo customer |
| `backend` | `npm run recount:sales` | Works out product sales again from the real orders |

## Settings

Backend settings go in `backend/.env`:

| Name | Purpose | Default |
|---|---|---|
| `PORT` | Backend port | `5000` |
| `HOST` | Address the backend listens on | `127.0.0.1` |
| `MONGO_URI` | Database address | `mongodb://127.0.0.1:27017/plantify` |
| `JWT_SECRET` | Secret used to sign sign-in tokens | Set your own |
| `JWT_EXPIRES_IN` | How long a sign-in lasts | `7d` |
| `FRONTEND_URL` | Site allowed to call the backend, also used in password reset links | `http://localhost:3000` |
| `SMTP_HOST` | Email server, such as `smtp.gmail.com` | Empty |
| `SMTP_PORT` | Email server port | `465` |
| `SMTP_USER` | Email account that sends the messages | Empty |
| `SMTP_PASS` | Password for that account. For Gmail, use an app password | Empty |
| `MAIL_FROM` | Sender shown to customers, such as `Plantify <shop@gmail.com>` | Same as `SMTP_USER` |

While the email settings are empty, password reset links are printed in the backend terminal. Set `NODE_ENV=production` when hosting the site, which turns this off.

If the backend is not at `http://127.0.0.1:5000`, set `BACKEND_URL` in `frontend/.env`.

The shop's email, phone, address and opening hours go in `CONTACT` in `frontend/lib/info-pages.ts`. The Contact Us page shows only the ones that are filled in.

## Project structure

```
backend/
  scripts/         Adds products, the admin and the demo customer
  src/
    routes/        API addresses
    middlewares/   Sign-in, admin and input checks
    controllers/   Read requests and send responses
    services/      Shop rules, such as totals and stock
    repositories/  Database queries
    models/        Database structure
frontend/
  app/             Pages
  components/      Parts of pages, grouped by feature
  contexts/        Shared state: sign-in, cart, saved plants, theme, messages
  services/        Calls to the backend
  schemas/         Form checks
  lib/             Shared helpers and the information page text
  public/images/   Photos and logo
legacy/            The first version, made with Vite. Not used by the current site.
```

> Do not run `npm run seed` inside `legacy/backend`. It can delete the products in the current database.

## API

All addresses start with `/api/v1`.

| Method | Address | Purpose | Access |
|---|---|---|---|
| POST | `/auth/register` | Create an account | Everyone |
| POST | `/auth/login` | Sign in | Everyone |
| POST | `/auth/forgot-password` | Ask for a password reset link | Everyone |
| POST | `/auth/reset-password` | Choose a new password with that link | Everyone |
| GET | `/auth/whoami` | Get your profile | Signed in |
| PATCH | `/auth/profile` | Change your name, email or care notes | Signed in |
| PATCH | `/auth/password` | Change your password | Signed in |
| GET | `/products` | List products, with `search`, `category`, `minPrice`, `maxPrice`, `sort`, `page` and `limit` | Everyone |
| GET | `/products/:slug` | Get one product | Everyone |
| GET | `/categories` | List categories | Everyone |
| POST | `/cart/check` | Check current prices and stock | Everyone |
| POST | `/newsletter/subscribe` | Save an email address | Everyone |
| GET, POST | `/plants` | List or add your plants | Signed in |
| POST | `/plants/:id/care` | Mark a care task as done | Signed in |
| DELETE | `/plants/:id` | Remove a plant | Signed in |
| GET, POST | `/orders` | List or place your orders | Signed in |
| GET | `/orders/:id` | Get one of your orders | Signed in |
| GET | `/admin/overview` | Get shop totals and low stock | Admin |
| GET | `/admin/orders` | List all orders, with `search`, `status` and `page` | Admin |
| PATCH | `/admin/orders/:id` | Change an order's status | Admin |
| GET | `/admin/subscribers` | List newsletter subscribers, with `search` and `page` | Admin |
| POST | `/admin/products` | Add a product | Admin |
| PATCH, DELETE | `/admin/products/:id` | Edit or delete a product | Admin |
| POST | `/admin/images` | Upload a product photo | Admin |

## Shop rules

- Delivery costs NPR 100 and is free from NPR 2,000.
- Orders move from Processing to In Transit to Delivered. They can be cancelled until they are delivered.
- Placing an order reduces stock. Cancelling it puts the stock back.
- "Most popular" ranks products by units in orders that were not cancelled. It appears in the shop after the first sale.
- The server works out every total, so prices cannot be changed in the browser.
- Customers can only open their own orders.
