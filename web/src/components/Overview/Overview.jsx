import { useState, useEffect } from 'react';
import axios from 'axios';

import './Overview.css';

export default function Overview({ activeFilter, setActiveFilter, role, profileId }) {
    const [overview, setOverview] = useState(null);

    useEffect(() => {
        //console.log("role:", role, "| profileId:", profileId, "| token:", !!localStorage.getItem('token'));
        const token = localStorage.getItem('token');
        if (!token || !role) return;
        if (role === 'startup' && !profileId) return; 

        const url = role === 'mentor'
            ? '/applications/stats/overview'
            : `/startups/stats/overview/${profileId}`

        axios.get(url, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => setOverview(res.data))
            .catch(err => console.log("Error fetching overview:", err));
    }, [role, profileId]);

    if (!overview) return <div id='quick-overview'>Loading...</div>

    // var that holds the values taken from /stats/overview, then displayed with a map function
    const stats = [
        { key: 'total', label: 'All Available Jobs', value: overview.totalJobs },
        { key: 'assigned', label: 'Total Assigned Jobs', value: overview.assigned },
        { key: 'applied', label: 'Jobs That You Have Applied', value: overview.applied },
        { key: 'finished', label: 'Finished Jobs', value: overview.finished }
    ];

    const startupStats = [
        { key: "total", label: "Total Mentors", value: overview.totalMentors },
        { key: "assigned", label: "Assigned Jobs", value: overview.assignedJobs },
        { key: "finished", label: "Finished Jobs", value: overview.finishedJobs }
    ];

    return (
        <div id="overview-card">
            <h2 id='assignedJobs'>Quick Overview</h2>
            {(role === 'mentor') ? 
            stats.map(stat => (
                <div
                    key={stat.key}
                    className={`quick-overview-box ${activeFilter === stat.key ? 'active' : ''}`}
                    onClick={() => setActiveFilter(stat.key)}
                >
                    <p>{stat.label}</p>
                    <h3>{stat.value}</h3>
                </div>
            ))
            :
            startupStats.map(stat => (
                <div
                    key={stat.key}
                    className={`quick-overview-box ${activeFilter === stat.key ? 'active' : ''}`}
                    onClick={() => setActiveFilter(stat.key)}
                    id='startup-side-view'
                >
                    <p>{stat.label}</p>
                    <h3>{stat.value}</h3>
                </div>
            ))
            }
        </div>
    )
}