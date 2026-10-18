import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';

import './DashboardHome.css'

import AssignedJobs from '../../components/DashboardHome/AssignedJobs/AssignedJobs';
import PendingJobs from '../../components/DashboardHome/PendingJobs/PendingJobs';
import ApplicationsSent from '../../components/DashboardHome/ApplicationsSent/ApplicationsSent';
import BestMentors from '../../components/DashboardHome/BestMentors/BestMentors';
import Graph from '../../components/Graph/Graph';

export default function DashboardHome() {
    const { mentor, role, startup } = useOutletContext(); // taken from main Dashboard page, as it holds logged in mentor data
    // This state will be used to determine the filter in the component AssignedJobs
    const [activeStatus, setActiveStatus] = useState("all"); 

    return (
        <div className='dashboard-home'>
            <div id='main-table'>
                <AssignedJobs 
                profileId={(role === 'mentor' ? mentor?._id : startup?._id)} 
                role={role}
                activeStatus={activeStatus} 
                setActiveStatus={setActiveStatus}
                />
            </div>

            <div id='extra-tables'>
                {(role === 'mentor') ?
                    <>
                        <PendingJobs profileId={(role === 'mentor' ? mentor?._id : startup?._id)}/> 
                        <ApplicationsSent profileId={(role === 'mentor' ? mentor?._id : startup?._id)}/>
                    </>    
                :
                    <>
                        <BestMentors/>
                        <Graph 
                        activeFilter={'finished'} 
                        role={role}
                        profileId={(role === 'mentor' ? mentor?._id : startup?._id)}
                        />
                    </>
                }
            </div>
        </div>
    )
}