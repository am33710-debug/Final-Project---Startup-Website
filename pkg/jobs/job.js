const mongoose = require("mongoose");

const jobSchema = mongoose.Schema({
    companyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Startup",
        required: true
    },
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    skillsRequired: [String],
    status: {
        type: String,
        enum: ["Direct", "Open"],
        default: "Open"
    }
}, { timestamps: true });

const Job = mongoose.model("Job", jobSchema, "jobs");

// CRUD
const createJob = async (data) => {
    const newJob = new Job(data);
    return await newJob.save();
};

const getJobs = async () => {
    return await Job.find();
}

const getAllJobs = async (filter = {}) => {
    return await Job.find(filter)
        .populate("companyId", "startupName logo")
        .sort({ createdAt: -1 }); // newest to oldest
};

const getJobById = async (_id) => {
    return await Job.findById(_id).populate("companyId", "startupName logo");
};

const updateJob = async (_id, data) => {
    // return the new document (after update) but run schema validation first
    return await Job.findByIdAndUpdate(_id, data, { new: true, runValidators: true });
};

const deleteJob = async (_id) => {
    return await Job.findByIdAndDelete(_id);
};


// For quick overview:
const getJobsCount = async () => {
    return await Job.countDocuments();
};

const getMonthlyJobCounts = async () => { // Quick Overview: All Available Jobs (per month, status doesn't matter)
    const results = await Job.aggregate([
        {
            $group: {
                _id: { $month: "$createdAt" }, // for each instance of this (month)
                count: { $sum : 1 } // increase counter by 1
            }
        }
    ]);

    // we add month names because Mongo returns from before:
    // id: 0, count: 3 -> Meaning: Month: 0, jobs: 3
    // we swap 0 with Jan, etc etc
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    return months.map((name, index) => {
        const found = results.find(r => r._id === index + 1); // here we swap 0 with Jan, etc
        return { month: name, count: found ? found.count : 0}; // here we display
    });
};

const getJobsByCompanyId = async (companyId) => {
    return await Job.find({ companyId }).populate("companyId");
}


// For AI
const getJobsForAI = async () => {
    return await Job.find({ status: "Open" })
        .select("title description skillsRequired")
        .lean(); // return JSON not entire mongo documents
}

module.exports = {
    createJob, getAllJobs, getJobById, updateJob, deleteJob, getJobs,
    getJobsCount, getMonthlyJobCounts, getJobsByCompanyId, getJobsForAI,
};

// NOTE: Startup Document ID is used in companyId for Jobs