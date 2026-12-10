const { validateAccount } = require("../helpers/validateFunc");
const { applicationCreate } = require("../pkg/applications/validation");

const {
    createApplication, getAllApplications, getApplicationById, updateApplication, deleteApplication, findApplicationById,
    getAssignedCount, getAppliedCount, getFinishedCount, getMonthlyApplicationStats, getMonthlyFinishedStats,
    getStartupJobCounts, findActiveMentorApplication,
} = require("../pkg/applications/application");

const { getJobById, createJob, getJobsCount, getMonthlyJobCounts } = require("../pkg/jobs/job");
const { findUserById, addJobToMentor, setAcceptedJobStatus, countMentors } = require("../pkg/users/user");
const { findStartupByUserId, addJobToStartup, findStartupById } = require("../pkg/startups/startup");


const CreateApplication = async (req, res) => {
    try {
        await validateAccount(req.body, applicationCreate);

        // JobId = job offer
        // mentorId = mentor who applies to the job
        // companyId = startup who holds the jobs offer
        const { jobId, mentorId, companyId } = req.body;

        // Error handling (check if exists)
        const job = await getJobById(jobId);
        if (!job)
            return res.status(404).json({ message: "Job not found!" });

        const mentor = await findUserById(mentorId);
        if (!mentor || mentor.role !== "mentor")
            return res.status(404).json({ message: "Mentor not found!" });

        const startup = await findStartupById(companyId);
        if (!startup)
            return res.status(404).json({ message: "Startup not found!" });

        // check if mentor already applied once
        const alreadyApplied = await findActiveMentorApplication(mentorId, jobId);
        if (alreadyApplied)
            return res.status(400).json({ message: "You've already applied for this job!" });

        // check if mentor already has the job
        const alreadyHasJob = mentor.acceptedJobs.some(
            item => String(item.job) === String(jobId)
        );
        if (alreadyHasJob)
            return res.status(400).json({ message: "You already have this job!" });

        const appData = { ...req.body, companyId: startup._id };
        if (appData.applicationType === "mentorToCompany")
            appData.appliedAt = new Date(); // creates a timestamp when the mentor applied for the job

        const newApplication = await createApplication(appData); // req.body prior
        return res.status(201).json(newApplication); // 201 = pending (pending by default)
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
}

const GetApplications = async (req, res) => {
    try {
        const allApplications = await getAllApplications();
        return res.status(200).json(allApplications);
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
};

const GetApplication = async (req, res) => {
    try {
        const application = await getApplicationById(req.params.id);
        if (!application)
            return res.status(404).json({ message: "Application not found!" });
        return res.status(200).json(application);
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
};

const UpdateApplication = async (req, res) => {
    try {
        const application = await updateApplication(req.params.id, req.body);
        if (!application)
            return res.status(404).json({ message: "Application not found!" });

        return res.status(200).json(application);
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
}

const DeleteApplication = async (req, res) => {
    try {
        const application = await deleteApplication(req.params.id);
        if (!application)
            return res.status(404).json({ message: "Application not found!" });

        return res.status(200).json({ message: "Application deleted!" });
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
}

const AcceptApplication = async (req, res) => {
    try {
        const application = await findApplicationById(req.params.id);
        if (!application)
            return res.status(404).json({ message: "Application not found!" });

        // a startup answers mentor applications, a mentor answers startup offers
        if (application.applicationType === "mentorToCompany" && req.auth.role !== "startup")
            return res.status(403).json({ message: "Only a startup can respond to this application!" });

        if (application.applicationType === "companyToMentor" && req.auth.role !== "mentor")
            return res.status(403).json({ message: "Only a mentor can respond to this application!" });

        if (application.status !== "pending")
            return res.status(400).json({ message: "Application is not pending!" });

        let newStatus;
        if (application.applicationType === "mentorToCompany")
            newStatus = "accepted";
        else
            newStatus = "assigned";

        const updated = await updateApplication(application._id, { 
            status: newStatus, 
            assignedAt: new Date() 
        });
        await addJobToMentor(application.mentorId, application.jobId);

        return res.status(200).json(updated);
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
}

const RejectApplication = async (req, res) => {
    try {
        const application = await findApplicationById(req.params.id);
        if (!application)
            return res.status(404).json({ message: "Application not found!" });

        if (application.applicationType === "mentorToCompany" && req.auth.role !== "startup")
            return res.status(403).json({ message: "Only a startup can respond to this application!" });

        if (application.applicationType === "companyToMentor" && req.auth.role !== "mentor")
            return res.status(403).json({ message: "Only a mentor can respond to this application!" });

        if (application.status !== "pending")
            return res.status(400).json({ message: "Application is not pending!" });

        const updated = await updateApplication(application._id, {
            status: "rejected",
            acceptedStatus: "rejected"
        });

        return res.status(200).json(updated);
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
}

const CreateOffer = async (req, res) => {
    try {
        if (req.auth.role !== "startup")
            return res.status(403).json({ message: "Only a startup can send offers!" });

        const mentorId = req.params.id;
        const { jobId, title, description, skillsRequired, status } = req.body; // companyId was here previously

        if (!mentorId)
            return res.status(400).json({ message: "mentorId is required!" });

        const mentor = await findUserById(mentorId);
        if (!mentor || mentor.role !== "mentor")
            return res.status(404).json({ message: "Mentor not found!" });

        const startup = await findStartupByUserId(req.auth._id); // previously was companyId
        if (!startup)
            return res.status(404).json({ message: "Startup not found!" });

        const companyId = startup._id;

        let job;
        if (jobId) {
            job = await getJobById(jobId);
            if (!job)
                return res.status(404).json({ message: "Job not found!" });

            if (String(job.companyId._id) !== String(companyId))
                return res.status(403).json({ message: "This job doesn't belong to you!" });
        } else {
            if (!title || !description)
                return res.status(400).json({ message: "Send a jobId, title or description!" });

            job = await createJob({
                companyId,
                title,
                description,
                skillsRequired,
                status: status || "Direct"
            });
            await addJobToStartup(companyId, job._id);
        }

        const application = await createApplication({
            jobId: job._id,
            mentorId,
            companyId,
            applicationType: "companyToMentor" 
            // status is default to pending
        })

        return res.status(201).json(application);
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
};

const FinishApplication = async (req, res) => { // Mark job as done
    try {
        const application = await findApplicationById(req.params.id);
        if (!application)
            return res.status(404).json({ message: "Application not found!" });

        if (req.auth.role !== "mentor")
            return res.status(403).json({ message: "Only a mentor can mark a job as done!" });

        if (String(application.mentorId) !== String(req.auth._id))
            return res.status(403).json({ message: "This job isn't assigned to you!" });

        if (!["accepted", "assigned"].includes(application.status))
            return res.status(400).json({ message: "Application isn't assigned" });

        if (application.acceptedStatus === "done")
            return res.status(400).json({ message: "Job is already finished!" });

        const updated = await updateApplication(application._id, {
            acceptedStatus: "done",
            finishedAt: new Date()
        });
        await setAcceptedJobStatus(application.mentorId, application.jobId, "done");
        return res.status(200).json(updated);
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
} 


// For Quick Overview:
const GetApplicationOverview = async (req, res) => {
    try {
        const mentorId = req.auth._id;

        // wait for all to be finished before moving on
        const [totalJobs, assigned, applied, finished] = await Promise.all([
            getJobsCount(),
            getAssignedCount(mentorId),
            getAppliedCount(mentorId),
            getFinishedCount(mentorId),
        ]);

        return res.status(200).json({ totalJobs, assigned, applied, finished });
        // This(^) returns something like [11, 5, 2, 1], which are equivalent
        // to: totalJobs = 11, assigned = 5... which we can use in the frontend
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
};

const getMonthlyStats = async (req, res) => {
    try {
        const { type } = req.query;

        let data;
        if (req.auth.role === 'startup') 
            data = await getMonthlyFinishedStats(req.auth._id); // _id = startup ID
        else if (type === 'total') // these 2 are for mentors
            data = await getMonthlyJobCounts();
        else {
            data = await getMonthlyApplicationStats(req.auth._id, type);
            if (!data)
                return res.status(400).json({ message: "Invalid type. Use  total/assigned/finished" })
        }

        return res.status(200).json(data);
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
}

const getStartupMonthlyStats = async (req, res) => {
    try {
        const stats = await getMonthlyFinishedStats(req.params.id);
        return res.status(200).json(stats);
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
}

// this function shows the startup's overview for jobs per mentor PER MONTH
// so that's why sometimes you see 0 in the Quick Overview, it's not a bug. But check the graphs for this
const GetStartupOverview = async (req, res) => {
    try {
        const monthAgo = new Date();
        monthAgo.setMonth(monthAgo.getMonth() - 1); // set the months in a year

        const [totalMentors, jobCounts] = await Promise.all([
            countMentors(), // show all mentors in total
            getStartupJobCounts(req.params.id, monthAgo)
        ]); // wait for all to be finished before proceeding 

        return res.status(200).json({ totalMentors, ...jobCounts})
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
}


module.exports = {
    CreateApplication, GetApplications, GetApplication, UpdateApplication, DeleteApplication,
    AcceptApplication, RejectApplication, CreateOffer,
    GetApplicationOverview, getMonthlyStats, FinishApplication,
    getStartupMonthlyStats, GetStartupOverview,
};