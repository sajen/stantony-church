// English UI strings. Everything here is fixed text bundled with the app.
// Parish data that changes (Mass times, events, contact, bank details…) comes from Firestore.

const en = {
  appName: 'St. Antony Church',
  welcome: 'Welcome to',
  viewImage: 'View full image',
  close: 'Close',
  tabs: { home: 'Home', prayer: 'Prayer', contact: 'Contact', about: 'About', today: 'Today' },

  // Home
  verseOfDay: 'Verse of the Day',
  quick: { today: "Today's Prayer", novena: 'Novena', donate: 'Donate' },
  massTimes: 'Mass Timings',
  upcoming: 'Upcoming',
  noEvents: 'No upcoming events',

  // Prayers
  prayers: 'Prayers',
  prayersSub: 'Pray with the parish, anywhere.',
  catholic: 'Catholic Prayers',
  antony: 'St. Antony',
  antonyFull: 'St. Antony of Padua',
  antonyBlurb: 'Patron of lost things. Feast day June 13. Novena every Tuesday.',
  groupCatholic: 'Catholic Prayer',
  groupAntony: 'St. Antony',
  listen: 'Listen',
  playing: 'Playing…',

  // Today
  todayTitle: "Today's Prayer",
  share: 'Share as image',
  morningOffering: 'Morning Offering',
  morningText:
    'O Jesus, through the Immaculate Heart of Mary, I offer You my prayers, works, joys and sufferings of this day, for all the intentions of Your Sacred Heart, in union with the Holy Sacrifice of the Mass throughout the world. Amen.',
  novenaToday: 'Today is Novena day',
  nextNovena: 'Next Novena: {date}',
  novenaTime: 'Novena {time}, followed by Holy Mass',
  todayAtChurch: 'Today at the Church',

  // Contact
  contactTitle: 'Contact & Give',
  contactSub: 'Support the parish and reach the office.',
  donation: 'Donation · Bank Transfer',
  bank: { accountName: 'Account Name', accountNo: 'Account No.', ifsc: 'IFSC', bankBranch: 'Bank & Branch' },
  copy: 'Copy',
  copied: '{label} copied',
  upiTitle: 'Scan to give via UPI',
  copyUpi: 'Copy UPI ID',
  office: 'Parish Office',
  contacts: { phone: 'Parish Office', email: 'Email', address: 'Address', hours: 'Office Hours' },
  call: 'Call',
  directions: 'Directions',

  // About (history is fixed, so it lives here and not in Firebase)
  est: 'Est. 1912',
  history: 'Our History',
  historyText:
    'What began as a small thatched chapel built by families devoted to St. Antony grew, through generations of faith, into the parish church that stands today. The present church was consecrated in 1958, and the shrine continues to welcome pilgrims every Tuesday.',
  priest: 'Parish Priest',
  since: 'Serving since {year}',
  activities: 'Church Activities',

  // Settings
  settings: 'Settings',
  language: 'Language',
  textSize: 'Text size',
  sample: 'Hail Mary, full of grace, the Lord is with thee.',
  notif: 'Daily verse notification',
  notifTime: 'Every day at 6:00 AM',
  notifOn: 'Notification on',
  notifOff: 'Notification off',
  notifDenied: 'Please allow notifications in your phone settings',
  langSet: 'Language: English',

  // Share
  shareVerse: 'Share the verse',
  shareWa: 'Share on WhatsApp',
  saveImg: 'Save image',
  savedImg: 'Image saved',
  saveDenied: 'Allow photo access to save the image',

  // Common
  loading: 'Loading…',
  offline: 'You are offline. Showing saved information.',
  error: 'Something went wrong. Please try again.',

  // Dates
  days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  monthsShort: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'],

  // Family profile & admin
  p: {
    profile: 'Family Profile',
    login: 'Family Login',
    loginSub: 'Enter your family code, mobile number and the password given by the parish office.',
    familyCode: 'Family code',
    mobile: 'Mobile number',
    password: 'Password',
    signIn: 'Sign in',
    loginErr: 'Details do not match. Please check and try again.',
    tooMany: 'Too many attempts. Please wait a few minutes and try again.',
    networkErr: 'No internet connection. Please try again.',
    logout: 'Sign out',
    members: 'Family members',
    lastPaid: 'Last subscription paid',
    upToDate: 'Up to date',
    due: 'Due',
    notPaid: 'No record',
    anbiyam: 'Anbiyam',
    address: 'Address',
    familyName: 'Family name',
    adminPanel: 'Parish Admin',
    adminSub: 'Manage family records',
    create: 'Create new profile',
    update: 'Update family profile',
    lookupCreate: 'Create new profile',
    lookupUpdate: 'Update family profile',
    searchFamily: 'Search family',
    lookupSub: 'If the family code exists, its profile opens; otherwise you can create it.',
    cont: 'Continue',
    cancel: 'Cancel',
    newFamily: 'New Family',
    editFamily: 'Edit Family',
    familyDetails: 'Family details',
    member: 'Member',
    addMember: 'Add next member',
    remove: 'Remove',
    save: 'Save',
    saving: 'Saving…',
    saved: 'Saved',
    yes: 'Yes',
    no: 'No',
    male: 'Male',
    female: 'Female',
    single: 'Single',
    married: 'Married',
    widowed: 'Widowed',
    errFamily: 'Family code, family name and mobile number are required',
    errMobile: 'Enter a 10-digit mobile number',
    errPassword: 'Initial password must be at least 8 characters',
    errName: 'Every member needs a name',
    errCodeTaken: 'A login already exists for this family code. Contact the developer to reset it.',
    errSave: 'Could not save. Check your connection and try again.',
    passwordNote: 'To change this family’s password, delete and re-create its login in the Firebase console (see README).',
    admin: 'Admin',
    head: 'Head of family',
    age: 'yrs',
    amount: 'Subscription amount (₹)',
    initPass: 'Initial password',
    signedIn: 'Signed in',
    signedOut: 'Signed out',
    adminMode: 'Admin mode',
    adminSignOut: 'Sign out of admin',
    notFound: 'No family found with this code',
    selectDate: 'Select date',
    clear: 'Clear',
    done: 'Done',
    deleteNote: 'To remove your family record, contact the parish office.',
    f: {
      name: 'Full name',
      head: 'Head of family?',
      relation: 'Relationship to head',
      gender: 'Gender',
      dob: 'Date of birth',
      baptism: 'Date of baptism',
      communion: 'First Holy Communion',
      confirmation: 'Confirmation',
      marital: 'Marital status',
      marriage: 'Date of marriage',
      education: 'Education / Study',
      profession: 'Profession',
      mobile: 'Mobile',
      blood: 'Blood group'
    }
  }
};

type Widen<T> = T extends string ? string : T extends readonly (infer U)[] ? Widen<U>[] : { [K in keyof T]: Widen<T[K]> };
export type Strings = Widen<typeof en>;
export default en as Strings;
