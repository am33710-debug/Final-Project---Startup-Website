import { useState, useEffect } from 'react';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode'

import './ApplyModal.css';

import closebtn from '../../../assets/closebtn.png';

export default function ApplyModal({ job, onClose, setSelectedJob, onApplied }) {
    const [error, setError] = useState('');

    const company = job.companyId;

    const handleApply = async () => {
        const token = localStorage.getItem('token');
        if (!token) return;
        const decoded = jwtDecode(token);
        console.log(decoded);

        axios.post('/applications', {
            jobId: job._id,
            companyId: company._id,
            mentorId: decoded._id,
            applicationType: 'mentorToCompany'
        }, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(() => {
                onApplied();
            })
            .catch(err => {
                console.log("Error while applying:", err);
                setError(err.response?.data?.message || "Couldn't apply, please try again");
                // setSelectedJob(null); // removed so the error message can be shown and the user can exit himself
            });
    }

    // This useEffect is for applied to dissapear after 3 seconds
    useEffect(() => {
        if (!error) return;
        const timer = setTimeout(() => setError(''), 4000);
        return () => clearTimeout(timer);
    }, [error]);

    return(
        <div className='modal'>
            <div className='modal-box'>
                <div className='modal-header'>
                    <img className='modal-logo' src={company?.logo}/>
                    <span className='modal-company'>{company?.startupName}</span>
                    <button className='modal-x' onClick={onClose} aria-label='Close'>
                        <img src={closebtn}/>
                    </button>
                </div>

                <h3 className='modal-title'>{job.title}</h3>
                <p className='modal-desc'>{job.description}</p>

                <div className='modal-actions'>
                    <button className='apply-btn' onClick={handleApply}>Apply</button>
                    {error && <p className='apply-error'>{error}</p>}
                </div>
            </div>
        </div>
    )
}