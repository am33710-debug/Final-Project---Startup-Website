const mongoose = require("mongoose");

const { getSection } = require("../config/index");
const db  = getSection("db");


async function connectDB() {
    try {
        mongoose.connect(db);
        console.log("Connection to MongoDB Established");
    } catch (err) {
        console.log("Error: ", err);
    }
}

module.exports = connectDB;