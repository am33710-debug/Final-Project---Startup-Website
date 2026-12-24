const mongoose = require("mongoose");


const applicationSchema = mongoose.Schema({
    jobId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Job",
        required: true
    },
    mentorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    companyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Startup",
        required: true
    },
    applicationType: {
        type: String,
        enum: ["mentorToCompany", "companyToMentor"],
        required: true
    },
    status: {
        type: String,
        enum: ["pending", "accepted", "assigned", "rejected"], // assigned should be removed from here? (belongs in acceptedStatus -> assigned = in progress)
        default: "pending"
    },
    acceptedStatus: {
        type: String,
        enum: ["done", "rejected", "in progress"],
        default: "in progress"
    },
    appliedAt: {
        type: Date
    },
    assignedAt: {
        type: Date
    },
    finishedAt: {
        type: Date
    }
}, { timestamps: true });

const Application = mongoose.model("Application", applicationSchema, "applications");


// CRUD
const populateAll = (query) =>
    query
        .populate("jobId", "title description skillsRequired status")
        .populate("mentorId", "username avatar skills")
        .populate("companyId", "startupName logo");
// (^) - helper function which returns the named fields (to the right)
//       instead the one on the left

const createApplication = async (data) => {
    const newApplication = new Application(data);
    return await newApplication.save();
};

const getAllApplications = async () => {
    return await populateAll(Application.find());
};

const getApplicationById = async (_id) => {
    return await populateAll(Application.findById(_id));
};

const getMentorApplications = async (mentorId, applicationType, status="pending") => {
    return await Application.find({ mentorId, applicationType, status })
        .populate("jobId"); // we return the entire Job document
}

const updateApplication = async (_id, data) => {
    return await Application.findByIdAndUpdate(_id, data, { new: true, runValidators: true });
};

const deleteApplication = async (_id) => {
    return await Application.findByIdAndDelete(_id);
};

const findApplicationById = async (_id) => {
    return await Application.findById(_id);
};

const findActiveMentorApplication = async (mentorId, jobId) => {
    return await Application.findOne({
        mentorId,
        jobId,
        applicationType: "mentorToCompany",
        status: { $in: ["pending", "accepted"] }
    });
}

const findApplicationByMentorAndJob = async (mentorId, jobId) => {
    return await Application.findOne({ mentorId, jobId });
}


// For Quick Overview: (mentor side)
const getAssignedCount = async (mentorId) => { // mentorId comes from req.auth.id
    return await Application.countDocuments({
        mentorId,
        status: { $in: ["accepted", "assigned"] }
    });
};

const getAppliedCount = async (mentorId) => {
    return await Application.countDocuments({
        mentorId,
        applicationType: "mentorToCompany"
    });
};

const getFinishedCount = async (mentorId) => {
    return await Application.countDocuments({
        mentorId,
        acceptedStatus: "done"
    });
};

// For Quick Overview: (startup side)
const getStartupJobs = async (companyId) => {
    const applications = await Application.find({
        companyId,
        status: { $in: ["accepted", "assigned", "rejected"] }
    }).populate("jobId");

    return applications.map(app => {
        let status = "in_progress";
        if (app.status === 'rejected') status = "rejected";
        else if (app.acceptedStatus === 'done') status = "done";

        return { _id: app._id, job: app.jobId, status};
    });
}

// Global variable for the Graph to display per month
const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const getMonthlyApplicationStats = async (mentorId, type) => {
    const types = {
        assigned: "assignedAt", // type = assigned -> look for assignedAt
        applied: "appliedAt",
        finished: "finishedAt"
    };

    const typeField = types[type];
    if (!typeField) return null; // return null if the type isn't found in filters object

    // The query which will search in MongoDB 
    const query = {
        mentorId: new mongoose.Types.ObjectId(mentorId) // mentorId is a string -> convert to Mongo ObjectId
    };
    
    // This is for a year change, the jobs done in 2026 won't be displayed in 2027, also there are checks
    // for if the type exists and is it null
    const year = new Date().getUTCFullYear();
    query[typeField] = {
        $gte: new Date(Date.UTC(year, 0, 1)),
        $lt: new Date(Date.UTC(year + 1, 0, 1))
    };

    // depending on the type, in the query object add that specific filter 
    // to filter in the DB for
    if (type === "assigned") {
        query.status = { $in: ["accepted", "assigned"] }
        query.acceptedStatus = { $ne: "done" }
    }
    if (type === "applied") {
        query.status = "pending";
        query.applicationType = "mentorToCompany";
    }
    if (type === "finished") {
        query.status = { $in: ["accepted", "assigned"] }
        query.acceptedStatus = "done";
    }

    const results = await Application.aggregate([
        { $match: query }, // filter through the query we made previously
        { $group: { // group by:
            _id: { $month: `$${typeField}`}, // finishedAt, createdAt... is here
            count: { $sum: 1 } // increase by 1
        }}
    ]);

    // Make the returning results:
    // month: Jan, count(jobs): 3
    // instead of: month: 0, count(jobs): 3
    return months.map((name, index) => {
        const found = results.find(r => r._id === index + 1);
        return { month: name, count: found ? found.count: 0};
    });
};

const getMonthlyFinishedStats = async (companyId) => {
    const results = await Application.aggregate([
        { $match: {
            companyId: new mongoose.Types.ObjectId(companyId),
            acceptedStatus: "done",
            finishedAt: { $ne: null }
        }},
        { $group: { _id: { $month: "$finishedAt" }, count: { $sum: 1} } }
    ]);

    return months.map((name, index) => {
        const found = results.find(r => r._id === index + 1);
        return { month: name, count: found ? found.count : 0};
    });
}

const getStartupJobCounts = async (companyId, since) => {
    const [assignedJobs, finishedJobs] = await Promise.all([
        Application.countDocuments({ 
            companyId,
            status: { $in: ["accepted", "assigned"] },
            acceptedStatus: { $ne: "done" },
            assignedAt: { $gte: since }
        }),
        Application.countDocuments({
            companyId,
            status: { $in: ["accepted", "assigned"] },
            acceptedStatus: "done", 
            finishedAt: { $gte: since } 
        })
    ]);

    return { assignedJobs, finishedJobs };
}

const getBestMentors = async (limit = 3) => {
    return await Application.aggregate([
        // only finished jobs
        { $match: { acceptedStatus: "done" } },

        // one row per mentor, counting their finished jobs
        { $group: { _id: "$mentorId", completedJobs: { $sum: 1 } } },

        // best first, keep the top ones
        { $sort: { completedJobs: -1 } },
        { $limit: limit },

        // pull in the mentor's user document
        { $lookup: {
            from: "users",
            localField: "_id",
            foreignField: "_id",
            as: "mentor"
        } },
        { $unwind: "$mentor" },

        // return only what the card needs (no password hash)
        { $project: {
            _id: "$mentor._id",
            username: "$mentor.username",
            avatar: "$mentor.avatar",
            completedJobs: 1
        } }
    ]);
};

module.exports = {
    createApplication, getAllApplications, getApplicationById, updateApplication, deleteApplication, findApplicationById,
    getAssignedCount, getAppliedCount, getFinishedCount, getMonthlyApplicationStats, getMentorApplications, getMonthlyFinishedStats,
    getStartupJobs, getBestMentors, getStartupJobCounts, findActiveMentorApplication, findApplicationByMentorAndJob, 
    Application, 
};