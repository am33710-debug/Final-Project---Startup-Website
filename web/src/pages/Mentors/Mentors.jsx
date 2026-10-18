import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import axios from 'axios'; 
import { jwtDecode } from 'jwt-decode';

import './Mentors.css';

import MentorList from '../../components/Mentors/MentorList/MentorList';
import Overview from '../../components/Overview/Overview';

export default function Mentors() {
    const [mentors, setMentors] = useState(null);
    const { startup } = useOutletContext();
    const [error, setError] = useState(false);
    const [role, setRole] = useState(null);
    const [activeFilter, setActiveFilter] = useState("total");

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) return;

        const { role: tokenRole } = jwtDecode(token);
        setRole(tokenRole)

        axios.get("/mentors", {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => setMentors(res.data))
            .catch(err => {
                console.log("Error fetching mentors:", err);
                setError(true);
            });
    }, []);

    if (error) return <div id='error-message'>Couldn't load mentors</div>;
    if (!mentors) return <div id='error-message'>Loading...</div>;

    return(
        <div id='layout'>
            <MentorList mentors={mentors} activeFilter={activeFilter}/>
            <Overview 
            activeFilter={activeFilter}
            setActiveFilter={setActiveFilter} 
            role={role}
            profileId={startup?._id}/>
        </div>
    )
}

{/* Notes for fixing stuff:
    2 - View Mentor button needs functionality to be done
    3 - Jobs page needs to be made fully
    */}