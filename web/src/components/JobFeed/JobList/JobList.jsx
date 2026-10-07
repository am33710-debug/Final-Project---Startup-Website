import { useState, useEffect } from 'react';
import axios from 'axios';

import JobCard from '../JobCard/JobCard';

import './JobList.css';

export default function JobList({ visibleJobs, setSelectedJob, view }) {
    if (visibleJobs.length === 0)
        return <div className='no-jobs'>No jobs found</div>;

    return(
        <div className={`job-list ${view}`}>
            {visibleJobs.map(job => (
                <JobCard key={job._id} job={job} setSelectedJob={setSelectedJob}/>
            ))}
        </div>
    )
}