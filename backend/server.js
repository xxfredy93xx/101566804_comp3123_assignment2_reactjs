require("dotenv").config()

const express = require("express")
const mongoose = require("mongoose")
const helmet = require("helmet")
const fs = require("fs")
const path = require("path")
const cors = require("cors")

const employeeRoutes = require("./routes/employee")
const userRoutes = require("./routes/user")
const errorHandler = require("./middleware/errorHandler")

const app = express()
const SERVER_PORT = process.env.PORT || 3001
const isVercel = process.env.VERCEL === "1"
const logsFolder = path.join(__dirname, "logs")

let databaseConnection

function connectDatabase() {
    if (!databaseConnection) {
        databaseConnection = mongoose.connect(process.env.MONGODB_URI)
            .catch((err) => {
                databaseConnection = undefined
                throw err
            })
    }

    return databaseConnection
}

if (!isVercel) {
    fs.mkdirSync(logsFolder, { recursive: true })
}

app.use((req, res, next) => {
    const start = Date.now()

    res.on("finish", () => {
        const log = `${new Date().toISOString()} ${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms\n`

        if (isVercel) {
            console.log(log.trimEnd())
            return
        }

        fs.appendFile(path.join(logsFolder, "requests.log"), log, (err) => {
            if (err) console.error("Request logging failed:", err.message)
        })
    })

    next()
})

app.use(helmet())
app.use(cors({
    origin: process.env.CORS_ORIGIN || process.env.FRONTEND_ORIGIN || "http://localhost:5173"
}))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use(async (req, res, next) => {
    try {
        await connectDatabase()
    } catch (err) {
        console.error("MongoDB connection failed:", err.message)
        return res.status(503).json({ message: "Database unavailable" })
    }

    next()
})

app.use("/api/v1/emp", employeeRoutes)
app.use("/api/v1/user", userRoutes)

app.get("/health", (req, res) => {
    res.status(200).json({ status: "OK" })
})

app.get("/", (req, res) => {
    res.send("<h1>COMP3123 Assignment 2 - Employee Management API</h1>")
})

app.use(errorHandler)

module.exports = app

if (!isVercel && require.main === module) {
    connectDatabase()
        .then(() => {
            console.log("Connected to MongoDB Atlas")

            app.listen(SERVER_PORT, () => {
                console.log(`Server running at http://localhost:${SERVER_PORT}/`)
            })
        })
        .catch((err) => {
            console.error("MongoDB connection failed:", err.message)
            process.exitCode = 1
        })
}