import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

import './BestMentors.css';

export default function BestMentors() {
    const [mentors, setMentors] = useState(null);
    const [error, setError] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) return;

        axios.get('/mentors/best', {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => setMentors(res.data))
            .catch(err => {
                console.log("Error fetching mentors:", err);
                setError(true);
            });
    }, [])

    if (error) return <div id='assigned-jobs-message'>Couldn't load mentors</div>;
    if (!mentors) return <div id='assigned-jobs-message'>Loading...</div>;

    return (
        <div className='best-mentors'>
            <h2 id='assignedJobs'>Best Performing Mentors</h2>

            <div className="table">
                {mentors.map(mentor => {
                    return(
                        <div 
                        className='mentor-card' 
                        key={mentor._id} 
                        onClick={() => navigate(`/dashboard/mentors/${mentor._id}`)}>
                            <img src={mentor.avatar}/>
                            <p className='mentor-name'>{mentor.username}</p>

                            <div className='mentor-stats'>
                                <p className='mentor-count'>{mentor.completedJobs}</p>
                                <p className='mentor-label'>Completed Jobs</p>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}