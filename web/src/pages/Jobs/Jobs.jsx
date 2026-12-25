import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import axios from 'axios';

import './Jobs.css';

import JobList from '../../components/JobFeed/JobList/JobList';
import NewJob from '../../components/NewJob/NewJob';
import ViewMore from '../../components/ViewMore/ViewMore';

export default function Jobs() {
    const [jobs, setJobs] = useState(null);
    const [selectedJob, setSelectedJob] = useState(null); // for modal - ViewMore to appear alongside component rendering
    const [createJob, setCreateJob] = useState(null); // for modal - NewJob to appear
    const [error, setError] = useState(false);
    const { startup } = useOutletContext();

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token || !startup?._id) return;

        axios.get(`/jobs/startup/${startup._id}`, {
            headers: { Authorization: `Bearer ${token}`}
        })
            .then(res => setJobs(res.data))
            .catch(err => {
                console.log("Error fetching jobs:", err);
                setError(true);
            })
    }, [startup?._id, jobs]);

    if (error) return <div>Couldn't load jobs</div>
    if (!jobs) return <div>Loading...</div>

    return(
        <div>
            <div id='top-span'>
                <h2 id='assignedJobs'>Your Startup Jobs</h2>

                <button onClick={() => setCreateJob(true)}>+ Create New Job</button>
            </div>

            <div id='middle-span'>
                <JobList 
                visibleJobs={jobs}
                setSelectedJob={setSelectedJob}
                view='startup-view'
                startupView
                />
            </div>

            {selectedJob && (
                <ViewMore
                job={selectedJob}
                onClose={() => setSelectedJob(null)}
                />
            )}

            {createJob && (
                <NewJob
                company={startup}
                onClose={() => setCreateJob(null)}
                />
            )}
        </div>
    )
}