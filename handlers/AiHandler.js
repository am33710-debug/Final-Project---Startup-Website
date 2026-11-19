const { chatWithAI } = require("../helpers/aiSystem");

const { getMentorsForAI, getMentorForAI } = require("../pkg/users/user");

const { getJobsForAI, getJobs } = require("../pkg/jobs/job");
const { getAllStartups } = require("../pkg/startups/startup");
const { GetStartups } = require("./AccountHandler");

const handleChatRequest = async (req, res) => {
    try {
        const { prompt } = req.body;
        if (!prompt)
            return res.status(400).json({
               success: false,
               error: "Prompt is required" 
            });

        const result = await chatWithAI(prompt);
        if (result.success) {
            return res.status(200).json({
                sucess: true,
                answer: result.answer
            });
        } else 
            return res.status(500).json({
                success: false,
                error: "Our AI is currently out of work, please try in 5 minutes!"
            });
    } catch (err) {
        return res.status(500).json({
            success: false,
            error: err.message
        });
    }
};


// Startups ask about mentors
const handleChatMentors = async (req, res) => {
    try {
        if (req.auth.role !== 'startup')
            return res.status(403).json({
                success: false,
                error: "Forbidden"
            });

        const { prompt } = req.body;
        if (!prompt)
            return res.status(400).json({
                success: false,
                error: "Prompt is missing"
            });

        // Retrieve, Augment, Generate logic here - for startups to GET mentors
        // Retrieve (data from DB)
        const mentors = await getMentorsForAI();

        // Augment (give the data to the AI through a custom prompt we build for it)
        const context = mentors.map(
            (m) => `
            Name: ${m.username}, 
            Skills: ${m.skills}, 
            Description: ${m.desc}` 
        );

        const systemMessage =
            "You're an expert recruiter in Mentor Token. Use the following information to answer the questions:"
            "Answer in plain text without Markdown (no asterisks, no headings). Keep it short, max 5 sentences. " +
            "If a list is needed, put each item on its own line starting with '- '. " +
            "Only use the data provided, and if the data doesn't contain the answer, say so.";

        // Generate (send the prompt and await response from AI using the data we gave it + the prompt from the user)
        const fullPrompt = `
        ${systemMessage}\n
        ${context.join("\n")}\n
        Question: ${prompt}
        `;

        const aiResponse = await chatWithAI(fullPrompt); // send the full prompt to the AI
        return res.status(200).json(aiResponse); // give the response to frontend
    } catch (err) {
        return res.status(500).json({
            success: false,
            error: err.message
        });
    }
};

// Mentors ask about jobs
const handleChatJobs = async (req, res) => {
    try {
        if (req.auth.role !== 'mentor')
            return res.status(403).json({
                success: false,
                error: "Forbidden"
            });

        const { prompt } = req.body;
        if (!prompt)
            return res.status(400).json({
                success: false,
                error: "Prompt is missing"
            });

        // Retrieve, Augment, Generate logic here - for mentors to GET jobs
        // Retrieve - take data from DB
        const jobs = await getJobsForAI();
        const mentor = await getMentorForAI(req.auth._id);
        // Startups and jobs to the AI can access them too and recommend startups for the Mentor to apply to:
        const allJobs = await getJobs();
        const startups = await getAllStartups();

        // Augment - give data to AI through a custom prompt we build for it
        const context = jobs.map(
            (j) => `
            Title: ${j.title}
            Description: ${j.description}
            Skills Required: ${j.skillsRequired}
            `
        );

        const startupsContext = startups.map((s) => {
            const startupJobs = allJobs.filter(
                (j) => String(j.companyId) === String(s._id) // compare the Startup Document ID with companyId field in Jobs
            );

            return `
            Startup: ${s.startupName}
            Jobs: ${startupJobs.map((j) => `- ${j.title} (skills: ${j.skillsRequired})`).join("\n")}
            `;
        });
        //console.log(startupsContext[0]);

        const systemMessage =
            "You are a career assistant for MentorToken. Use the following information to answer the mentor's questions. " +
            "If you're asked to recommend something, like a startup, compare the mentor's skills to the jobs and answer accordingly. " +
            "Answer in plain text without Markdown (no asterisks, no headings). Keep it short, max 15 sentences. " +
            "If a list is needed, put each item on its own line starting with '- '. " +
            "Only use the data provided, and if the data doesn't contain the answer, say so.";

        const fullPrompt = `
        ${systemMessage}\n
        Mentor Skills: ${mentor?.skills}\n
        Open Jobs: ${context.join("\n")}\n
        Startups and their jobs: ${startupsContext.join("\n")}\n
        Question: ${prompt}
        `;

        const aiResponse = await chatWithAI(fullPrompt); // send the full prompt to the AI - Generate
        return res.status(200).json(aiResponse); // give the response to frontend
    } catch (err) {
        return res.status(500).json({
            success: false,
            error: err.message
        });
    }
};

const generateAIDescription = async (req, res) => {
    try {
        if (req.auth.role !== "startup")
            return res.status(403).json({
                success: false,
                error: "Forbidden"
            });

        const { jobTitle, jobSkills } = req.body; // Retrieve data
        if (!jobTitle || !jobSkills)
            return res.status(400).json({
                success: false,
                error: "Job title and/or skills are missing"
            });
        
        // Augment
        const systemMessage =
            "You're an expert job recruiter. Generate a description of maximum 50 words for the job with the provided information"+
            "Answer in plain text without Markdown (no asterisks, no headings). Keep it short, max 5 sentences. " +
            "If a list is needed, put each item on its own line starting with '- '. " +
            "Only use the data provided, and if the data doesn't contain the answer, say so.";

        const fullPrompt = `
            ${systemMessage}
            Job Title: ${jobTitle}
            Job Skills: ${jobSkills}
        `;

        // Generate
        const aiResponse = await chatWithAI(fullPrompt); // send the full prompt to the AI 
        return res.status(200).json(aiResponse); // give the response to frontend
    } catch (err) {
       return res.status(500).json({
            success: false,
            error: err.message
        }); 
    }
};


module.exports = { handleChatRequest, handleChatMentors, handleChatJobs, generateAIDescription }