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
    invitedMembers: [String]
});

const Startup = mongoose.model("Startup", startupSchema, "startups");


// CRUD - create for now, rest will come when dashboard will be made if required
const createStartup = async (data) => {
    const newStartup = new Startup(data);
    return await newStartup.save();
};


module.exports = {
    createStartup,
}