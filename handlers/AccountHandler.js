const { getAllMentors, findUserById, updateUser, deleteUser, getMentorJobs } = require("../pkg/users/user");
const { getAllStartups, findStartupById, updateStartup, deleteStartup } = require("../pkg/startups/startup");

const { getMentorApplications } = require("../pkg/applications/application");

// Mentors
const GetMentors = async (req, res) => {
    try {
        const mentors = await getAllMentors();
        return res.status(200).json(mentors); // has populate query to hide the pw
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
}

const GetMentor = async (req, res) => {
    try {
        const mentor = await findUserById(req.params.id);
        if (!mentor || mentor.role !== "mentor")
            return res.status(404).json({ message: "Mentor not found!" });

        mentor.password = undefined; // hide the pw
        return res.status(200).json(mentor);
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
}

const GetMentorJobs = async (req, res) => {
    try {
        const mentorJobs = await getMentorJobs(req.params.id);
        if (!mentorJobs)
            return res.status(404).json({ message: "No jobs found!" });

        return res.status(200).json(mentorJobs);
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
}

const GetMentorOffers = async (req, res) => {
    try {
        const offers = await getMentorApplications(req.params.id, "companyToMentor");
        return res.status(200).json(offers);
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
}

const GetMentorApplied = async (req, res) => {
    try {
        const applied = await getMentorApplications(req.params.id, "mentorToCompany");
        return res.status(200).json(applied);
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
}

const UpdateMentor = async (req, res) => {
    try {
        const mentor = await findUserById(req.params.id);
        if (!mentor || mentor.role !== "mentor")
            return res.status(404).json({ message: "Mentor not found!" });

        const { password, role, ...data} = req.body || {}; // separate role and pw from data

        if (req.files && req.files.avatar) {
            const avatarFile = req.files.avatar;

            if (!avatarFile.mimetype.startsWith("image/")) {
                return res.status(400).json({ message: "Avatar must be an image file." });
            }

            const fileName = `${Date.now()}-${avatarFile.name}`;
            const uploadPath = `uploads/avatars/${fileName}`;
            await avatarFile.mv(`./${uploadPath}`);
            data.avatar = `/${uploadPath}`;
        }
        await updateUser(mentor._id, data); // update with data only, not role and pw

        // fetch the updated one and return
        const updated = await findUserById(mentor._id);
        updated.password = undefined; // hide the pw
        return res.status(200).json(updated);
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
}

const DeleteMentor = async (req, res) => {
    try {
        const mentor = await findUserById(req.params.id);
        if (!mentor || mentor.role !== "mentor")
            return res.status(404).json({ message: "Mentor not found!" });

        await deleteUser(mentor._id);
        return res.status(200).json({ message: "Mentor deleted!" });
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
}


// Startups
const GetStartups = async (req, res) => {
    try {
        const startups = await getAllStartups();
        return res.status(200).json(startups);
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
}

const GetStartup = async (req, res) => {
    try {
        const startup = await findStartupById(req.params.id);
        if (!startup)
            return res.status(404).json({ message: "Startup not found!" });

        return res.status(200).json(startup);
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
}

const UpdateStartup = async (req, res) => {
    try {
        const { user, ...data } = req.body; // separate the user(mentor) from the startup

        const startup = await updateStartup(req.params.id, data);
        if (!startup)
            return res.status(404).json({ message: "Startup not found!" });

        return res.status(200).json(startup);
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
}

const DeleteStartup = async (req, res) => {
    try {
        const startup = await deleteStartup(req.params.id);
        if (!startup)
            return res.status(404).json({ message: "Startup not found!" });

        // also delete login account (email/pw from user with role startup)
        await deleteUser(startup.user); 

        return res.status(200).json({ message: "Startup deleted!" });
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
}


module.exports = {
    GetMentors, GetMentor, UpdateMentor, DeleteMentor, GetMentorJobs,
    GetStartups, GetStartup, UpdateStartup, DeleteStartup,
    GetMentorOffers, GetMentorApplied
}