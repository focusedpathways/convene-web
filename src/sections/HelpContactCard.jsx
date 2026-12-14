export default function HelpContactCard() {
  return (
    <section>
      <h2 className="help-heading">The contact card</h2>
      <p>The home page is a contact card. From it you can:</p>
      <ul className="help-list">
        <li>select a phone number to call, or the email address to write</li>
        <li>select the web address to read the person’s professional profile</li>
        <li>
          select Save to contacts, then open the downloaded file, to keep their photo, numbers,
          email and links
        </li>
        <li>select Join call / Log in to log in</li>
        <li>
          select Share card to send the card to someone. If your device cannot share, the link is
          copied for you.
        </li>
      </ul>
      <p>
        Schedule a visit opens a calendar where you pick a day, a time and a session, enter your
        first and last name, email and any notes, and review everything before confirming. Only
        times that are really open are shown, and a session too long for the time you chose is
        switched off. Free sessions are booked right away, a confirmation is emailed, and an Add to
        calendar button saves the visit to your calendar; paid sessions cannot be booked yet. A
        saved contact does not change when the card is updated.
      </p>
    </section>
  )
}
