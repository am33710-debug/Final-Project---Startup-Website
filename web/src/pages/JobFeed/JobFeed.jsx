import { useState, useEffect } from 'react';
import axios from 'axios';
import { useLocation } from 'react-router-dom';

import JobList from '../../components/JobFeed/JobList/JobList';
import ApplyModal from '../../components/JobFeed/ApplyModal/ApplyModal';

import './JobFeed.css';

import formation from '../../assets/formation-icon.png';

export default function JobFeed() {
    const [jobs, setJobs] = useState(null);
    const [error, setError] = useState(false);
    const [selectedJob, setSelectedJob] = useState(null) // job shown in modal
    const [view, setView] = useState('grid'); // modal state
    const location = useLocation(); // catch the state passed from Topbar search bar and open modal 

    // sort/filter/skills states
    const [sortBy, setSortBy] = useState('all'); // default value
    const [skill, setSkill] = useState('all');
    const [filterBy, setFilterBy] = useState('all');

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) return;

        axios.get('/jobs?status=Open', {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => setJobs(Array.isArray(res.data) ? res.data : [])) // if res.data is an array use it, otherwise use an empty one
            .catch(err => {
                console.log("Error fetching jobs:", err);
                setError(true);
            });
    }, []);

    // This useEffect constantly checks if a state is being passed down do this page, and if so, catches it
    useEffect(() => {
        const openJob = location.state?.openJob;
        if (openJob) {
            setSelectedJob(openJob);
            // clear the state so upon refreshing the modal doesn't reopen:
            window.history.replaceState({}, document.title); 
        }
    }, [location.state]);

    if (error) return <div id='job-feed-message'>Couldn't load jobs</div>;
    if (!jobs) return <div id='job-feed-message'>Loading...</div>;

    // Functions for sort/filter/skill 
    // Returns a new array with skill, filter and sort applied (original jobs stays untouched)
    const getVisibleJobs = () => {
        let result = [...jobs];

        // Skills Required
        if (skill !== 'all') {
            result = result.filter(job => job.skillsRequired?.includes(skill));
        }

        // Filter By (date)
        if (filterBy === 'Newest') {
            result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        } else if (filterBy === 'Oldest') {
            result.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        }

        // Sort By
        if (sortBy === 'Company') {
            result.sort((a, b) => a.companyId.startupName.localeCompare(b.companyId.startupName));
        } else if (sortBy === 'Popular') { // won't work as we haven't defined what means by Popular
            result.sort((a, b) => b.applicationsCount - a.applicationsCount);
        }

        return result;
    }

    const visibleJobs = getVisibleJobs();

    // Function that changes the formation type (of the JobCards)
    const handleFormation = () => {
        setView(prev => (prev === 'grid' ? 'list' : 'grid'));
    }

    return (
        <div className='job-feed'>
            <h2>Jobs for you</h2>

            <div id='options'>
                <div className='left-side-options'>
                    <div id='sort' className='option-select'>
                        <label>Sort By: </label> {/* This is sorting */}

                        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                            <option value='Company'>Company</option>
                            <option value='Popular'>Popular</option>
                        </select>
                    </div>

                    <div id='category' className='option-select'>
                        <label>Skills Required: </label> {/* This is filtering */}

                        <select value={skill} onChange={(e) => setSkill(e.target.value)}>
                            <option value='all'>All</option>
                            <option value='NodeJS'>NodeJS</option>
                            <option value='React'>React</option>
                            <option value='Finance'>Finance</option>
                        </select>
                    </div>
                </div>

                <div className='right-side-options'>
                    <div id='filter' className='option-select'>
                        <label>Filter By: </label> {/* This is sorting too */}

                        <select value={filterBy} onChange={(e) => setFilterBy(e.target.value)}>
                            <option value='Newest'>Newest</option>
                            <option value='Oldest'>Oldest</option>
                        </select>
                    </div>

                    <div id='card-formation-option' onClick={handleFormation}>
                        <img src={formation}/>
                    </div>
                </div>
            </div>

            <JobList visibleJobs={visibleJobs} setSelectedJob={setSelectedJob} view={view}/>
            {/* These props are passed so we can make the modal inside JobList's JobCard */}
            {/* notice not using the original jobs as we need to apply filters to it thus not change the original values */}

            {selectedJob && (
                <ApplyModal 
                job={selectedJob} 
                onClose={() => setSelectedJob(null)} 
                setSelectedJob={setSelectedJob}
                />
            )}
        </div>
    )
}