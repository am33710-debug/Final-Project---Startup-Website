import { useState, useEffect } from 'react';
import axios from 'axios';

import './NewJob.css';

import closebtn from '../../assets/closebtn.png';

export default function NewJob({ company, onClose }) {
    const [jobTitle, setJobTitle] = useState('');
    const [jobDesc, setJobDesc] = useState('');
    const [jobSkills, setJobSkills] = useState([]);
    const [isGenerating, setIsGenerating] = useState(false); // loading phase for AI-Generated Description
    const [error, setError] = useState(false); // give error when user clicks AI-Generated Description button without filling Job Title/Skills fields
    
    const token = localStorage.getItem('token');
    if (!token || !company?._id) return;

    const createNewJob = async () => {
        try {
            await axios.post('/jobs', {
                companyId: company._id,
                title: jobTitle,
                description: jobDesc,
                skillsRequired: jobSkills
            }, {
            headers: { Authorization: `Bearer ${token}` }
        });
        onClose(); // close the modal after successful creation of new job
        } catch (err) {
            console.log("Error creating job:", err);
        }
    }

    const AIDesc = async () => {
        if (isGenerating) return;
        setIsGenerating(true);

        if (!jobTitle.trim() || !jobSkills.trim()) {
            setError(true);
            setIsGenerating(false);
            return;
        }

        try {
            const res = await axios.post('/ai/chat/job-description', {
                jobTitle: jobTitle,
                jobSkills: jobSkills
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.data.success)
                setJobDesc(res.data.answer);
            else 
                console.log("Error generating description:", err)
        } catch (err) {
            console.log("Error fetching AI response:", err);
        } finally {
            setIsGenerating(false);
        }
    }

    // This is for error fading out smoothly
    useEffect(() => {
        if (!error) return;
        const timer = setTimeout(() => setError(''), 4000);
        return () => clearTimeout(timer);
    }, [error])

    return (
        <div className='modal'>
            <div className='modal-box'>
                <div className='modal-header'>
                    <img className='modal-logo' src={company?.logo}/>
                    <span className='modal-company'>{company?.startupName}</span>
                    <button className='modal-x' onClick={onClose} aria-label='Close'>
                        <img src={closebtn}/>
                    </button>
                </div>

                <h3 className='modal-company' id='new-modal-company'>Create a New Job Offer:</h3>

                <label>Job Title:</label>
                <input
                    value={jobTitle}
                    placeholder='eg: Software Engineer'
                    onChange={(e) => setJobTitle(e.target.value)}
                />

                <label>Description:</label>
                <input
                    value={jobDesc}
                    placeholder={isGenerating ? 'Generating description...' : 'eg: Making software'}
                    onChange={(e) => setJobDesc(e.target.value)}
                    disabled={isGenerating}
                />

                <label>Skills Required:</label>
                <input
                    value={jobSkills}
                    placeholder='eg: coding, problem-solving...'
                    onChange={(e) => setJobSkills(e.target.value)}
                />

                <button className='create-job-btn' onClick={createNewJob}>Create Job</button>
                <button className='create-job-btn' onClick={AIDesc}>
                    {isGenerating ? (
                        <>
                            <span className='btn-spinner'></span>
                            Generating...
                        </>
                    ) : (
                        'AI-Generated Description'
                    )}
                </button>

                {error && <p className='apply-error'>Please add the Title and the Skills for the Job</p>}
            </div>
        </div>
    )
}