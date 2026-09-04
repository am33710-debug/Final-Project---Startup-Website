// Node Dependencies
const express = require("express");
const { expressjwt: jwt } = require("express-jwt");
const cors = require("cors");

// Personal Dependencies
const connectToDB = require("./pkg/db/db");
connectToDB(); // now it will execute on each start of app.js

const { getSection } = require("./pkg/config/index");

const { Register, Login } = require("./handlers/AuthHandler");

// App Setup
const app = express();
app.use(express.json());
app.use(cors());
app.use(
    jwt({
        secret: getSection("jwt_secret"),
        algorithms: ["HS256"]
    }).unless({
        path: ["/auth/register", "/auth/login"]
    })
);

// Auth Handling
app.post("/auth/register", Register);
app.post("/auth/login", Login);

// Open Server
app.listen(getSection("port"), () => 
    console.log(`Server opened at port ${getSection("port")}`)
);