import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import axios from 'axios';

import Sidebar from '../../components/Sidebar/Sidebar';
import Topbar from '../../components/Topbar/Topbar';

import './Dashboard.css';

export default function Dashboard() {
    const [mentor, setMentor] = useState(null); // mentor profile data holder

    useEffect(() => {
        // check for token
        const token = localStorage.getItem('token');
        if (!token) return;

        const { _id } = jwtDecode(token);

        // get the specific mentor so we can work with his data/profile image
        // and also the profile image can be updated after we change it
        // so it changes on both places (top right corner and InfoCard)
        axios.get(`/mentors/${_id}`, {
            headers: { Authorization: `Bearer ${token}`}
        })
            .then(res => setMentor(res.data))
            .catch(err => console.log("Error fetching mentor:", err))
    }, []);

    return(
        <div id='dashboard-layout'>
            <Sidebar/>
            <div id='dashboard-content'>
                <Topbar mentor={mentor} setMentor={setMentor}/>
                <Outlet context={{ mentor, setMentor }}/>
            </div>
        </div>
    )
}