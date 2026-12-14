import { Route, Routes } from 'react-router'
import Layout from './components/Layout.jsx'
import ChangePassword from './pages/ChangePassword/ChangePassword.jsx'
import Help from './pages/Help/Help.jsx'
import Home from './pages/Home/Home.jsx'
import NotFound from './pages/NotFound/NotFound.jsx'
import Login from './pages/Login/Login.jsx'
import Schedule from './pages/Schedule/Schedule.jsx'
import Signup from './pages/Signup/Signup.jsx'

export default function App() {
  return (
    <Routes>
      <Route index element={<Home />} />
      <Route path="schedule" element={<Schedule />} />
      <Route element={<Layout />}>
        <Route path="login" element={<Login />} />
        <Route path="signup" element={<Signup />} />
        <Route path="password" element={<ChangePassword />} />
        <Route path="help" element={<Help />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
