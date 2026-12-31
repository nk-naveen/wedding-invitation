/*
  Wedding invitation designed by Naveen Kumar (instagram.com/naveen_k_24).

  This is the only file you need to edit.
  Save it, then refresh index.html in your browser to see the change.

  PHOTOS
  Copy them into the "images" folder using the names below, or change a name
  here to match your file. Use JPG, PNG or WebP (convert iPhone HEIC first).
  A missing photo shows a placeholder. Set it to "" to remove its frame.

  TEXT
  Set any text to "" to hide it. Dates are "year-month-day"; the weekday is
  worked out for you.
*/

const INVITATION = {
  // Choose a design: "gold", "royal", "rose", "midnight" or "green".
  // Open designs.html to see them all side by side.
  theme: "midnight",

  names: ["Shruti", "Datta"],
  date: "2027-05-17",
  place: "Belagavi, Karnataka",

  // The line under the place. {days} becomes the number of days left, and the
  // line disappears after the wedding. Change show to false to hide it.
  countdown: {
    show: true,
    text: "{days} days to go",
    oneDay: "Just one day to go",
    today: "Today is the day",
  },

  // The closed doors guests see first. Change show to false to skip them.
  // If a guest's device is set to limit motion, slides fade softly instead and
  // the cover offers an extra "Open with animation" button.
  cover: {
    show: true,
    heading: "You're Invited",
    hint: "Tap to open",
  },

  opening: "Together with their families",
  message: "invite you to share in the joy of their wedding day",

  story: {
    heading: "Our Story",
    photo: "images/couple.jpg", // A portrait photo fits this frame best.
    paragraphs: [
      "Our story began in school, long before we knew what forever meant.",
      "Fourteen years later, we still choose each other every day. Now we are ready to promise a lifetime, and we would love to have you with us.",
    ],
  },

  // Copy a { ... } block to add an event, or delete one to remove it.
  // Leave mapLink as "" to create a Google Maps link from the venue and address.
  eventsHeading: "The Celebration",
  events: [
    {
      title: "Engagement",
      date: "2027-05-16",
      time: "6:00 PM onwards",
      venue: "Shri Maharaj Samajik Sanskrutik Bhavan",
      address: "Tilakwadi, Belagavi",
      note: "",
      mapLink: "https://maps.app.goo.gl/Q8wM8nxQYLLYEmDXA",
    },
    {
      title: "Wedding",
      date: "2027-05-17",
      time: "Muhurta: 8:45 – 9:30 AM",
      venue: "Shri Maharaj Samajik Sanskrutik Bhavan",
      address: "Tilakwadi, Belagavi",
      note: "",
      mapLink: "https://maps.app.goo.gl/Q8wM8nxQYLLYEmDXA",
    },
  ],

  // The venue slide. Its QR code is made from mapLink, so the two always match.
  // Set mapLink to "" to hide this slide. In the address, \n starts a new line.
  venue: {
    heading: "The Venue",
    name: "Shri Maharaj Samajik Sanskrutik Bhavan",
    address: "Railway Over Bridge, near Maratha Mandir\nShivaji Colony, Tilakwadi, Belagavi 590006",
    mapLink: "https://maps.app.goo.gl/Q8wM8nxQYLLYEmDXA",
  },

  // Add or remove as many photos as you like. They are never cropped.
  gallery: {
    heading: "Our Moments",
    photos: [
      "images/gallery-1.jpg",
      "images/gallery-2.jpg",
      "images/gallery-3.jpg",
      "images/gallery-4.jpg",
      "images/gallery-5.jpg",
      "images/gallery-6.jpg",
    ],
  },

  rsvp: {
    heading: "Will You Join Us?",
    message: "Your presence would mean the world to us.",
    replyBy: "",

    // How replies reach you:
    //   "email"     opens the guest's email app with their reply filled in
    //   "whatsapp"  opens a WhatsApp chat with their reply filled in
    //   "link"      opens your own form, such as Google Forms
    method: "whatsapp",
    email: "",
    whatsapp: "+91 81479 51899", // Always include the country code.
    link: "",

    maxGuests: 5,
  },

  closing: "With love, and see you soon",

  // Your signature: a small line at the bottom of the last slide. Tapping it
  // opens the link, which must start with https://. Set text to "" to hide it.
  credit: {
    text: "Designed by Naveen Kumar",
    link: "https://www.instagram.com/naveen_k_24/",
  },
};
