const express = require("express");
const cors = require("cors");
require("dotenv").config();

const pool = require("./config/db");
const authRoutes = require("./routes/auth");
const timetableRoutes = require("./routes/timetable");  

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());


app.use("/api/auth", authRoutes);
app.use("/api/timetable", timetableRoutes);

app.get("/", (req, res,)=>{
    res.json({message:"Timetable API is Running"})
});

async function initializeDatabase(){
    try {
         await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id        SERIAL PRIMARY KEY,
        name      VARCHAR(100)        NOT NULL,
        email     VARCHAR(255) UNIQUE NOT NULL,
        password  VARCHAR(255)        NOT NULL,
        role      VARCHAR(20)         NOT NULL CHECK (role IN ('student', 'teacher')),
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);
 
    // Timetable table - stores each subject entry
    await pool.query(`
      CREATE TABLE IF NOT EXISTS timetable (
        id           SERIAL PRIMARY KEY,
        user_id      INTEGER REFERENCES users(id) ON DELETE CASCADE,
        day          VARCHAR(20) NOT NULL CHECK (day IN ('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday')),
        subject_name VARCHAR(100) NOT NULL,
        start_time   TIME         NOT NULL,
        end_time     TIME         NOT NULL,
        room         VARCHAR(50),
        teacher_name VARCHAR(100),
        created_at   TIMESTAMP DEFAULT NOW()
      )
    `);
   console.log("Database table is ready");
    } catch (err){
        console.error("Databse initialization failed", err.message);
        process.exit(1);
    }
}

initializeDatabase().then(()=>{
    app.listen(PORT,()=>{
      console.log(`Server running on http://localhost:${PORT}`);
      console.log(`API available at http://localhost:${PORT}/api`)
    })
})