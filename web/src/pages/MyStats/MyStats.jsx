import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';

import InfoCard from '../../components/InfoCard/InfoCard';
import AboutCard from '../../components/AboutCard/AboutCard';
import Graph from '../../components/Graph/Graph';
import Overview from '../../components/Overview/Overview';

import './MyStats.css';

export default function MyStats() {
    const { mentor, setMentor } = useOutletContext();
    const [activeFilter, setActiveFilter] = useState('assigned'); // default shown stat on the graph

    return (
        <div id='my-stats'>
            <h2 id='assignedJobs'>My Stats</h2>

            <div id='my-stats-middle'>
                <InfoCard mentor={mentor}/>
                <AboutCard mentor={mentor} setMentor={setMentor}/>
            </div>

            <div id='my-stats-bottom'>
                <Graph activeFilter={activeFilter} role='mentor'/>
                <Overview activeFilter={activeFilter} setActiveFilter={setActiveFilter} role='mentor'/>
            </div>
        </div>
    )
}