---
# Required
title: "#securitynative Kick-Off Event"

# Optional
subtitle: "The very first securitynative community gathering"

# Optional (defaults to "securitynative")
series: "securitynative"

# Optional (e.g. "2025 Q4")
edition: "Kickoff Event"

# Required
# (Astro coerce.date() supports YAML date or date-time strings)
dateStart: 2025-12-16

# Optional
# If omitted, event is treated as single-day in most views
# dateEnd: 2026-10-10

# Optional
# If omitted, the site computes status from dates automatically
# status: upcoming # one of: upcoming | past | cancelled

# Optional reference to a location entry
location: locations/LIT_OIC

# Optional event timezone (IANA name, e.g. "Europe/Berlin")
timezone: "Europe/Vienna"

# Optional
# capacity: 200

# Optional recap/stats (typically used for past events)
attendeeCount: 35
rsvpCount: 60
talkCount: 2
speakerCount: 4
# sponsorCount: 0

# Optional agenda / time plan
timePlan:
   - time: "18:00"
     title: "Doors open"
#     description: "<Optional description>"
#     # optional reference to a talk entry
#     # talk: talks/some-talk-slug
   - time: "18:30"
     title: "Introduction"
     
   - time: "18:45"
     title: "Tracking the Traktors"
     talk: "/talks/tracking-the-traktors"
     
   - time: "19:15"
     title: "Short Break"
     
   - time: "19:30"
     title: "Attack-Defense in CloudNative"
     talk: "/talks/attack-defense-in-cloudnative"
  
   - time: "20:00"
     title: "Networking"

# Optional URLs
# registrationUrl: "https://example.com/register"
# ticketUrl: "https://example.com/tickets"
# cfpUrl: "https://example.com/cfp"

# Optional; defaults to false
cfpOpen: false

# Optional
# scheduleUrl: "https://example.com/schedule"

# Optional sponsors list
# sponsors:
#   - name: "<Sponsor name>"
#     # tier: community # one of: community | bronze | silver | gold | platinum | partner
#     # url: "https://example.com"
#     # logoPath: "/uploads/sponsors/<logo>.svg"

# Optional hero and gallery images (public paths starting with /)
#heroImagePath: ""
galleryPaths:
   - "/uploads/events/securitynative-dec25/talk_overview_dec25.png"
#   - "/uploads/events/<event-slug>/02.jpg"

# Optional additional links
# links:
#   - label: "Website"
#     url: "https://example.com"
#   - label: "Code of Conduct"
#     url: "https://example.com/code-of-conduct"

# Optional Sessionize integration
# sessionize:
#   # defaults to false
#   enabled: false
#   # Sessionize event ID used in their API URLs
#   # id: "<sessionize-event-id>"
#   # defaults to "GridSmart"
#   view: "GridSmart"
#   # optional; falls back to event.timezone
#   # timezone: "Europe/Berlin"
#   # optional mapping from Sessionize session ID -> local talk entry
#   # sessionIdToTalk:
#   #   "14022": talks/stub-linked-talk

# Optional: hide the recap stats card UI even if stats exist (defaults to false)
# hideRecapStats: false
---

The kickoff event for the #securitynative community has concluded! It was a fantastic evening filled with insightful talks,
engaging discussions, and great networking opportunities.
We had the pleasure of hosting 35 attendees who came together to share their passion for security and native technologies.
