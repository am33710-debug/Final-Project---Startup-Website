import { useState } from 'react';
import axios from 'axios';

import './NewJob.css';

export default function NewJob({ company, onClose }) {
    const [jobTitle, setJobTitle] = useState('');
    const [jobDesc, setJobDesc] = useState('');
    const [jobSkills, setJobSkills] = useState([]);
    
    const createNewJob = async () => {
        const token = localStorage.getItem('token');
        if (!token || !company?._id) return;

        try {
            await axios.post('/jobs', {
                companyId: company._id,
                title: jobTitle,
                description: jobDesc,
                skillsRequired: jobSkills
            }, {
            headers: { Authorization: `Bearer ${token}`}
        });
        onClose(); // close the modal after successful creation of new job
        } catch (err) {
            console.log("Error creating job:", err);
        }
    }

    return (
        <div className='modal'>
            <div className='modal-box'>
                <div className='modal-header'>
                    <img className='modal-logo' src={company?.logo}/>
                    <span className='modal-company'>{company?.startupName}</span>
                    <button className='modal-x' onClick={onClose}>x</button>
                </div>

                <h3 className='modal-company'>Create a New Job Offer:</h3>

                <label>Job Title:</label>
                <input
                    value={jobTitle}
                    placeholder='eg: Software Engineer'
                    onChange={(e) => setJobTitle(e.target.value)}
                />

                <label>Description:</label>
                <input
                    value={jobDesc}
                    placeholder='eg: Making software'
                    onChange={(e) => setJobDesc(e.target.value)}
                />

                <label>Skills Required:</label>
                <input
                    value={jobSkills}
                    placeholder='eg: coding, problem-solving...'
                    onChange={(e) => setJobSkills(e.target.value)}
                />

                <button className='create-job-btn' onClick={createNewJob}>Create Job</button>
            </div>
        </div>
    )
}