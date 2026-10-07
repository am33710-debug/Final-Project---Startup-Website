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


// For Quick Overview:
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
    query[typeField] = { $exists: true, $ne: null }; // must exist, cannot be null

    // depending on the type, in the query object add that specific filter 
    // to filter in the DB for
    if (type === "assigned") query.status = { $in: ["accepted", "assigned"] };
    if (type === "applied") query.applicationType = "mentorToCompany";
    if (type === "finished") query.acceptedStatus = "done";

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

module.exports = {
    createApplication, getAllApplications, getApplicationById, updateApplication, deleteApplication, findApplicationById,
    getAssignedCount, getAppliedCount, getFinishedCount, getMonthlyApplicationStats, getMentorApplications
};