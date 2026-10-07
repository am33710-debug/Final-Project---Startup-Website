import { useState, useEffect } from 'react';
import axios from 'axios';

import './AssignedJobs.css';

const tabs = [
    { label: 'All', value: 'all' },
    { label: 'Done', value: 'done' },
    { label: 'Rejected', value: 'rejected' },
    { label: 'In Progress', value: 'in_progress' },
];

const label_status = {
    done: 'DONE',
    rejected: 'REJECTED',
    in_progress: 'IN PROGRESS',
};

export default function AssignedJobs({ mentorId, activeStatus, setActiveStatus }) {
    const [jobs, setJobs] = useState(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token || !mentorId) return;

        axios.get(`/mentors/jobs/${mentorId}`, {
            headers: { Authorization: `Bearer ${token}` } // send the mentorId to backend
        })
            .then(res => {
                //console.log('jobs:', JSON.stringify(res.data, null, 2));
                setJobs(res.data);
            })
            .catch(err => {
                console.log("Error fetching jobs:", err),
                setError(true);
            });
    }, [mentorId]);

    if (error) return <div id='assigned-jobs-message'>Couldn't load jobs</div>;
    if (!jobs) return <div id='assigned-jobs-message'>Loading...</div>;

    // var that displays jobs values according to activeStatus(tab) value
    const visibleJobs = activeStatus === 'all'
        ? jobs
        : jobs.filter(item => item.status === activeStatus);

    return(
        <div>
            <h2>Assigned Jobs</h2>

            <div id='filter-bar'>
                {tabs.map(tab => (
                    <button
                        key={tab.value}
                        type='button'
                        className={`filter-tab ${activeStatus === tab.value ? 'active' : ''}`}
                        onClick={() => setActiveStatus(tab.value)}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <div id='job-card-container'>
                {visibleJobs.length === 0 && (
                    <p className='no-jobs'>No jobs yet.</p>
                )}

                {visibleJobs.map(item => (
                    <div className='job-card' key={item._id}>
                        <span className='job-title'>
                            {item.job?.title}
                        </span>

                        <span className={`status-badge ${item.status}`}>
                            {label_status[item.status]}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    )
}