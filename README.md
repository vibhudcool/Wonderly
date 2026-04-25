# 🌍 Wanderly — Travel Planner & Itinerary Organizer

A full-stack travel planner built with **HTML, CSS, JavaScript** (frontend) and **Node.js + Express + MongoDB** (backend). Users can create trips, add destinations, accommodations, and activities, and view a beautifully organized itinerary. Includes a **dark / light mode** toggle, animated hero, hover effects, header, navbar, and footer.

---

## 📁 Project Structure

```
travel-planner/
├── backend/
│   ├── models/Trip.js        # Mongoose schema
│   ├── routes/trips.js       # REST endpoints
│   ├── server.js             # Express entry point
│   ├── package.json
│   └── .env.example          # Copy to .env
├── frontend/
│   ├── index.html            # Single-page app
│   ├── css/styles.css        # Dark + light theme
│   └── js/
│       ├── api.js            # Fetch wrapper
│       └── app.js            # All UI logic
└── README.md
```

---

## ✅ Step 1 — Install the prerequisites (one-time)

You only need **two** things on your computer:

1. **Node.js (v18 or newer)** — download from <https://nodejs.org/> → install with default settings.
2. **MongoDB Community Server** — download from <https://www.mongodb.com/try/download/community> → install with default settings (this also installs MongoDB as a Windows / macOS service).
3. *(Recommended)* **MongoDB Compass** — GUI to view your data, included with the MongoDB installer.

Verify your install in a terminal:

```bash
node -v       # should print v18.x or higher
npm -v        # should print 9.x or higher
mongod --version   # should print db version
```

---

## ✅ Step 2 — Make sure MongoDB is actually running

**This is the #1 reason people see "server not running".** MongoDB must be running BEFORE you start the backend.

### Windows
1. Press `Win + R`, type `services.msc`, press Enter.
2. Find **MongoDB Server** in the list.
3. Right-click → **Start** (if it shows "Running", you're good).

### macOS (installed via Homebrew)
```bash
brew services start mongodb-community
```

### Linux
```bash
sudo systemctl start mongod
```

### Verify it's listening
```bash
# Open a NEW terminal and run:
mongosh
# You should land in a "test>" prompt. Type   exit   to leave.
```

If `mongosh` connects, MongoDB is ready.

---

## ✅ Step 3 — Connect with MongoDB Compass (optional but nice)

1. Open **MongoDB Compass**.
2. In the connection field, paste:
   ```
   mongodb://127.0.0.1:27017
   ```
3. Click **Connect**.
4. After you create your first trip in the app, refresh Compass — you'll see a database called **`travel_planner`** with a **`trips`** collection.

---

## ✅ Step 4 — Set up the backend

1. Open a terminal in the project folder:
   ```bash
   cd travel-planner/backend
   ```
2. Copy the env file:
   ```bash
   # Windows (cmd)
   copy .env.example .env
   # macOS / Linux
   cp .env.example .env
   ```
3. *(Optional)* edit `.env` if your Mongo URI is different. Defaults are:
   ```
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/travel_planner
   ```
4. Install dependencies:
   ```bash
   npm install
   ```
5. Start the server:
   ```bash
   npm start
   ```
6. You should see:
   ```
   ✅ MongoDB connected: mongodb://127.0.0.1:27017/travel_planner
   🚀 Server running at http://localhost:5000
   ```

---

## ✅ Step 5 — Open the website

The Express server **also serves the frontend**, so you don't need a separate web server. Just open:

```
http://localhost:5000
```

in any browser. That's it — Wanderly is live locally. 🎉

> ⚠️ **Do NOT open `index.html` by double-clicking it** (a `file://` URL). The browser will block API calls. Always use `http://localhost:5000`.

---

## 🧪 Quick health check

Visit <http://localhost:5000/api/health> — you should see:
```json
{ "status": "ok", "db": "connected", "time": "..." }
```
If `db` says `disconnected`, MongoDB isn't running — go back to Step 2.

---

## 🔌 REST API reference

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/trips` | List all trips |
| GET | `/api/trips/:id` | Get one trip |
| POST | `/api/trips` | Create a trip |
| PUT | `/api/trips/:id` | Update a trip |
| DELETE | `/api/trips/:id` | Delete a trip |
| POST | `/api/trips/:id/destinations` | Add destination |
| DELETE | `/api/trips/:id/destinations/:destId` | Remove destination |
| POST | `/api/trips/:id/destinations/:destId/accommodations` | Add stay |
| DELETE | `/api/trips/:id/destinations/:destId/accommodations/:accId` | Remove stay |
| POST | `/api/trips/:id/destinations/:destId/activities` | Add activity |
| DELETE | `/api/trips/:id/destinations/:destId/activities/:actId` | Remove activity |

---

## 🛠 Common issues & fixes

| Symptom | Cause | Fix |
|---|---|---|
| `MongoDB connection failed: ECONNREFUSED` | MongoDB service is not running | Start it (Step 2) |
| `EADDRINUSE: port 5000` | Another app is using port 5000 | Change `PORT=5001` in `.env`, then re-open `http://localhost:5001` |
| Page loads but data doesn't save | You opened `index.html` via `file://` | Open via `http://localhost:5000` instead |
| `'node' is not recognized` | Node.js not installed or not in PATH | Reinstall Node.js from nodejs.org and restart terminal |
| `'npm install'` errors about Python / build tools | Network or permission issue | Run terminal as administrator and retry |

---

## 🎨 Features

- 🌗 **Dark / Light mode** — choice persists across reloads
- 🎯 **Animated hero** with floating cards & spinning globe
- 📱 **Fully responsive** — mobile menu, fluid grid
- ✨ **Hover effects** on every card & button
- 🧩 **Modular code** — vanilla JS, no build step
- 💾 **Persistent storage** in MongoDB
- 🔍 **MongoDB Compass-friendly** schema

---

Made with ♥ for travelers.
