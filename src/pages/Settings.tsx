import { useEffect, useState } from 'react'
import { CheckCircle, Lock, User } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { getCurrentUserRole, type UserRole } from '../lib/userRole'

export default function Settings() {
  const [userRole, setUserRole] = useState<UserRole | null>(null)
  const [phone,setPhone]=useState('26776993816'),[welcome,setWelcome]=useState(''),[announcement,setAnnouncement]=useState('')
  useEffect(()=>{if(userRole==='platform_owner')void supabase.from('olp_support_settings').select('*').eq('id',1).single().then(({data,error})=>{if(error){setMessage(error.message);return}if(data){setPhone(data.support_phone);setWelcome(data.welcome_message);setAnnouncement(data.announcement)}})},[userRole])
  async function saveSupport(){const {data,error}=await supabase.from('olp_support_settings').update({support_phone:phone,welcome_message:welcome,announcement}).eq('id',1).select('id');setMessage(error?.message||(!data?.length?'Settings were not saved.':'Platform settings saved.'))}
  const [password,setPassword]=useState('')
  const [message,setMessage]=useState('')
  const [busy,setBusy]=useState(false)
  async function savePassword(){if(password.length<8){setMessage('Enter at least eight characters.');return}setBusy(true);try{const {error}=await supabase.auth.updateUser({password});if(error)throw error;setPassword('');setMessage('Password updated.')}catch(e){setMessage(e instanceof Error?e.message:'Password update failed.')}finally{setBusy(false)}}
  const [connectionStatus, setConnectionStatus] = useState('Not tested')

  useEffect(() => {
    getCurrentUserRole().then(setUserRole)
  }, [])

  async function testSupabaseConnection() {
    setConnectionStatus('Testing...')

    try {
      const { error } = await supabase.auth.getSession()

      if (error) {
        setConnectionStatus(`Connection failed: ${error.message}`)
        return
      }

      setConnectionStatus('Connected to Supabase successfully')
    } catch {
      setConnectionStatus('Connection failed')
    }
  }

  return (
    <main className="main">
      <header className="topbar">
        <div>
          <p className="eyebrow">{userRole === "platform_owner" ? "PLATFORM ADMINISTRATION" : "ACCOUNT SETTINGS"}</p>
          <h1>Settings</h1>
        </div>
        <button className="avatar" type="button">CN</button>
      </header>

      <section className="welcome">
        <div>
          <p className="eyebrow">ACCOUNT SETTINGS</p>
          <h2>Manage your workspace.</h2>
          <p className="muted">
            Update your profile and workspace preferences.
          </p>
        </div>

        
      </section>

      <section className="content-grid">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Profile</h3>
              <p>Your account details and permissions.</p>
            </div>
            <User size={22} />
          </div>

          <div className="empty-state">
            <User size={34} />

            <strong>
              {userRole === 'platform_owner'
                ? 'Platform Owner'
                : userRole ?? 'Loading role...'}
            </strong>

            <p>
              {userRole
                ? `Signed in with ${userRole.replace('_', ' ')} access.`
                : 'Loading your account permissions...'}
            </p>
          </div>
        </div>

        <div className="panel quick">
          <h3>Preferences</h3>

          <div><Lock size={17}/><h3>Account security</h3><label>New password<input type="password" autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)}/></label><button type="button" disabled={busy} onClick={()=>void savePassword()}>Update password</button><p role="status">{message}</p></div>
          {userRole==="platform_owner"&&<div><h3>Support contact</h3><label>WhatsApp number (international digits)<input value={phone} onChange={e=>setPhone(e.target.value)}/></label><label>Welcome message<textarea value={welcome} onChange={e=>setWelcome(e.target.value)} maxLength={500}/></label><label>Public announcement<textarea value={announcement} onChange={e=>setAnnouncement(e.target.value)} maxLength={1000}/></label><button type="button" onClick={()=>void saveSupport()}>Save platform settings</button><p>Guided automatic responses enabled; no paid AI service.</p></div>}

          <button type="button" onClick={testSupabaseConnection}>
            <CheckCircle size={17} />
            <span>
              <strong>Test Supabase Connection</strong>
              <small>{connectionStatus}</small>
            </span>
          </button>
        </div>
      </section>
    </main>
  )
}
