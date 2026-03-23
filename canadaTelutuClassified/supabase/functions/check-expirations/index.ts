import { serve } from "std/http/server.ts"
import { createClient } from "supabase"
import { getAdExpirationReminderEmail, getAdExpiredEmail } from "../_shared/templates.ts"

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')

serve(async (_req: Request) => {
  const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!)

  try {
    // 1. Handle Expirations (Status update and email)
    const { data: expiredListings, error: expireError } = await supabase
      .from('listings')
      .select('id, title, user_id, contact_email, profiles(email, full_name)')
      .eq('status', 'active')
      .lt('expires_at', new Date().toISOString())

    if (expireError) throw expireError

    for (const listing of expiredListings) {
      // Update status
      await supabase.from('listings').update({ status: 'expired' }).eq('id', listing.id)

      // Send email
      const email = listing.contact_email || (listing.profiles as { email: string }[])?.[0]?.email
      if (email) {
        await sendEmail(email, 'Your Ad has Expired', getAdExpiredEmail(listing.title, listing.id))
      }
    }

    // 2. Handle Reminders (7d, 3d, 24h)
    const intervals = [7, 3, 1]
    for (const days of intervals) {
      const targetDate = new Date()
      targetDate.setDate(targetDate.getDate() + days)
      const dateString = targetDate.toISOString().split('T')[0] // Just the date part

      const { data: reminderListings, error: reminderError } = await supabase
        .rpc('get_listings_expiring_on', { target_date: dateString })

      if (reminderError) throw reminderError

      for (const listing of reminderListings) {
        const email = listing.contact_email || listing.owner_email
        if (email) {
          await sendEmail(email, `Your Ad is Expiring in ${days} day${days === 1 ? '' : 's'}`, getAdExpirationReminderEmail(listing.title, days))
        }
      }
    }

    return new Response(JSON.stringify({ success: true }), { headers: { 'Content-Type': 'application/json' } })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error)
    return new Response(JSON.stringify({ error: errorMessage }), { status: 500, headers: { 'Content-Type': 'application/json' } })
  }
})

async function sendEmail(to: string, subject: string, html: string) {
  return await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${RESEND_API_KEY}`,
    },
    body: JSON.stringify({
      from: 'Notifications <notifications@canadateluguclassifieds.com>',
      to,
      subject,
      html,
    }),
  })
}
