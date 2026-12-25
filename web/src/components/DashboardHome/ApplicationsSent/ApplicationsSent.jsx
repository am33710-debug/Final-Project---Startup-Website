import { useState, useEffect } from 'react';
import axios from 'axios';

import './ApplicationsSent.css';

export default function ApplicationsSent({ profileId }) {
    const [applications, setApplications] = useState(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('token')
        if (!token || !profileId) return;

        axios.get(`/mentors/applied/${profileId}`, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => setApplications(res.data))
            .catch(err => {
                console.log("Error fetching applications:", err);
                setError(true);
            });
    }, [profileId]);

    if (error) return <div id='applications-message'>Couldn't load applications</div>;
    if (!applications) return <div id='applications-message'>Loading...</div>;

    return(
        <div className='applications-sent'>
            <h2 id='assignedJobs'>Applications Sent</h2>
            <p>Jobs you have applied to</p>

            {applications.length > 0 ? (
                <div className='applications-list'>
                    {applications.map(application => (
                        <div className='application-card' key={application._id}>
                            <span className='application-title'>{application.jobId?.title}</span>
                            <span className={`application-status ${application.status}`}></span>
                        </div>
                    ))}
                </div>
            ) : <p className='no-jobs'>No applications yet</p>}
        </div>
    )
}