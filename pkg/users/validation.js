const userRegister = {
    email: "required|email",
    password: "required|string",
    role: "required|string",
} 

const userLogin = { 
    email: "required|email",
    password: "required|string"
}


const startupRegister = {
    startupName: "required|string",
    legalRepresentative: "required|string",
    businessAddress: "required|string"
};

const mentorRegister = {
    mentorName: "required|string"
}

module.exports = {
    userRegister, userLogin, startupRegister, mentorRegister
}