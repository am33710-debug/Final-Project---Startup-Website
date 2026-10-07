import { useState, useEffect } from 'react';
import axios from 'axios';

import './ApplicationsSent.css';

export default function ApplicationsSent({ mentorId }) {
    const [applications, setApplications] = useState(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('token')
        if (!token || !mentorId) return;

        axios.get(`/mentors/applied/${mentorId}`, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => setApplications(res.data))
            .catch(err => {
                console.log("Error fetching applications:", err);
                setError(true);
            });
    }, [mentorId]);

    if (error) return <div id='applications-message'>Couldn't load applications</div>;
    if (!applications) return <div id='applications-message'>Loading...</div>;

    return(
        <div className='applications-sent'>
            <h2>Applications Sent</h2>
            <p>Jobs you have applied to</p>

            {applications.map(application => (
                <div className='application-card' key={application._id}>
                    <span className='application-title'>{application.jobId?.title}</span>
                    <span className='application-status'></span>
                </div>
            ))}
        </div>
    )
}