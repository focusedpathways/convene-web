import { Route, Routes } from 'react-router'
import Layout from './components/Layout.jsx'
import Account from './pages/Account/Account.jsx'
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
import Settings from './pages/Settings/Settings.jsx'
import SettingsBrand from './pages/SettingsBrand/SettingsBrand.jsx'
import SettingsContact from './pages/SettingsContact/SettingsContact.jsx'
import SettingsAvailability from './pages/SettingsAvailability/SettingsAvailability.jsx'
import SettingsPolicies from './pages/SettingsPolicies/SettingsPolicies.jsx'
import SettingsService from './pages/SettingsService/SettingsService.jsx'
import SettingsServices from './pages/SettingsServices/SettingsServices.jsx'
import Signup from './pages/Signup/Signup.jsx'

export default function App() {
  return (
    <Routes>
      <Route index element={<Home />} />
      <Route path="schedule" element={<Schedule />} />
      <Route path="meet/:room" element={<Meet />} />
      <Route path="login" element={<Login />} />
      <Route path="signup" element={<Signup />} />
      <Route path="account" element={<Account />} />
      <Route path="password" element={<ChangePassword />} />
      <Route path="appointments" element={<Appointments />} />
      <Route path="settings" element={<Settings />} />
      <Route path="settings/brand" element={<SettingsBrand />} />
      <Route path="settings/availability" element={<SettingsAvailability />} />
      <Route path="settings/services" element={<SettingsServices />} />
      <Route path="settings/services/:id" element={<SettingsService />} />
      <Route path="settings/policies" element={<SettingsPolicies />} />
      <Route path="settings/contact" element={<SettingsContact />} />
      <Route path="forgot-password" element={<ForgotPassword />} />
      <Route path="reset-password" element={<ResetPassword />} />
      <Route element={<Layout />}>
        <Route path="help" element={<Help />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
