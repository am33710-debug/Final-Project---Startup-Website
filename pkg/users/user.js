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

const updateUser = async (_id, data) => {
    return await User.updateOne({ _id }, data);
}

const findByEmail = async (email) => {
    return await User.findOne({ email });
}


module.exports = {
    createUser, updateUser, findByEmail
};