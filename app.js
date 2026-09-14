// Node Dependencies
const express = require("express");
const { expressjwt: jwt } = require("express-jwt");
const cors = require("cors");
const fileUpload = require("express-fileupload");

// Personal Dependencies
const connectToDB = require("./pkg/db/db");
connectToDB(); // now it will execute on each start of app.js

const { getSection } = require("./pkg/config/index");

const { Register, Login, forgotPassword } = require("./handlers/AuthHandler");

// App Setup
const app = express();
app.use(express.json());
app.use(cors());
app.use(
    jwt({
        secret: getSection("jwt_secret"),
        algorithms: ["HS256"]
    }).unless({
        path: ["/auth/register", "/auth/login", "/auth/forgot-password"]
    })
);

// Auth Handling (Mentor/Startup creation is done in /auth/register in the handler)
app.post(
    "/auth/register", 
    fileUpload({ limits: { fileSize: 10 * 1024 * 1024 }}),
    Register
);
app.post("/auth/login", Login);
app.post("/auth/forgot-password", forgotPassword);


// Open Server
app.listen(getSection("port"), () => 
    console.log(`Server opened at port ${getSection("port")}`)
);