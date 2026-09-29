import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import axios from 'axios';

import './Graph.css';

export default function Graph({ activeFilter }) { // activeFilter = type(assigned, finished, applied)
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) return;

        setLoading(true);
        axios.get(`/applications/stats/monthly?type=${activeFilter}`, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => {
                setData(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.log("Error fetching monthly stats:", err);
                setLoading(false);
            })
    }, [activeFilter]); // run whenever activeFilter changes thus when we click a different field on the chart next to the graph

    return (
        <div id="graph-card">
            <h2>Performance</h2>
            {loading ? (
                <p>Loading chart...</p>
            ) : data.length === 0 ? (
                <p>No data available yet.</p>
            ) : (
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={data}>
                        <CartesianGrid strokeDasharray='3 3'/>
                        <XAxis dataKey='month'/>
                        <YAxis/>
                        <Tooltip/>
                        <Line type='monotone' dataKey='count' stroke='#6c5ce7' strokeWidth={2}/>
                    </LineChart>
                </ResponsiveContainer>
            )}
        </div>
    )
}