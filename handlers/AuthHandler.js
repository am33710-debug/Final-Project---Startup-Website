const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const { getSection } = require("../pkg/config/index");
const { validateAccount } = require("../helpers/validateFunc");

const { createUser, updateUser, findByEmail } = require("../pkg/users/user");
const { userRegister, userLogin, startupRegister, mentorRegister } = require("../pkg/users/validation");

const { createStartup } = require("../pkg/startups/startup");

const { sendMail } = require("../pkg/mailgun/mail");

const Register = async (req, res) => {
    try {
        await validateAccount(req.body, userRegister);

        const {email, password, role } = req.body;
        if (role === "mentor") await validateAccount(req.body, mentorRegister);
        if (role === "startup") await validateAccount(req.body, startupRegister);

        const accountExists = await findByEmail(email);
        if (accountExists)
            return res.status(400).send("User already exists!");

        const data = {
            email, role,
            password: bcrypt.hashSync(password) // hash the pw 
        };

        const newUser = await createUser(data);

        // check if user role is mentor and do accordingly
        if (role === "mentor") {
            const { mentorName, phone, desc, skills } = req.body;

            let avatarRoute = null;
            if (req.files && req.files.avatar) { // check if exists
                const avatarFile = req.files.avatar; // assign to a variable

                // check if input type=file(image) condition is met
                if (!avatarFile.mimetype.startsWith("image/")) {
                    return res.status(400).json({ message: "Avatar must be an image file." });
                }

                // store file named as: dateWhenCreated-name
                const fileName = `${Date.now()}-${avatarFile.name}`;
                // where it will be stored (locally, for now)
                const uploadPath = `uploads/avatars/${fileName}`;
                // move it there
                await avatarFile.mv(`./${uploadPath}`);
                // store the path in a variable
                avatarRoute = `/${uploadPath}`;

                // Example for this(^):
                // {
                //     username: "Andre",
                //     email: "andre@example.com",
                //     avatar: "/uploads/avatars/1757785000123-avatar.jpg"
                // }  
            } // if (avatar exists) end 

            // update the user with the avatar data
            await updateUser(newUser._id, {
                username: mentorName,
                avatar: avatarRoute,
                phone,
                desc,
                skills
            });
        } // if (role === mentor) end

        // check if user role is startup and do accordingly
        if (role === "startup") {
            const { startupName, legalRepresentative, businessAddress, invitedMembers } = req.body;

            let logoRoute = null;
            if (req.files && req.files.logo) {
                const logoFile = req.files.logo;

                if (!logoFile.mimetype.startsWith("image/")) 
                    return res.status(400).json({ message: "Logo must be an image file" });

                // Same logic here as in mentor part above
                const fileName = `${Date.now()}-${logoFile.name}`;
                const uploadPath = `uploads/logos/${fileName}`;
                await logoFile.mv(`./${uploadPath}`);
                logoRoute = `/${uploadPath}`;
            }

            let invitedMembersArray = [];
            if (invitedMembers)  {// check if exists
                invitedMembersArray = [invitedMembers.trim()];

                // For each mentor email entered, send this mail to it
                for (const mentorEmail of invitedMembersArray) {
                    await sendMail({
                        to: mentorEmail,
                        subject: "Mentor Invitation",
                        text: "Hello Mentor"
                    });
                }
            }


            await createStartup({
                user: newUser._id,
                startupName, 
                legalRepresentative,
                businessAddress,
                logo: logoRoute,
                invitedMembers: invitedMembersArray
            });
        }


        return res.status(200).json({
            message: "Account succesfully created! Welcome.",
            userId: newUser._id,
            role: newUser.role
        });
    } catch (err) {
        console.log("Error: ", err); // for debugging
        if (err.code === 400) 
            return res.status(400).json({ message: err.error });
        return res.status(500).json({ message: "Internal Server Error" });
    }
}

const Login = async (req, res) => {
    try {
        await validateAccount(req.body, userLogin);

        const { email, password } = req.body;
        const account = await findByEmail(email);

        if (!account)
            return res.status(404).send("Account not found!");

        if (!bcrypt.compareSync(password, account.password)) 
            return res.status(400).send("Wrong Password!");

        // If this is reached, successful login, so we assign JWT to user
        const payload = {
            _id: account._id,
            username: account.username,
            email: account.email,
            role: account.role
        }

        const token = jwt.sign(payload, getSection("jwt_secret"), { expiresIn: "6h" });

        return res.status(200).send({ token });
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
}

const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body; // take email

        // check if account exists
        const account = await findByEmail(email);
        if (!account)
            return res.status(404).send("Account not found!");

        // send email
        await sendMail({
            to: email,
            subject: "Password Reset",
            text: "Hello, Here is your new password"
        });

        return res.status(200).json({ message: "Reset email sent!" });
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
}

module.exports = { Register, Login, forgotPassword };