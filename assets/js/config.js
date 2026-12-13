/**
 * ==========================================================================
 * WEDDING CONFIGURATION
 * Edit this file to personalize couple details, events, contacts, and media.
 * ==========================================================================
 */
const jennyFamilyDeskNumber = "+919413821007";
const priyanshFamilyDeskNumber = "+919429308536";

window.WEDDING_CONFIG = {
  pageTitle: "Jenny & Priyansh — Wedding Invitation | Arawali Ananta, Sadadi",
  metaDescription:
    "You are cordially invited to celebrate the royal wedding of Jenny and Priyansh at Arawali Ananta, Sadadi (Sadri), Rajasthan on 15th & 16th February 2027.",

  auspiciousMantra: "|| श्री गणेशाय नमः ||",
  hostsDisplay: {
    firstName: "Family of Jenny",
    secondName: "Family of Priyansh"
  },
  inviteLead:
    "cordially invite you to grace the auspicious occasion of the wedding celebration of",
  groom: {
    firstName: "Jenny",
    displayName: "JENNY",
    lineage: "D/o Mrs. Pushpa and Suresh Rathi"
  },
  bride: {
    firstName: "Priyansh",
    displayName: "PRIYANSH",
    lineage: "S/o Mrs. Rekha and Rajesh Kela"
  },
  blessingText:
    "and to bless the couple as they embark upon their beautiful journey of togetherness.",

  saveTheDate: {
    eyebrow: "SAVE THE DATE",
    coupleTitle: "Jenny Weds Priyansh",
    datesLine: "15 & 16 February 2027",
    cityLine: "Arawali Ananta • Sadadi, Rajasthan",
    hintText: "✨ SCRATCH TO REVEAL THE DATE ✨",
    revealedMessage: "🎉 We can't wait to celebrate with you!"
  },

  timeline: {
    eyebrow: "WEDDING TIMELINE",
    title: "15–16 February 2027",
    events: [
      {
        side: "right",
        emoji: "🏰",
        title: "Check-in & Welcome",
        dateTime: "15 Feb | 06:00 AM onwards",
        venue: "Arawali Ananta"
      },
      {
        side: "left",
        emoji: "🪔",
        title: "Vinayak Sthapna",
        dateTime: "15 Feb | 08:00 AM"
      },
      {
        side: "right",
        emoji: "💛",
        title: "Carnival",
        dateTime: "15 Feb | 11:00 AM to 2:00 PM",
        venue: "Pool Side"
      },
      {
        side: "left",
        emoji: "🎶",
        title: "Sangeet",
        dateTime: "15 Feb | 07:00 PM onwards"
      },
      {
        side: "right",
        emoji: "✨",
        title: "Mandhetani",
        dateTime: "16 Feb | 11:30 AM to 2:30 PM"
      },
      {
        side: "left",
        emoji: "🎺",
        title: "Baraat Procession",
        dateTime: "16 Feb | 06:30 PM to 08:00 PM",
        venue: "Resort Porch"
      },
      {
        side: "right",
        emoji: "🌸",
        title: "Barat Swagat & Jaimala",
        dateTime: "16 Feb | 8:00 PM"
      },
      {
        side: "left",
        emoji: "🥂",
        title: "Reception",
        dateTime: "16 Feb | 8:30 PM Onwards",
        venue: "Grand Lawn"
      },
      {
        side: "right",
        emoji: "🔥",
        title: "Phere",
        dateTime: "16 Feb | 11:00 PM",
        venue: "Pool Side"
      }
    ]
  },

  gallery: {
    eyebrow: "CAPTURED MOMENTS",
    title: "Our Gallery",
    images: [
      { src: "assets/images/woods.webp", alt: "Jenny and Priyansh together beneath the trees" },
      { src: "assets/images/beach.webp", alt: "Walking by the sea at sunset" },
      { src: "assets/images/hills.webp", alt: "A quiet moment in the hills" },
      { src: "assets/images/palace.webp", alt: "A walk through palace arches" },
      { src: "assets/images/forest.webp", alt: "Holding hands in the woods" },
      { src: "assets/images/desert.webp", alt: "Evening in the dunes" },
      { src: "assets/images/boat-illustration.webp", alt: "Illustration of Jenny and Priyansh on a boat at dusk" }
    ]
  },

  functions: {
    eyebrow: "CELEBRATE WITH US",
    title: "The Functions",
    cards: [
      {
        theme: "theme-vinayak",
        kicker: "DAY ONE • MORNING",
        title: "Vinayak Sthapna",
        date: "15 February 2027",
        time: "8:00 AM"
      },
      {
        theme: "theme-carniwal",
        kicker: "DAY ONE • MIDDAY",
        title: "Carnival",
        date: "15 February 2027",
        time: "11:00 AM – 2:00 PM",
        venue: "Pool Side",
        attire: "Shades of Yellow & Ivory",
        videoSrc: ""
      },
      {
        theme: "theme-dj",
        kicker: "DAY ONE • EVENING",
        title: "Sangeet",
        date: "15 February 2027",
        time: "7:00 PM Onwards"
      },
      {
        theme: "theme-mandhetani",
        kicker: "DAY TWO • MIDDAY",
        title: "Mandhetani",
        date: "16 February 2027",
        time: "11:30 AM – 2:30 PM"
      },
      {
        theme: "theme-baraat",
        kicker: "DAY TWO • TWILIGHT",
        title: "Baraat Procession",
        subtitle: "Royal Dhol & Celebratory March",
        date: "16 February 2027",
        time: "6:30 PM – 8:00 PM",
        venue: "Resort Porch",
        attire: "Royal Ethnic & Safas",
        videoSrc: ""
      },
      {
        theme: "theme-jaimala",
        kicker: "DAY TWO • EVENING",
        title: "Barat Swagat & Jaimala",
        date: "16 February 2027",
        time: "8:00 PM"
      },
      {
        theme: "theme-reception",
        kicker: "DAY TWO • GALA NIGHT",
        title: "Reception",
        subtitle: "Starlit Toast & Candlelight Feast",
        date: "16 February 2027",
        time: "8:30 PM Onwards",
        venue: "Grand Lawn",
        attire: "Black Tie & Regal Couture",
        videoSrc: ""
      },
      {
        theme: "theme-phere",
        kicker: "DAY TWO • NIGHT",
        title: "Phere",
        subtitle: "Sacred Vows Under the Sky",
        date: "16 February 2027",
        time: "11:00 PM",
        venue: "Pool Side",
        attire: "Traditional Heritage Silks"
      }
    ]
  },

  farewell: {
    title: "Farewell with Blessings",
    subtitle: "Three days together, memories for a lifetime. Leave us with your blessings.",
    coupleMonogram: "JENNY & PRIYANSH",
    schedule: {
      dayLabel: "On",
      dayValue: "Wednesday",
      dateNum: "17th",
      monthYear: "FEBRUARY 2027",
      timeLabel: "Morning",
      timeValue: "08:00 – 11:00 AM"
    },
    venueEyebrow: "VENUE",
    venueTitle: "Brunch – Pool Side",
    venueNote: "Brunch and check-out",
    closingNote: "Thank you for making these days ours to remember. Travel safe."
  },

  venue: {
    eyebrow: "JOIN US AT",
    title: "Arawali Ananta",
    subtitle: "Sadadi (Sadri), Rajasthan",
    fullAddress:
      "Arawali Ananta Elite, Falna Road, Sadri (Sadadi), District Pali, Rajasthan 306702, India",
    airportTitle: "Nearest Airport",
    airportText: "Udaipur Maharana Pratap Airport (UDR) — approx. 60 km",
    railTitle: "Nearest Railway Station",
    railText: "Falna Railway Station — 28 km, roughly 35 minutes by road",
    weatherTitle: "Weather",
    weatherText:
      "February evenings in the Aravalli hills are pleasantly cool. Carry a light shawl or jacket.",
    helpTitle: "For Any Help",
    contacts: [
      {
        name: "Jenny's Family Desk",
        label: `INDIA ${jennyFamilyDeskNumber}`,
        href: `tel:${jennyFamilyDeskNumber}`
      },
      {
        name: "Priyansh's Family Desk",
        label: `INDIA ${priyanshFamilyDeskNumber}`,
        href: `tel:${priyanshFamilyDeskNumber}`
      }
    ],
    quote: "Pack your bags and join us for the celebration",
    mapsDirectionsUrl:
      "https://maps.google.com/?q=Arawali+Ananta+Elite+Sadri+Ranakpur+Rajasthan",
    mapsEmbedUrl:
      "https://maps.google.com/maps?q=Arawali%20Ananta%20Elite%20Sadri%20Rajasthan&t=&z=14&ie=UTF8&iwloc=&output=embed"
  },

  rsvp: {
    whatsappNumber: jennyFamilyDeskNumber
  },

  media: {
    // Local audio path served with HTTP byte-range support (ensure licensing if hosting publicly)
    introVideoDesktop: "",
    introVideoMobile: "",
    bgMusicSrc: "assets/audio/kesariya.mp3",
    bgMusicStartSec: 6,
    bgMusicVolume: 0.55
  }
};
