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
        enum: ["pending", "accepted", "assigned", "rejected"], // 1.3 says "accepted", 2.2 says "assigned"
        default: "pending"
    },
    acceptedStatus: {
        type: String,
        enum: ["done", "rejected", "in progress"]
    }
});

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

const updateApplication = async (_id, data) => {
    return await Application.findByIdAndUpdate(_id, data, { new: true, runValidators: true });
};

const deleteApplication = async (_id) => {
    return await Application.findByIdAndDelete(_id);
};

const findApplicationById = async (_id) => {
    return await Application.findById(_id);
};


module.exports = {
    createApplication, getAllApplications, getApplicationById, updateApplication, deleteApplication, findApplicationById
};