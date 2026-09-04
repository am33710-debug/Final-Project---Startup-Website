const mongoose = require("mongoose");


const userSchema = mongoose.Schema({
    username: String,
    email: String,
    password: String,
    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user"
    }
});

const User = mongoose.model("User", userSchema, "users");


// CRUD
const createUser = async (data) => {
    const newUser = new User(data);
    return await newUser.save();
}

const readUser = async () => {
    return await User.find();
}

const updateUser = async (_id, data) => {
    return await User.updateOne({ _id }, data);
}

const removeUser = async (_id) => {
    return await User.deleteOne({ _id });
}

const findByEmail = async (email) => {
    return await User.findOne({ email });
}


module.exports = {
    createUser, readUser, updateUser, removeUser, findByEmail
};