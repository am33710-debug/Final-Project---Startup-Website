import './ViewMore.css';

import closebtn from '../../assets/closebtn.png';

export default function ViewMore({ job, onClose}) {
    const company = job.companyId;

    return (
        <div className='modal'>
            <div className='modal-box'>
                <div className='modal-header'>
                    <img className='modal-logo' src={company?.logo}/>
                    <span className='modal-company'>{company?.startupName}</span>
                    <button className='modal-x' onClick={onClose} aria-label='Close'>
                        <img src={closebtn}/>
                    </button>
                </div>

                <h3 className='modal-title'>{job.title}</h3>
                <p className='modal-desc'>{job.description}</p>
            </div>
        </div>
    )
}