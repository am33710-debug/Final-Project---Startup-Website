import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';

import './DashboardHome.css'

import AssignedJobs from '../../components/DashboardHome/AssignedJobs/AssignedJobs';
import PendingJobs from '../../components/DashboardHome/PendingJobs/PendingJobs';
import ApplicationsSent from '../../components/DashboardHome/ApplicationsSent/ApplicationsSent';

export default function DashboardHome() {
    const { mentor } = useOutletContext(); // taken from main Dashboard page, as it holds logged in mentor data
    // This state will be used to determine the filter in the component AssignedJobs
    const [activeStatus, setActiveStatus] = useState("all"); 

    return (
        <div className='dashboard-home'>
            <div id='main-table'>
                <AssignedJobs 
                mentorId={mentor?._id}
                activeStatus={activeStatus} 
                setActiveStatus={setActiveStatus}
                />
            </div>

            <div id='extra-tables'>
                <PendingJobs mentorId={mentor?._id}/>
                <ApplicationsSent mentorId={mentor?._id}/>
            </div>
        </div>
    )
}