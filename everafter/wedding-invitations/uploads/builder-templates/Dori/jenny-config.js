/* Jenny & Priyansh config for the local Dori clone (all content lives here).
   Mutates the model's (unfrozen) demo defaults; ?orig=1 keeps the template demo couple. */
(() => {
  'use strict';
  if (location.search.includes('orig=1')) return;
  const target = window.WeddingKeepsakeModel?.models?.dori?.defaults;
  if (!target) return;

  Object.assign(target.couple, {
    bride: 'Jenny', groom: 'Priyansh', date: '2027-02-16', time: '23:00', timezone: 'Asia/Kolkata', ceremony: 'Pheras'
  });
  Object.assign(target.invite, {
    coverLabel: 'शुभ विवाह',
    invocation: '॥ श्री गणेशाय नमः ॥',
    greeting: 'Dear family and friends,',
    text: 'With the blessings of our families, we cordially invite you to grace the auspicious occasion of the wedding celebration of Jenny and Priyansh at Arawali Ananta, Sadadi.',
    brideSurname: 'Rathi', groomSurname: 'Kela',
    brideKinship: 'Daughter of', groomKinship: 'Son of',
    brideFamily: 'Pushpa & Suresh Rathi', groomFamily: 'Rekha & Rajesh Kela',
    signoff: 'With love,', note: 'Both our families'
  });
  Object.assign(target.details, {
    dayLabel: 'By day', dayNote: 'Cheerful festive wear — yellows and florals for the morning functions.',
    eveningLabel: 'At dusk', eveningNote: 'Lilac, gold or berry silk. Carry a shawl for the cool Aravalli evenings.'
  });
  Object.assign(target.venue, {
    heading: 'Meet us at', name: 'Arawali Ananta', city: 'Sadadi',
    address: 'Arawali Ananta Elite, Falna Road, Sadri (Sadadi), District Pali, Rajasthan 306702',
    mapsLink: 'https://maps.google.com/?q=Arawali+Ananta+Elite+Sadri+Ranakpur+Rajasthan',
    note: 'Udaipur Airport is about 60 km away; Falna Railway Station is 28 km (roughly 35 minutes by road).'
  });
  target.events = [
    { id: 'check-in', name: 'Check-in & Welcome', artwork: 'haldi', date: '2027-02-15', time: '06:00', durationMinutes: 120, desc: 'Check-in begins at 6:00 AM onwards.', venue: 'Arawali Ananta' },
    { id: 'vinayak-sthapna', name: 'Vinayak Sthapna', artwork: 'pheras', date: '2027-02-15', time: '08:00', durationMinutes: 90, desc: 'Auspicious beginning to the celebrations.', venue: 'Arawali Ananta' },
    { id: 'carnival', name: 'Carnival', artwork: 'mehendi', date: '2027-02-15', time: '11:00', durationMinutes: 180, desc: 'Carnival at the pool side, 11:00 AM to 2:00 PM.', venue: 'Pool Side' },
    { id: 'sangeet', name: 'Sangeet', artwork: 'sangeet', date: '2027-02-15', time: '19:00', durationMinutes: 180, desc: 'Music and dancing from 7:00 PM onwards.', venue: 'Arawali Ananta' },
    { id: 'mandhetani', name: 'Mandhetani', artwork: 'mehendi', date: '2027-02-16', time: '11:30', durationMinutes: 180, desc: '11:30 AM to 2:30 PM.', venue: 'Arawali Ananta' },
    { id: 'baraat-procession', name: 'Baraat Procession', artwork: 'sangeet', date: '2027-02-16', time: '18:30', durationMinutes: 90, desc: 'Royal dhol and celebratory march, 6:30 PM to 8:00 PM.', venue: 'Resort Porch' },
    { id: 'barat-swagat-jaimala', name: 'Barat Swagat & Jaimala', artwork: 'haldi', date: '2027-02-16', time: '20:00', durationMinutes: 30, desc: 'Welcoming the baraat and the exchange of garlands.', venue: 'Arawali Ananta' },
    { id: 'reception', name: 'Reception', artwork: 'sangeet', date: '2027-02-16', time: '20:30', durationMinutes: 150, desc: 'Starlit toast and candlelight feast from 8:30 PM onwards.', venue: 'Grand Lawn' },
    { id: 'phere', name: 'Phere', artwork: 'pheras', date: '2027-02-16', time: '23:00', durationMinutes: 150, desc: 'Sacred vows under the sky at 11:00 PM.', venue: 'Pool Side' }
  ];
  target.photos = [
    { src: 'assets/photos/woods.webp', caption: 'Under the trees', label: 'Jenny and Priyansh together beneath the trees' },
    { src: 'assets/photos/balloons.webp', caption: 'A little celebration', label: 'Jenny and Priyansh under a pink balloon arch' },
    { src: 'assets/photos/cafe.webp', caption: 'Our favourite kind of day', label: 'Jenny and Priyansh laughing together at an outdoor café' },
    { src: 'assets/photos/city-lights.webp', caption: 'City lights', label: 'Jenny and Priyansh smiling under the city lights' },
    { src: 'assets/photos/forest.webp', caption: 'Hand in hand', label: 'Holding hands in the woods' }
  ];
  Object.assign(target.rsvp, { heading: 'Your reply', subtext: 'We would love to know if you can celebrate with us in Sadadi.', deadline: '' });
  target.closing.line = 'See you in Sadadi.';
})();
