const fs = require("fs");

const CONFIG_SOURCE = `${__dirname}/config.json`;


let config = null;

// if file var is empty, read the file we gave it (config.json)
if (config === null) {
    const file = fs.readFileSync(CONFIG_SOURCE, "utf-8"); // read the .json 
    config = JSON.parse(file); // parse it so it's readable
}


// this is what reads what we need
const getSection = (section) => {
    if (!config[section])
        throw `Section ${section} doesn't exist!`;

    return config[section];
} 

module.exports = { getSection }