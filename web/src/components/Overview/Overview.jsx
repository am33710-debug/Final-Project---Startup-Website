import { useState, useEffect } from 'react';
import axios from 'axios';

import './Overview.css';

export default function Overview({ activeFilter, setActiveFilter }) {
    const [overview, setOverview] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) return;

        axios.get('/applications/stats/overview', {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => setOverview(res.data))
            .catch(err => console.log("Error fetching overview:", err));
    }, []);

    if (!overview) return <div id='quick-overview'>Loading...</div>

    // var that holds the values taken from /stats/overview, then displayed with a map function
    const stats = [
        { key: 'total', label: 'Total Jobs', value: overview.totalJobs },
        { key: 'assigned', label: 'Total Assigned Jobs', value: overview.assigned },
        { key: 'applied', label: 'Jobs That You Have Applied', value: overview.applied },
        { key: 'finished', label: 'Finished Jobs', value: overview.finished }
    ];

    return (
        <div id="overview-card">
            <h2>Quick Overview</h2>
            {stats.map(stat => (
                <div
                    key={stat.key}
                    className={`quick-overview-box ${activeFilter === stat.key ? 'active' : ''}`}
                    onClick={() => setActiveFilter(stat.key)}
                >
                    <p>{stat.label}</p>
                    <h3>{stat.value}</h3>
                </div>
            ))}
        </div>
    )
}