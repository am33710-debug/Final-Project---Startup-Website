// Validation for startups is done through validation.js in users(mentors)
const mongoose = require("mongoose");


const startupSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    startupName: String,
    legalRepresentative: String,
    businessAddress: String,
    logo: {
        type: String,
        default: null
    },
    invitedMembers: [String],
    jobsPosted: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Job"
    }]
});

const Startup = mongoose.model("Startup", startupSchema, "startups");


// CRUD
const createStartup = async (data) => {
    const newStartup = new Startup(data);
    return await newStartup.save();
};

const getAllStartups = async () => {
    return await Startup.find();
}

const findStartupByUserId = async (userId) => {
    return await Startup.findOne({ user: userId });
}

const findStartupById = async (_id) => {
    return await Startup.findById(_id);
}

const updateStartup = async (userId, data) => {
    return await Startup.findOneAndUpdate({ user: userId }, data);
};

const deleteStartup = async (_id) => {
    return await Startup.findByIdAndDelete(_id);
};

const addJobToStartup = async (_id, jobId) => {
    return await Startup.updateOne({ _id }, { $addToSet: { jobsPosted: jobId } });
}

const removeJobFromStartup = async (_id, jobId) => {
    return await Startup.updateOne({ _id }, { $pull: { jobsPosted: jobId } });
}

module.exports = {
    createStartup, getAllStartups, findStartupByUserId, updateStartup, deleteStartup,
    addJobToStartup, removeJobFromStartup, findStartupById,
}