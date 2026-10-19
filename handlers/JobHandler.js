const { validateAccount } = require("../helpers/validateFunc");
const { jobCreate } = require("../pkg/jobs/validation");

const {
    createJob, getAllJobs, getJobById, updateJob, deleteJob,
    getJobsByCompanyId,
} = require("../pkg/jobs/job");

const {
    findStartupByUserId, addJobToStartup, removeJobFromStartup, findStartupById
} = require("../pkg/startups/startup");

const { getTakenJobIds } = require("../pkg/applications/application");


const CreateJob = async (req, res) => {
    try {
        await validateAccount(req.body, jobCreate);

        const startup = await findStartupById(req.body.companyId);
        if (!startup)
            return res.status(404).json({ message: "Startup not found!" })

        // if successful, create a new job and add it to the startup which is logged in
        const newJob = await createJob(req.body);
        await addJobToStartup(newJob.companyId, newJob._id);

        return res.status(200).json(newJob);
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
}

const GetJobs = async (req, res) => {
    try {
        const filter = {}; // blank object that is filled if the URL has a query, if empty, still gets find({}) results (all jobs) 
        if (req.query.status) filter.status = req.query.status; // for status
        if (req.query.skill) filter.skillsRequired = req.query.skill; // for skill instead of category

        const jobs = await getAllJobs(filter);
        return res.status(200).json(jobs);
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
}

const GetJob = async (req, res) => {
    try {
        const job = await getJobById(req.params.id);

        if (!job)
            return res.status(404).json({ message: "Job not found!" });

        return res.status(200).json(job);
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
}

const UpdateJob = async (req, res) => {
    try {
        const job = await updateJob(req.params.id, req.body);
        
        if (!job) 
            return res.status(404).json({ message: "Job not found!" });

        return res.status(200).json(job);
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
}

const DeleteJob = async (req, res) => {
    try {
        const job = await deleteJob(req.params.id); // delete the job post

        if (!job) 
            return res.status(404).json({ message: "Job not found!" });

        await removeJobFromStartup(job.companyId, job._id); // remove it from the startup too
        return res.status(200).json({ message: "Job deleted!" });
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
}

const GetAllStartupJobs = async (req, res) => {
    try {
        if (req.auth.role !== 'startup')
            return res.status(403).json({ message: "Not allowed!" });

        const jobs = await getJobsByCompanyId(req.params.companyId);
        return res.status(200).json(jobs);
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
}

const GetMyJobs = async (req, res) => {
    try {
        if (req.auth.role !== 'startup')
            return res.status(403).json({ message: "Not allowed!" });

        const startup = await findStartupByUserId(req.auth._id);
        if (!startup)
            return res.status(404).json({ message: "Startup not found!" });

        const jobs = await getJobsByCompanyId(startup._id);
        return res.status(200).json(jobs);
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
}

module.exports = { CreateJob, GetJobs, GetJob, UpdateJob, DeleteJob, 
    GetAllStartupJobs, GetMyJobs, };