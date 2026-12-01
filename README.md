# CoopServe — Full-stack local services marketplace

Responsive website for customers to find local professionals, request service bookings, and for workers to register their services. Includes a React UI and Express/MongoDB API.

## Tech stack
- Frontend: React 18, Vite, React Router, React Leaflet/OpenStreetMap, Lucide icons, CSS
- Backend: Node.js, Express, JWT authentication, bcrypt
- Database: MongoDB / MongoDB Atlas via Mongoose

## Prerequisites
Install Node.js LTS (includes npm), VS Code, and (optional but needed for persistent data) a MongoDB Atlas account.

## Run locally
1. Extract this ZIP and open the `CoopServe` folder in VS Code.
2. Open a terminal in the project root and run:
   ```bash
   npm install
   npm install --prefix server
   npm install --prefix client
   ```
3. Configure the backend:
   - Copy `server/.env.example` to `server/.env`.
   - Replace `MONGODB_URI` with your Atlas connection string.
   - Set a long random `JWT_SECRET`.
4. Start both services from the project root:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:5173`.

The API runs at `http://localhost:5000`. Health check: `http://localhost:5000/api/health`.

## Deploy on Render
1. Push this repository to GitHub and create a MongoDB Atlas database.
2. In Render, choose **New → Blueprint** and select the repository. Render reads `render.yaml` to build the client and run the API as one web service.
3. When prompted, set `MONGODB_URI` to the Atlas connection string. Render generates `JWT_SECRET` automatically.
4. Ensure the Atlas network access list permits connections from the Render service, then deploy. Open the Render service URL; check `/api/health` to confirm the API and database connection.

The frontend and API share the same Render URL. The service uses Render's `PORT` automatically. Keep the database URI and signing secret in Render environment variables; do not commit them to the repository.

## Features included
- Home page, responsive navigation, service categories and featured professionals
- Search and filter the worker directory, choose a map location, and find pinned workers within 15 km
- Worker profile and booking request form
- Customer can pin or share their current location with explicit consent when booking; only that customer and the assigned worker see it, with a map and directions link in their dashboards
- Registration/login with customer or worker role
- JWT-protected booking API with worker acceptance/completion and customer-visible booking status
- Worker application form
- Worker photo URLs with distinct default photos for profiles without a custom photo; workers can set their own image URL when editing their profile
- Admin dashboard for reviewing and approving worker applications
- Demo worker cards shown when API/database is unavailable; browsing the directory is possible without sign-in

## MongoDB setup (quick)
1. Create a free cluster in MongoDB Atlas.
2. In Atlas Database Access, create a database username and password.
3. In Network Access, add your current IP address for development.
4. Click Connect → Drivers → copy the connection string.
5. Replace username/password and database name in `server/.env`.
6. Restart the server. The health endpoint should show `database: connected`.

## Notes
- Demo worker profiles are frontend sample content; they are not automatically written to MongoDB.
- To book or use account features, the API must be running and MongoDB connected.
- The `/admin` dashboard and `/api/admin/*` endpoints require an account with the `admin` role. Create an account through the app, then promote that account in MongoDB Atlas: open the `users` collection in the `CoopServe` database and change only that account's `role` field to `admin`. Sign in again; the Admin link appears in the navigation. New worker applications appear as pending in `/admin`; selecting **Approve** makes the worker visible in the public directory.
- To submit a worker profile, first register and sign in with a worker account. Enter the same account email on `/worker-join`; the profile is saved to MongoDB and linked to that account. The worker can view its details and review status on the dashboard after signing in. The profile remains hidden from the public directory until an admin approves it.
- When a customer books a worker, the request appears in that worker's dashboard. The assigned worker can accept or reject a pending request, and mark an accepted request complete; customers see the updated status and worker/request details in their dashboard. Only the assigned worker can accept, reject, or complete a booking.
- A booking can be submitted only after the customer selects or pins a location and checks the location-sharing consent box. The exact coordinates are returned only to the customer and assigned worker; admin booking statistics omit them. Workers can open the pinned location in Google Maps for directions. Browser location access requires permission; if it is denied, the customer can choose a point on the map.
- Workers must pin their service location on the map in `/worker-join` for nearby search to include them. Customers can click the map or use their device location on `/workers`; the search shows approved workers within 15 km. Existing profiles need a map pin added by the worker before they can appear in nearby results. Map tiles are provided by OpenStreetMap.
- Add your own terms, privacy policy, phone verification, payments, and production security review before real launch.
