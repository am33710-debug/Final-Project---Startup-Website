import { useEffect, useState } from 'react';
import axios from 'axios';

import './OfferJobModal.css';

export default function OfferJobModal({ offerJobToMentor, token, onClose }) {
    const [jobs, setJobs] = useState(null); // state to hold fetched jobs for the dropdown
    const [selectedJob, setSelectedJob] = useState(''); // state to hold a selected job

    useEffect(() => {
        axios.get(`/jobs/mine`, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => setJobs(res.data))
            .catch(err => console.log("Error fetching jobs: ", err.response?.data?.message));
    }, [token]);

    return (
        <div className='modal'>
            <div className='modal-box'>
                <div className='modal-header'>
                    <button className='modal-x' onClick={onClose}>x</button>
                </div>

                <h3 className='modal-company'>Offer Job to Mentor:</h3>

                <select
                    value={selectedJob}
                    onChange={(e) => setSelectedJob(e.target.value)}
                >
                    <option value=''>Select a job</option>
                    {jobs?.map(job => (
                        <option key={job._id} value={job._id}>
                            {job.title}
                        </option>
                    ))}
                </select>

                <button
                    onClick={() => offerJobToMentor(selectedJob)}
                    disabled={!selectedJob}
                    className='confirm-offer-btn'
                >
                    Confirm Offer
                </button>
            </div>
        </div>
    )
}