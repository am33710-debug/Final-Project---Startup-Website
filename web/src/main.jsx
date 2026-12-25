import ReactDOM from 'react-dom/client';
import { BrowserRouter as Router,Routes,Route } from 'react-router-dom';

import App from './App'; // layout: navbar + outlet + footer
import Home from './pages/Home/Home';
import About from './pages/About/About';
import Contact from './pages/Contact/Contact';

import Login from './pages/Login/Login';
import Register from './pages/Register/Register';
import MentorAccSetup from './pages/MentorAccSetup/MentorAccSetup';
import StartupAccSetup from './pages/StartupAccSetup/StartupAccSetup';
import Dashboard from './pages/Dashboard/Dashboard';
import DashboardHome from './pages/DashboardHome/DashboardHome';
import MyStats from './pages/MyStats/MyStats';
import JobFeed from './pages/JobFeed/JobFeed';
import Mentors from './pages/Mentors/Mentors';
import MentorDetails from './pages/MentorDetails/MentorDetails';
import Jobs from './pages/Jobs/Jobs';
import AIAssistant from './pages/AIAssistant/AIAssistant';

// For dark mode - keeps the dark mode after a refresh even on pages without the theme button, like Login
document.documentElement.setAttribute('data-theme', localStorage.getItem('theme') || 'light');


const root = ReactDOM.createRoot(document.getElementById('root')).render(
  <Router>
    <Routes>
      {/* Routes WITH navbar/footer */}
      <Route path='/' element={<App/>}>
        <Route index element={<Home/>}/>
        <Route path='home' element={<Home/>}/>
        <Route path='about' element={<About/>}/>
        <Route path='contact' element={<Contact/>}/>
        <Route path='*' element={<h1>404 Not Found</h1>}/>
      </Route>

      {/* Routes WITHOUT navbar/footer */}
      <Route path='login' element={<Login/>}/>
      <Route path='register' element={<Register/>}/>
      <Route path='register/mentor-details' element={<MentorAccSetup/>}/>
      <Route path='register/startup-details' element={<StartupAccSetup/>}/>
      <Route path='dashboard' element={<Dashboard/>}>
        <Route index element={<DashboardHome/>}/>
        <Route path='my-stats' element={<MyStats/>}/>
        <Route path='job-feed' element={<JobFeed/>}/>
        <Route path='mentors' element={<Mentors/>}/>
        <Route path='mentors/:mentorId' element={<MentorDetails/>}/>
        <Route path='jobs' element={<Jobs/>}/>
        <Route path='ai-assistant' element={<AIAssistant/>}/>
        <Route path='*' element={<h2>Page not found</h2>}/>
      </Route>
    </Routes>
  </Router>
);