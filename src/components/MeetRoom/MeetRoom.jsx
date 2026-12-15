import { useEffect } from 'react'
import { RealtimeKitProvider, useRealtimeKitClient } from '@cloudflare/realtimekit-react'
import { RtkMeeting } from '@cloudflare/realtimekit-react-ui'
import './MeetRoom.css'

// The video screen, over the whole window (a call needs more room than the card has). It joins
// with the personal token the server made, and calls `onLeave` when the person leaves.
export default function MeetRoom({ authToken, onLeave }) {
  const [meeting, initMeeting] = useRealtimeKitClient()

  useEffect(() => {
    initMeeting({ authToken, defaults: { audio: true, video: true } })
  }, [authToken, initMeeting])

  useEffect(() => {
    if (!meeting) return undefined
    meeting.self.on('roomLeft', onLeave)
    return () => meeting.self.removeListener?.('roomLeft', onLeave)
  }, [meeting, onLeave])

  return (
    <div className="meet-room">
      {meeting ? (
        <RealtimeKitProvider value={meeting}>
          <RtkMeeting mode="fill" meeting={meeting} showSetupScreen={true} />
        </RealtimeKitProvider>
      ) : (
        <p className="meet-room-note">Opening your video meeting…</p>
      )}
    </div>
  )
}
