import { useState, useEffect } from 'react';
import axios from 'axios';

import './AssignedJobs.css';

import infoIcon from '../../../assets/icons/info-icon.png';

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

export default function AssignedJobs({ profileId, activeStatus, setActiveStatus, role }) {
    const [jobs, setJobs] = useState(null); // holds the jobs (either for mentor or startup)
    const [error, setError] = useState(false);
    const [openDropdownId, setOpenDropdownId] = useState(null); // state for dropdown menu (null so we can use the job's ID)

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token || !profileId) return;

        if (role === 'mentor') {
            axios.get(`/mentors/jobs/${profileId}`, {
                headers: { Authorization: `Bearer ${token}` } // send the mentorId to backend
            })
                .then(res => {
                    setJobs(res.data);
                })
                .catch(err => {
                    console.log("Error fetching jobs:", err),
                    setError(true);
                });
        }

        if (role === 'startup') {
            axios.get(`/startups/jobs/${profileId}`, {
                    headers: { Authorization: `Bearer ${token}` }
            })
                .then(res => setJobs(res.data))
                .catch(err => {
                    console.log("Error fetching jobs:", err),
                    setError(true);
                });
        }
    }, [profileId, role]);

    if (error) return <div id='assigned-jobs-message'>Couldn't load jobs</div>;
    if (!jobs) return <div id='assigned-jobs-message'>Loading...</div>;

    // Functions for mark job as done functionality 
    const handleButtonClick = (id) => {
        setOpenDropdownId(prev => (prev === id ? null : id));
    }

    const handleMarkAsDone = (jobId, entryId) => {
        const token = localStorage.getItem('token');
        if (!token || !jobId || role !== 'mentor') return;

        axios.patch(`/applications/${jobId}/finish`, {}, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(() => {
                setJobs(prev => prev.map(item => 
                    item._id === entryId ? { ...item, status: 'done' } : item
                )); // set the finished job as done first
                setOpenDropdownId(null); // then close the dropdown
            })
            .catch(err => {
                console.log("Error marking job as done:", err.response?.data || err);
            })
    }

    // var that displays jobs values according to activeStatus(tab) value
    const visibleJobs = activeStatus === 'all'
        ? jobs
        : jobs.filter(item => item.status === activeStatus);

    return(
        <div>
            <h2 id='assignedJobs'>Assigned Jobs</h2>
            <p className='no-jobs' id='info-p'><img src={infoIcon}/> To mark a job as done, click on a job that's in progress and mark it as done</p>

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
                    <p className='no-jobs'>No assigned jobs yet.</p>
                )}

                {visibleJobs.map(item => (
                    <div className='job-card' key={item._id}>
                        <span className='job-title'>
                            {item.job?.title}
                        </span>

                        {/* The extra role checks in the following code are to prevent startups from viewing the dropdown */}
                        <div className='status-wrapper'>
                            <span 
                                className={`status-badge ${item.status}`} 
                                onClick={role === 'mentor' ? () => handleButtonClick(item._id) : undefined}
                            >
                                {label_status[item.status]}
                            </span>

                            {role === 'mentor' && openDropdownId === item._id && item.status === "in_progress" && (
                                <div id='status-dropdown'>
                                    <p onClick={() => handleMarkAsDone(item.job?._id, item._id)}>Mark as Done</p>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}