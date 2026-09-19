const jobCreate = {
    companyId: "required|string",
    title: "required|string",
    description: "required|string"
}; // skills & status aren't added here because we have enums in the schema

module.exports = { jobCreate };