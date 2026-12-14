import { Route, Routes } from 'react-router'
import Layout from './components/Layout.jsx'
import Appointments from './pages/Appointments/Appointments.jsx'
import ChangePassword from './pages/ChangePassword/ChangePassword.jsx'
import Help from './pages/Help/Help.jsx'
import ForgotPassword from './pages/ForgotPassword/ForgotPassword.jsx'
import Home from './pages/Home/Home.jsx'
import NotFound from './pages/NotFound/NotFound.jsx'
import Meet from './pages/Meet/Meet.jsx'
import Login from './pages/Login/Login.jsx'
import ResetPassword from './pages/ResetPassword/ResetPassword.jsx'
import Schedule from './pages/Schedule/Schedule.jsx'
import Signup from './pages/Signup/Signup.jsx'

export default function App() {
  return (
    <Routes>
      <Route index element={<Home />} />
      <Route path="schedule" element={<Schedule />} />
      <Route path="meet/:room" element={<Meet />} />
      <Route element={<Layout />}>
        <Route path="login" element={<Login />} />
        <Route path="signup" element={<Signup />} />
        <Route path="appointments" element={<Appointments />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password" element={<ResetPassword />} />
        <Route path="password" element={<ChangePassword />} />
        <Route path="help" element={<Help />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
