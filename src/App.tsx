import ContactSupport from './components/ContactSupport'
import PublicLibrary from './pages/PublicLibrary'
import { Navigate, Route, Routes } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import Classes from './pages/Classes'
import Assignments from './pages/Assignments'
import Settings from './pages/Settings'
import AppLayout from './components/AppLayout'
import Discussions from './pages/Discussions'
import ResourceCentre from './pages/ResourceCentre'
import Login from './pages/Login'
import ProtectedRoute from './components/ProtectedRoute'
import RoleRoute from './components/RoleRoute'
import OwnerDashboard from './pages/OwnerDashboard'
import UsersRoles from './pages/UsersRoles'
import TeachersForum from './pages/TeachersForum'
import TeacherSupport from './pages/TeacherSupport'
import OwnerSupportInbox from './pages/OwnerSupportInbox'
import Landing from './pages/Landing'
import OfflineResources from './components/OfflineResources'  

export default function App() {
  return (
    <><Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/library" element={<PublicLibrary />} />
      <Route path="/library/:id" element={<PublicLibrary />} />
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/classes" element={<Classes />} />
          <Route path="/assignments" element={<Assignments />} />
          <Route path="/discussions" element={<Discussions />} />
          <Route path="/resources" element={<ResourceCentre key="browse" />} />
          <Route element={<RoleRoute allowedRoles={['teacher', 'platform_owner']} />}>
            <Route path="/resources/manage" element={<ResourceCentre key="manage" manage />} />
          </Route>
          <Route path="/settings" element={<Settings />} />
          <Route element={<RoleRoute allowedRoles={['teacher']} />}>
            <Route path="/support" element={<TeacherSupport />} />
          </Route>
        </Route>

        <Route element={<RoleRoute allowedRoles={['platform_owner']} />}>
          <Route path="/owner" element={<OwnerDashboard />} />
          <Route path="/owner/users" element={<UsersRoles />} />
          <Route path="/owner/teachers" element={<TeachersForum />} />
          <Route path="/owner/support" element={<OwnerSupportInbox />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes><ContactSupport/><OfflineResources/></>
  )
}

