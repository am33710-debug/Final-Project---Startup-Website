const formData = require("form-data");
const Mailgun = require("mailgun.js");

const { getSection } = require("../config/index");

const mailgun = new Mailgun(formData); // let mailgun use formData for HTTP transfers
const mg = mailgun.client({ // give API key
    username: "api",
    key: getSection("mailgunAPI")
});

// This function sends emails
const sendMail = async ({ to, subject, text }) => {
    return await mg.messages.create(getSection("mailgunSandbox"), { // function to send an email
        from: `Mentor Token <mailgun@${getSection("mailgunSandbox")}>`, // mailgun client's email domain
        to: [to], // someone@gmail.com
        subject, // Email Subject/Header (Mentor Invitation)
        text // Email body (Hello Mentor...blabla)
    });
}

module.exports = { sendMail };