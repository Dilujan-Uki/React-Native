import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

import pool from "./config/db.js";
import authRoutes from "./routes/auth.js";
import timetableRoutes from "./routes/timetable.js";

const app  = express();
const PORT = process.env.PORT ?? 3000;

// Middleware

app.use(cors());
app.use(express.json());

// Routes

app.use("/api/auth",      authRoutes);
app.use("/api/timetable", timetableRoutes);

app.get("/", (_req, res) => {
  res.json({ message: " Timetable API is running!" });
});

// Auto-create tables on startup

const initializeDatabase = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id         SERIAL PRIMARY KEY,
      name       VARCHAR(100)        NOT NULL,
      email      VARCHAR(255) UNIQUE NOT NULL,
      password   VARCHAR(255)        NOT NULL,
      role       VARCHAR(20)         NOT NULL CHECK (role IN ('student', 'teacher')),
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS timetable (
      id           SERIAL PRIMARY KEY,
      user_id      INTEGER REFERENCES users(id) ON DELETE CASCADE,
      day          VARCHAR(20)  NOT NULL CHECK (day IN ('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday')),
      subject_name VARCHAR(100) NOT NULL,
      start_time   TIME         NOT NULL,
      end_time     TIME         NOT NULL,
      room         VARCHAR(50),
      teacher_name VARCHAR(100),
      created_at   TIMESTAMP DEFAULT NOW()
    )
  `);

  console.log(" Database tables ready!");
};

// Start server
const startServer = async () => {
  try {
    console.log("[DB] Initializing database...");
    await initializeDatabase();
    
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`[Server] Timetable API running on port ${PORT}`);
      console.log(`[Server] Local access: http://localhost:${PORT}`);
      console.log(`[Server] Network access: http://0.0.0.0:${PORT}`);
      console.log(`[Server] Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (err) {
    console.error("[Fatal] Failed to start server:", err.message);
    process.exit(1);
  }
};

startServer();