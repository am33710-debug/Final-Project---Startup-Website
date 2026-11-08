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

const { CreateJob, GetJobs, GetJob, UpdateJob, DeleteJob, 
    GetAllStartupJobs, GetMyJobs, } = require("./handlers/JobHandler");

const {
    CreateApplication, GetApplications, GetApplication, UpdateApplication, DeleteApplication,
    AcceptApplication, RejectApplication, CreateOffer,
    GetApplicationOverview, getMonthlyStats, FinishApplication,
    getStartupMonthlyStats, GetStartupOverview
} = require("./handlers/AppHandler");

const {
    GetMentors, GetMentor, UpdateMentor, DeleteMentor, GetMentorJobs,
    GetStartups, GetStartup, UpdateStartup, DeleteStartup,
    GetMentorOffers, GetMentorApplied, GetStartupJobs, GetBestMentors,
} = require("./handlers/AccountHandler");

const { handleChatRequest, handleChatMentors, handleChatJobs, generateAIDescription } = require("./handlers/AiHandler"); // AI Services Handler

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
// }); // debugging for "No auth token found" error specifically 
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
app.get("/jobs/startup/:companyId", GetAllStartupJobs); // GET all jobs - adequate to new conditions (GetJobs isn't adequate)
app.get("/jobs/mine", GetMyJobs); // GET all jobs for offer job button dropdown menu in View Mentor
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

app.patch("/applications/:id/finish", FinishApplication); // Mark a job as done

app.post("/applications/:id/offer", CreateOffer); // CompanyToMentor

// Quick Overview for Applications (mentor-side)
app.get("/applications/stats/overview", GetApplicationOverview);
app.get("/applications/stats/monthly", getMonthlyStats);

// Accounts Handling
// Mentors (create is in /auth/register)
app.get("/mentors", GetMentors);
app.get("/mentors/best", GetBestMentors); // GET 3 best mentors by amount of jobs done
app.get("/mentors/:id", GetMentor);
app.get("/mentors/jobs/:id", GetMentorJobs); // GET all accepted jobs for a mentor
app.get("/mentors/offers/:id", GetMentorOffers); // GET all companyToMentor applications
app.get("/mentors/applied/:id", GetMentorApplied); // GET all mentorToCompany applications
app.patch(
    "/mentors/:id",
    fileUpload({ limits: { fileSize: 10 * 1024 * 1024 } }),
    UpdateMentor
);
app.delete("/mentors/:id", DeleteMentor);

// Startups (create is in /auth/register)
app.get("/startups", GetStartups);
app.get("/startups/:id", GetStartup);
app.get("/startups/jobs/:id", GetStartupJobs); // GET all jobs
app.get("/startups/stats/monthly/:id", getStartupMonthlyStats); // GET all finished jobs for a startup
app.get("/startups/stats/overview/:id", GetStartupOverview);
app.patch(
    "/startups/:id",
    fileUpload({ limits: { fileSize: 10 * 1024 * 1024 } }), 
    UpdateStartup);
app.delete("/startups/:id", DeleteStartup);

// AI Assistants
//app.post("/api/ai/test", handleChatRequest); // testing the API
app.post("/ai/chat/jobs", handleChatJobs); // jobs because AI shows jobs to mentors
app.post("/ai/chat/mentors", handleChatMentors); // mentors because AI shows mentors to startups
app.post("/ai/chat/job-description", generateAIDescription); // generate ai description for a new job (startups only)

// Open Server
app.listen(getSection("port"), () => 
    console.log(`Server opened at port ${getSection("port")}`)
);

// Test Mentor account credentials:
// Email: testmentor@gmail.com
// Password: mentor2!
// Mentor Name: Mentor Mentoski
// Startup Name: TestStartup22

// Test Startup account credentials:
// Email: teststartup@gmail.com
// Password: startup2!
// Startup Name: StartupTest
// Legal Name: LegalTest
// Business Name: BusinessTest

// Test Mentor2 account credentials:
// Email: testdario@gmail.com
// Password: ddario1!
// Mentor Name: Dario Pavlovski

// Test Startup2 account credentials:
// Email: teststartup4@gmail.com
// Password: startup4!
// Startup Name: StartupTest4

// NOTES for fixing/polishing: (main things, rest is polishing)
// * - Sidebar functionality (close/open, animations...) - Not necessary? As there would be a lot of blank space + isn't suitable for such a website design as this is
// * - Explore further Data&AI/Cloud solutions to add to this website - Caching, Load Balancer, Prevent SQL Injection, CI/CD, AI...