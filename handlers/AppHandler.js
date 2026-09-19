const { validateAccount } = require("../helpers/validateFunc");
const { applicationCreate } = require("../pkg/applications/validation");

const {
    createApplication, getAllApplications, getApplicationById, updateApplication, deleteApplication, findApplicationById
} = require("../pkg/applications/application");

const { getJobById, createJob } = require("../pkg/jobs/job");
const { findUserById, addJobToMentor } = require("../pkg/users/user");
const { findStartupById, addJobToStartup } = require("../pkg/startups/startup");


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

        const newApplication = await createApplication(req.body);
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

        const updated = await updateApplication(application._id, { status: newStatus });
        await addJobToMentor(application.mentorId, application.JobId);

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
            return res.status(403).json({ message: "Only a startup can send offers!" })

        const { mentorId, companyId, JobId, title, description, skillsRequired, status } = req.body;

        if (!mentorId || !companyId)
            return res.status(400).json({ message: "mentorId and companyId are required!" });

        const mentor = await findUserById(mentorId);
        if (!mentor || mentor.role !== "mentor")
            return res.status(404).json({ message: "Mentor not found!" });

        const startup = await findStartupById(companyId);
        if (!startup)
            return res.status(404).json({ message: "Startup not found!" });

        let job;
        if (jobId) {
            job = await getJobById(jobId);
            if (!job)
                return res.status(404).json({ message: "Job not found!" });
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
}


module.exports = {
    CreateApplication, GetApplications, GetApplication, UpdateApplication, DeleteApplication,
    AcceptApplication, RejectApplication, CreateOffer
};