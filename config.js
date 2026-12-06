/* =========================================================
   WEDDING DETAILS — edit only this file.
   Names, dates, venues, story text and photos all come from here.
   ========================================================= */
window.WEDDING = {
  bride: "Jenny",
  groom: "Priyansh",
  brideFull: "Jenny",
  groomFull: "Priyansh",
  weds: "Jenny weds Priyansh",
  brideParents: "With love & blessings of her family",
  groomParents: "With love & blessings of his family",

  storyTitle: "The Golden Thread",
  storySub: "Two hearts, one royal celebration",

  weddingDate: "2027-02-16T16:00:00+05:30",
  dateLabel: "Monday & Tuesday, 15 – 16 February 2027",
  dateShort: "15 – 16 · 02 · 2027",
  place: "Arawali Ananta, Sadadi",
  signOff: "With Love from Friends and Family",
  hashtag: "#JennyWedsPriyansh",
  musicSrc: "assets/audio/kesariya.mp3",
  musicStartSec: 6,
  musicVolume: 0.55,

  /* ---- the storybook. Each entry is one page of the book. ---- */
  chapters: [
    {
      n: "Chapter One",
      year: "The Beginning",
      title: "Two Paths Crossed",
      text: "What started as a simple conversation slowly grew into laughter, warmth, and an effortless feeling of home. Every hello lingered a little longer than the last.",
      quote: "Some stories feel written long before the first page.",
      photo: "assets/images/gallery-1.png",
      caption: "where our story began"
    },
    {
      n: "Chapter Two",
      year: "Golden Hours",
      title: "Evenings Under the Sky",
      text: "Endless talks over twilight tea, shared playlists, and comfortable silences turned ordinary evenings into the memories we treasure most.",
      quote: "With the right person, every sunset feels timeless.",
      photo: "assets/images/gallery-3.png",
      caption: "walking hand in hand"
    },
    {
      n: "Chapter Three",
      year: "Celebration",
      title: "Colours & Traditions",
      text: "Marigolds, twinkling lanterns, and the joyful rhythm of family gatherings brought our worlds together in the brightest way imaginable.",
      quote: "Two families, one joyful circle.",
      photo: "assets/images/gallery-2.png",
      caption: "lanterns & marigolds"
    },
    {
      n: "Chapter Four",
      year: "Blessings",
      title: "When Families Became One",
      text: "Surrounded by the warmth and blessings of our elders and loved ones, a promise between two hearts became a celebration shared by all.",
      quote: "What began as you and me became all of us.",
      photo: "assets/images/gallery-4.png",
      caption: "diyas & warm wishes"
    },
    {
      n: "Chapter Five",
      year: "Destination",
      title: "Beneath the Aravalli Hills",
      text: "Framed by serene hills and starlit courtyards, Arawali Ananta in Sadadi is where we gather for two unforgettable days of music, colour, and vows.",
      quote: "Pack your bags for a royal winter getaway.",
      photo: "assets/images/save-the-date-bg.png",
      caption: "Arawali Ananta, Sadadi"
    },
    {
      n: "Final Chapter",
      year: "15 – 16 Feb 2027",
      title: "Forever Begins Here",
      text: "Every moment has led us to this mandap in the heart of Rajasthan. With the blessings of our families, we invite you to celebrate the start of our forever.",
      quote: "We would love for you to be part of our next chapter.",
      photo: "assets/images/farewell-palace.png",
      caption: "forever begins in Sadadi"
    }
  ],

  /* ---- the two scratch cards ---- */
  reveals: [
    {
      key: "day1",
      eyebrow: "Day One · Arawali Ananta",
      hint: "Scratch to reveal",
      date: "Monday, 15 February 2027",
      detail: "Check-in, Haldi Ceremony & Arabic Night",
      venue: "Arawali Ananta, Sadadi (Sadri), Rajasthan"
    },
    {
      key: "day2",
      eyebrow: "The Wedding · Arawali Ananta",
      hint: "Scratch to reveal",
      date: "Tuesday, 16 February 2027",
      detail: "Rajasthani Mela, Jaimala & Phere, Baraat & Reception",
      venue: "Arawali Ananta, Sadadi (Sadri), Rajasthan"
    }
  ],

  /* ---- event cards ---- */
  places: [
    {
      key: "day1",
      name: "Day One",
      native: "अरावली",
      sub: "Arawali Ananta, Sadadi · 15 February 2027",
      line: "The festivities begin"
    },
    {
      key: "day2",
      name: "The Wedding",
      native: "सादड़ी",
      sub: "Arawali Ananta, Sadadi · 16 February 2027",
      line: "Vows & gala night"
    }
  ],

  events: [
    {
      place: "day1",
      icon: "haldi",
      name: "Haldi Ceremony",
      photo: "assets/images/gallery-2.png",
      day: "Monday",
      date: "15 February 2027",
      time: "1:00 PM to 4:00 PM",
      note: "Sunlit turmeric, marigold petals & poolside joy",
      venue: "Pool Side · Arawali Ananta",
      address: "Falna Road, Sadri (Sadadi), District Pali, Rajasthan 306702",
      map: "https://maps.google.com/?q=Arawali+Ananta+Elite+Sadri+Ranakpur+Rajasthan",
      start: "2027-02-15T13:00:00+05:30",
      hours: 3
    },
    {
      place: "day1",
      icon: "mehendi",
      name: "Arabic Night",
      photo: "assets/images/gallery-4.png",
      day: "Monday",
      date: "15 February 2027",
      time: "7:00 PM onwards",
      note: "Lanterns, oud melodies & sangeet under the Aravalli sky",
      venue: "Char Bagh Lawn · Arawali Ananta",
      address: "Falna Road, Sadri (Sadadi), District Pali, Rajasthan 306702",
      map: "https://maps.google.com/?q=Arawali+Ananta+Elite+Sadri+Ranakpur+Rajasthan",
      start: "2027-02-15T19:00:00+05:30",
      hours: 4
    },
    {
      place: "day2",
      icon: "sadhya",
      name: "Rajasthani Mela",
      photo: "assets/images/gallery-3.png",
      day: "Tuesday",
      date: "16 February 2027",
      time: "11:30 AM to 2:30 PM",
      note: "Folk music, vibrant Bandhani & courtyard carnival",
      venue: "Garden Lawn · Arawali Ananta",
      address: "Falna Road, Sadri (Sadadi), District Pali, Rajasthan 306702",
      map: "https://maps.google.com/?q=Arawali+Ananta+Elite+Sadri+Ranakpur+Rajasthan",
      start: "2027-02-16T11:30:00+05:30",
      hours: 3
    },
    {
      place: "day2",
      icon: "temple",
      name: "Jaimala & Phere",
      tag: "Muhurtham",
      main: true,
      photo: "assets/images/gallery-1.png",
      note: "Sacred sunset vows surrounded by loved ones",
      day: "Tuesday",
      date: "16 February 2027",
      time: "4:00 PM to 6:00 PM",
      venue: "Central Courtyard · Arawali Ananta",
      address: "Falna Road, Sadri (Sadadi), District Pali, Rajasthan 306702",
      map: "https://maps.google.com/?q=Arawali+Ananta+Elite+Sadri+Ranakpur+Rajasthan",
      start: "2027-02-16T16:00:00+05:30",
      hours: 2
    },
    {
      place: "day2",
      icon: "reception",
      name: "Baraat & Reception",
      photo: "assets/images/farewell-palace.png",
      day: "Tuesday",
      date: "16 February 2027",
      lines: ["7:00 PM · Royal Baraat Procession", "8:30 PM onwards · Grand Reception"],
      note: "Starlit toast, royal dhol & candlelight feast",
      venue: "Grand Lawn · Arawali Ananta",
      address: "Falna Road, Sadri (Sadadi), District Pali, Rajasthan 306702",
      map: "https://maps.google.com/?q=Arawali+Ananta+Elite+Sadri+Ranakpur+Rajasthan",
      start: "2027-02-16T19:00:00+05:30",
      hours: 4
    }
  ]
};
