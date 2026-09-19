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
});

const Job = mongoose.model("Job", jobSchema, "jobs");

// CRUD
const createJob = async (data) => {
    const newJob = new Job(data);
    return await newJob.save();
};

const getAllJobs = async () => {
    return await Job.find().populate("companyId", "startupName logo");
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

module.exports = {
    createJob, getAllJobs, getJobById, updateJob, deleteJob
};