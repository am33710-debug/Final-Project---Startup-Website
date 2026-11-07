import { useNavigate } from 'react-router-dom';

import mentorMedia from '../../assets/mentor-smedia.png';

import ian from '../../assets/mentor-imgs/ian.png';
import maya from '../../assets/mentor-imgs/maya.png';
import alex from '../../assets/mentor-imgs/alex.png';
import keira from '../../assets/mentor-imgs/keira.png';
import dominic from '../../assets/mentor-imgs/dominic.png';
import james from '../../assets/mentor-imgs/james.png';

import './About.css';

export default function About() {
    const navigate = useNavigate();

    return (
        <div>
            <div id='head-container'>
                <h1>Meet our team members</h1>
                <p>We focus on the details of everything we do, to help businesses</p>
                <button className='btn-primary' onClick={() => navigate('/contact')}>→ Get in touch</button>
            </div>

            <div id='team'>
                <div className='mentor-card-about'>
                    <img src={ian} id='person'/>
                    <h2 id='name'>Ian Sorell</h2>
                    <p id='role'>CEO</p>
                    <p id='desc'>Traveller, seeking new cultures</p>
                    <img src={mentorMedia}/>
                </div>

                <div className='mentor-card-about'>
                    <img src={maya} id='person'/>
                    <h2 id='name'>Maya Matt</h2>
                    <p id='role'>Founder</p>
                    <p id='desc'>Pop music lover, seeking joy</p>
                    <img src={mentorMedia}/>
                </div>

                <div className='mentor-card-about'>
                    <img src={alex} id='person'/>
                    <h2 id='name'>Alex Jensen</h2>
                    <p id='role'>CTO</p>
                    <p id='desc'>Bookworm, creative software developer</p>
                    <img src={mentorMedia}/>
                </div>

                <div className='mentor-card-about'>
                    <img src={keira} id='person'/>
                    <h2 id='name'>Keira Battye</h2>
                    <p id='role'>Product Designer</p>
                    <p id='desc'>Creative painter</p>
                    <img src={mentorMedia}/>
                </div>

                <div className='mentor-card-about'>
                    <img src={dominic} id='person'/>
                    <h2 id='name'>Dominic Game</h2>
                    <p id='role'>3D Artist</p>
                    <p id='desc'>Football enthusiast, enjoys movies</p>
                    <img src={mentorMedia}/>
                </div>

                <div className='mentor-card-about'>
                    <img src={james} id='person'/>
                    <h2 id='name'>James Vial</h2>
                    <p id='role'>Head of Front-End</p>
                    <p id='desc'>Culinary artist, exploring new flavors, skilled in cooking</p>
                    <img src={mentorMedia}/>
                </div>
            </div>
        </div>
    )
}