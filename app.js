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

const { CreateJob, GetJobs, GetJob, UpdateJob, DeleteJob } = require("./handlers/JobHandler");

const {
    CreateApplication, GetApplications, GetApplication, UpdateApplication, DeleteApplication,
    AcceptApplication, RejectApplication, CreateOffer,
    GetApplicationOverview, getMonthlyStats
} = require("./handlers/AppHandler");

const {
    GetMentors, GetMentor, UpdateMentor, DeleteMentor,
    GetStartups, GetStartup, UpdateStartup, DeleteStartup
} = require("./handlers/AccountHandler");

// App Setup
const app = express();
app.use(express.json());
app.use(cors());
app.use("/uploads", express.static("uploads"));

// app.use((req, res, next) => {
//     console.log("METHOD:", req.method);
//     console.log("URL:", req.url);
//     console.log("AUTH HEADER:", req.headers.authorization);
//     next();
// }); // debugging for "No auth token found" when changing profile picture in My Stats
    // Also terminal prints: TypeError: cannot destructure property password of req.body 
    // as it is undefied at UpdateMentor (Topbar.jsx is sending this)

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

// Jobs Handling
app.post("/jobs", CreateJob);
app.get("/jobs", GetJobs);
app.get("/jobs/:id", GetJob);
app.patch("/jobs/:id", UpdateJob);
app.delete("/jobs/:id", DeleteJob);

// Applications Handling
app.post("/applications", CreateApplication);
app.get("/applications", GetApplications);
app.get("/applications/:id", GetApplication);
app.patch("/applications/:id", UpdateApplication);
app.delete("/applications/:id", DeleteApplication);

app.patch("/applications/:id/accept", AcceptApplication); // Accept/Reject Mentor Application to Company (Company/Startup Decision)
app.patch("/applications/:id/reject", RejectApplication);

app.post("/applications/:id/offer", CreateOffer); // CompanyToMentor

// Quick Overview for Applications
app.get("/applications/stats/overview", GetApplicationOverview);
app.get("/applications/stats/monthly", getMonthlyStats);

// Accounts Handling
// Mentors (create is in /auth/register)
app.get("/mentors", GetMentors);
app.get("/mentors/:id", GetMentor);
app.patch(
    "/mentors/:id",
    fileUpload({ limits: { fileSize: 10 * 1024 * 1024 } }),
    UpdateMentor
);
app.delete("/mentors/:id", DeleteMentor);

// Startups (create is in /auth/register)
app.get("/startups", GetStartups);
app.get("/startups/:id", GetStartup);
app.patch("/startups/:id", UpdateStartup);
app.delete("/startups/:id", DeleteStartup);


// Open Server
app.listen(getSection("port"), () => 
    console.log(`Server opened at port ${getSection("port")}`)
);


// Test Mentor account credentials:
// Email: testmentor@gmail.com
// Password: mentor2!
// Mentor Name: Mentor Mentoski
// Startup Name: TestStartup22