import {BrowserRouter, Route, Routes} from 'react-router-dom';
import Land from './pages/Land';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import Cdashboard from './pages/dashboards/Cdashboard';
import Fdashboard from './pages/dashboards/Fdashboard';
import Project from './pages/project/Project';
import CreateProject from './components/project/CreateProject';
import EditProject from './components/project/EditProject';
import Profile from './pages/profile/profile';

function App() {
  const token=localStorage.getItem('token');
  console.log(token?.length);

  return(
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Land/>} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/cdashboard" element={<Cdashboard />} />
          <Route path="/fdashboard" element={<Fdashboard />} />
          <Route path="/project/:id" element={<Project />} />
          <Route path="/createproject" element={<CreateProject/>} />
          <Route path="/editproject/:id" element={<EditProject />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
