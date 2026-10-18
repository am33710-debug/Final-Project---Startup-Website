import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

import './MentorDetails.css';

import AboutCard from '../../components/AboutCard/AboutCard';
import InfoCard from '../../components/InfoCard/InfoCard';
import MentorJobs from '../../components/Mentors/MentorJobs/MentorJobs';

export default function MentorDetails() {
    const { mentorId } = useParams();
    const [mentor, setMentor] = useState(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token || !mentorId) return;

        axios.get(`/mentors/${mentorId}`, {
            headers: { Authorization: `Bearer ${token}`}
        })
            .then(res => setMentor(res.data))
            .catch(err => {
                console.log("Error fetching mentor:", err);
                setError(true);
            })
    }, [mentorId]);

    if (error) return <div>Error: {error}</div>
    if (!mentor) return <div>Loading...</div>

    return (
        <div id='mentor-details'>
            <div className='middle-span'>
                <InfoCard mentor={mentor}/>
                <AboutCard mentor={mentor}/>
            </div>

            <div className='bottom-span'>
                <MentorJobs mentor={mentor}/>
            </div>
        </div>
    )
}