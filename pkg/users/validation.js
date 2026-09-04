const { Validator } = require("node-input-validator");


const userRegister = {
    username: "required|string",
    email: "required|email",
    password: "required|string"
} 

const userLogin = { 
    email: "required|email",
    password: "required|string"
}


module.exports = {
    userRegister, userLogin
}