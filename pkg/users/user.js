// Users = Mentors 
const mongoose = require("mongoose");


const userSchema = mongoose.Schema({
    username: String,
    email: String,
    password: String,
    role: {
        type: String,
        enum: ["mentor", "startup"],
        default: "startup"
    },
    avatar: {
        type: String,
        default: null
    },
    phone: String,
    skills: [String],
    desc: String,
    acceptedJobs: [{
        job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
        status: {
            type: String,
            enum: ["in_progress", "done", "rejected"],
            default: "in_progress"
        }
    }],
    startup: {
        type: [mongoose.Schema.Types.ObjectId],
        ref: "Startup",
        default: [] // multiple startups to a single mentor
    }
}, {timestamps: true});

const User = mongoose.model("User", userSchema, "users");


// CRUD
const createUser = async (data) => {
    const newUser = new User(data);
    return await newUser.save();
}

const getAllMentors = async () => {
    return await User.find({ role: "mentor" }).select("-password");
}

const countMentors = async (since) => {
    return await User.countDocuments({
        role: "mentor",
        // User has no createdAt, so use the timestamp built into every _id
        _id: { $gte: mongoose.Types.ObjectId.createFromTime(Math.floor(since.getTime() / 1000)) }
    });
};

const updateUser = async (_id, data) => {
    return await User.updateOne({ _id }, data);
}

const findByEmail = async (email) => {
    return await User.findOne({ email });
}

const findUserById = async (_id) => {
    return await User.findById(_id);
}

const deleteUser = async (_id) => {
    return await User.deleteOne(_id);
}

const addJobToMentor = async (_id, jobId) => {
    return await User.updateOne(
        { _id, "acceptedJobs.job": { $ne: jobId } }, // rejects the same job if already exists
        { $push : { acceptedJobs: { job: jobId } } }
    );
}

const setAcceptedJobStatus = async (_id, jobId, status) => {
    return await User.updateOne(
        { _id, "acceptedJobs.job": jobId },
        { $set: { "acceptedJobs.$.status": status } }
    );
}

const getMentorJobs = async (_id) => {
    const user = await User.findById(_id)
        .select("acceptedJobs")
        .populate("acceptedJobs.job"); // we access the ObjectId (ref: Job) in the acceptedJobs field and then display that
    return user ? user.acceptedJobs : null;
}

const updateMentorJobStatus = async (mentorId, jobId, status) => {
    return await User.updateOne(
        { _id: mentorId, "acceptedJobs.job": jobId }, // access id of the mentor and its jobId inside Job (ref from acceptedJobs)
        { $set: { "acceptedJobs.$.status": status }} // change the status of a job 
    );
}


// For AI 
const getMentorsForAI = async () => {
    return await User.find({ role: "mentor" })
        .select("username skills desc")
        .lean(); // return JSON, not full mongoose documents
}

const getMentorForAI = async (_id) => { // for the getJobsForAI function - work in tandem 
    return await User.findById(_id).select("skills").lean();
};


module.exports = {
    createUser, getAllMentors, updateUser, findByEmail, findUserById, deleteUser,
    addJobToMentor, getMentorJobs, updateMentorJobStatus, setAcceptedJobStatus,
    countMentors, getMentorsForAI, getMentorForAI
};