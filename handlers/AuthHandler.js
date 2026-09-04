const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const { getSection } = require("../pkg/config/index");
const { validateAccount } = require("../helpers/validateFunc");

const { createUser, readUser, updateUser, removeUser, findByEmail } = require("../pkg/users/user");
const { userRegister, userLogin } = require("../pkg/users/validation");


const Register = async (req, res) => {
    try {
        await validateAccount(req.body, userRegister);

        const {username, email, password } = req.body;

        const accountExists = await findByEmail(email);
        if (accountExists)
            return res.status(400).send("User already exists!");

        const data = {
            username, email,
            password: bcrypt.hashSync(password) // hash the pw 
        };

        const newUser = await createUser(data);
        return res.status(200).send("Account successfully created! Welcome.");
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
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
            username: account.username,
            email: account.email
        }
        const token = jwt.sign(payload, getSection("jwt_secret"), { expiresIn: "6h" });

        return res.status(200).send({ token });
    } catch (err) {
        console.log("Error: ", err);
        return res.status(500).send("Internal Server Error");
    }
}

module.exports = { Register, Login };