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
        type: mongoose.Schema.Types.ObjectId,
        ref: "Job"
    }],
    startup: {
        type: [mongoose.Schema.Types.ObjectId],
        ref: "Startup",
        default: [] // multiple startups to a single mentor
    }
});

const User = mongoose.model("User", userSchema, "users");


// CRUD
const createUser = async (data) => {
    const newUser = new User(data);
    return await newUser.save();
}

const getAllMentors = async () => {
    return await User.find({ role: "mentor" }).select("-password");
}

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
    return await User.updateOne({ _id }, { $addToSet: { acceptedJobs: jobId } });
}


module.exports = {
    createUser, getAllMentors, updateUser, findByEmail, findUserById, deleteUser,
    addJobToMentor
};