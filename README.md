# PulseWallet — AI Expense Tracker

A full-stack expense tracker: sign up, log expenses, and it automatically
guesses the category (Food, Transport, Shopping, etc.) from the description
you type. It then shows weekly / monthly / yearly totals, charts, and
plain-English insights like "your biggest spending category is X."

**Stack:** Node.js + Express (backend) · MySQL (database) · HTML/CSS/JS + Chart.js (frontend)

This guide assumes you have never used VS Code or Node.js before. Follow it
top to bottom, in order, and don't skip steps.

---

## 0. What you already have installed

- Node.js v24.18.0
- VS Code
- MySQL Workbench (and, with it, a MySQL Server running on your laptop)

If MySQL Server isn't running, open **MySQL Workbench** — if it can connect
to a "Local instance MySQL" connection on the home screen, the server is running.

---

## 1. Open the project folder in VS Code

1. Unzip the project folder you downloaded, somewhere easy to find (e.g. `Desktop`).
2. Open **VS Code**.
3. Go to **File → Open Folder...** and select the `ai-expense-tracker` folder
   (the one that directly contains `server.js` and `package.json`).
4. VS Code will show all the project files in the left sidebar (Explorer).

---

## 2. Create the database in MySQL Workbench

1. Open **MySQL Workbench**.
2. Double-click your local connection (usually named something like
   `Local instance MySQL80`) to connect. Enter your MySQL root password if asked.
3. Go to **File → Open SQL Script...** and select
   `ai-expense-tracker/database/schema.sql`.
4. Click the **lightning bolt icon ⚡** (Execute) in the toolbar — or press
   `Ctrl+Shift+Enter` — to run the whole script.
5. In the output panel at the bottom you should see green checkmarks, meaning
   it worked. This created a database called `expense_tracker` with two
   tables: `users` and `expenses`.

You can double check by looking in the **SCHEMAS** panel on the left — you
should now see `expense_tracker` listed there.

---

## 3. Configure the project's environment file

The project needs to know your MySQL password and a few other settings.
These live in a file called `.env`, which you create yourself (it's not
included, since it holds your personal password).

1. Back in VS Code's Explorer, find the file `.env.example`.
2. Right-click it → **Copy**, then right-click the folder → **Paste**.
   Rename the copy to exactly `.env` (no `.example`, keep the leading dot).
   - You can also do this in a terminal (see Step 4 below) with:
     `cp .env.example .env` (Mac/Linux) or `copy .env.example .env` (Windows).
3. Open `.env` and fill in your real MySQL password:

   ```
   PORT=3000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_actual_mysql_password
   DB_NAME=expense_tracker
   JWT_SECRET=change_this_to_a_long_random_secret_string
   ```

   - `DB_USER` is usually `root` unless you created a different MySQL user.
   - `DB_PASSWORD` is the password you set when you installed MySQL /
     MySQL Workbench.
   - `JWT_SECRET` can be any long random text you make up — mash your
     keyboard for 20+ characters. It's used to secure login sessions.
4. Save the file (`Ctrl+S`).

---

## 4. Open a terminal inside VS Code

1. In VS Code's top menu: **Terminal → New Terminal**.
   (Or press `` Ctrl+` `` — the backtick key, usually above Tab.)
2. A terminal panel opens at the bottom, already pointed at your project folder.
3. Check Node.js is recognized by typing:
   ```
   node -v
   ```
   It should print something like `v24.18.0`.

Everything from here on, you type into this terminal panel and press Enter.

---

## 5. Install the project's dependencies

This downloads the libraries the backend needs (Express, MySQL driver, etc.)
into a folder called `node_modules`. It requires an internet connection.

```
npm install
```

This can take a minute the first time. When it finishes, you'll see a new
`node_modules` folder appear in the Explorer sidebar — that's normal, leave it alone.

---

## 6. Start the server

```
npm start
```

You should see:

```
✅ AI Expense Tracker is running!
   Open your browser at: http://localhost:3000
```

Leave this terminal running — closing it or pressing `Ctrl+C` stops the website.

---

## 7. Open the website

Open your browser and go to:

```
http://localhost:3000
```

Create an account, log in, and start adding expenses. Try adding a few with
descriptions like "Dominos pizza", "Uber ride", "Netflix subscription" and
watch the category auto-suggest feature guess the right category as you type.

---

## Every time you want to run it again later

You only need to do Steps 2, 5, and 6 once. After that, to reopen the project:

1. Open the folder in VS Code (`File → Open Folder`).
2. Open a terminal (`` Ctrl+` ``).
3. Make sure MySQL is running (open MySQL Workbench and connect once).
4. Run `npm start`.
5. Visit `http://localhost:3000`.

---

## Troubleshooting

**`Error: connect ECONNREFUSED` or `ER_ACCESS_DENIED_ERROR`**
Your `.env` database details are wrong, or MySQL Server isn't running. Open
MySQL Workbench and confirm you can connect with the same username/password
you put in `.env`.

**`Error: Cannot find module 'express'`**
You skipped Step 5. Run `npm install` again.

**`Error: listen EADDRINUSE: address already in use :::3000`**
Something is already using port 3000 — probably another copy of this server
still running in a different terminal. Close that terminal, or change
`PORT=3000` to `PORT=3001` in `.env` and visit `http://localhost:3001` instead.

**The page loads but nothing happens when I click "Log in" / "Add"**
Open your browser's Developer Tools (`F12` or right-click → Inspect) and
check the **Console** tab for a red error message — that will tell you
exactly what failed.

---

## How the project is organized

```
ai-expense-tracker/
├── server.js                 → Starts the web server, connects everything
├── config/db.js              → Connects to your MySQL database
├── database/schema.sql       → Creates the users & expenses tables
├── middleware/auth.js        → Checks that requests come from a logged-in user
├── utils/categorizer.js      → The "AI" — keyword rules that guess a category
├── utils/period.js           → Calculates week/month/year date ranges
├── controllers/              → The actual logic for each feature
│   ├── authController.js     → Sign up / log in
│   ├── expenseController.js  → Add / edit / delete / list expenses
│   └── analyticsController.js→ Totals, charts data, insights, budget
├── routes/                   → Maps URLs (e.g. POST /api/expenses) to controllers
└── public/                   → Everything the browser sees
    ├── index.html            → Login / sign-up page
    ├── dashboard.html         → Main app screen
    ├── css/style.css         → All the visual styling
    └── js/                   → Frontend behavior (forms, charts, API calls)
```

## Ideas if you want to extend it for your internship demo

- Export a period's expenses to CSV or PDF.
- Add recurring expenses (e.g. rent every month) that log themselves automatically.
- Deploy it to a free cloud host (Render, Railway) so you can show it from a link instead of `localhost`.
- Add push/email alerts when nearing the monthly budget.
- Swap the keyword categorizer for a real ML/LLM-based classifier as a "v2" — a great talking point for the "gen AI" angle of your internship.
