// Initial church content for Firestore, taken from the approved UI prototype.
// Every user-facing text is { en, ta }. Values marked FILL_ME must be replaced
// with the parish's real details before running the seed against production.

const ist = (iso) => new Date(`${iso}+05:30`); // dates are Indian Standard Time

const church = {
  priest: {
    name: { en: 'Rev. Fr. Joseph Antony', ta: 'அருட்திரு. ஜோசப் அந்தோனி' },
    since: 2021,
    photoPath: 'church/priest.jpg'
  },
  contact: {
    phone: 'FILL_ME',                   // e.g. '+914424981234'
    email: 'FILL_ME',                   // e.g. 'office@stantonychurch.in'
    address: {
      en: 'St. Antony Church, Church Street, Chennai – 600001',
      ta: 'புனித அந்தோணியார் ஆலயம், சர்ச் தெரு, சென்னை – 600001'
    },
    hours: {
      en: 'Mon–Sat · 9 AM – 1 PM, 4 – 7 PM',
      ta: 'திங்கள்–சனி · காலை 9 – 1, மாலை 4 – 7'
    },
    lat: 0,                             // FILL_ME: church latitude
    lng: 0                              // FILL_ME: church longitude
  },
  donation: {
    accountName: 'FILL_ME',
    accountNo: 'FILL_ME',
    ifsc: 'FILL_ME',
    bankBranch: 'FILL_ME',
    upiId: 'FILL_ME'                    // e.g. 'stantonychurch@sbi'
  },
  massSummary: [
    { label: { en: 'Sunday', ta: 'ஞாயிறு' },
      times: { en: '6:00 · 8:00 · 10:30 AM · 5:30 PM', ta: 'காலை 6:00 · 8:00 · 10:30 · மாலை 5:30' } },
    { label: { en: 'Weekdays', ta: 'வார நாட்கள்' },
      times: { en: '6:00 AM · 6:30 PM', ta: 'காலை 6:00 · மாலை 6:30' } },
    { label: { en: 'Tuesday Novena', ta: 'செவ்வாய் நவநாள்' },
      times: { en: '5:30 PM + Mass', ta: 'மாலை 5:30 + திருப்பலி' } }
  ],
  // "Today at the Church". Times are 24-hour; the app formats them per language.
  // Keys: sun, weekday (every day without its own list) and any of mon … sat.
  schedule: {
    sun: [
      { time: '06:00', title: { en: 'Holy Mass', ta: 'திருப்பலி' } },
      { time: '08:00', title: { en: 'Holy Mass (English)', ta: 'திருப்பலி (ஆங்கிலம்)' } },
      { time: '09:30', title: { en: 'Catechism', ta: 'மறைக்கல்வி' } },
      { time: '10:30', title: { en: 'Holy Mass', ta: 'திருப்பலி' } },
      { time: '17:30', title: { en: 'Evening Mass', ta: 'மாலைத் திருப்பலி' } }
    ],
    tue: [
      { time: '06:00', title: { en: 'Holy Mass', ta: 'திருப்பலி' } },
      { time: '17:30', title: { en: 'Novena to St. Antony', ta: 'அந்தோணியார் நவநாள்' } },
      { time: '18:30', title: { en: 'Holy Mass & Blessing', ta: 'திருப்பலி & ஆசீர்' } }
    ],
    sat: [
      { time: '06:00', title: { en: 'Holy Mass', ta: 'திருப்பலி' } },
      { time: '16:00', title: { en: 'Confession', ta: 'பாவசங்கீர்த்தனம்' } },
      { time: '18:30', title: { en: 'Holy Mass', ta: 'திருப்பலி' } }
    ],
    weekday: [
      { time: '06:00', title: { en: 'Holy Mass', ta: 'திருப்பலி' } },
      { time: '18:30', title: { en: 'Holy Mass', ta: 'திருப்பலி' } }
    ]
  },
  novena: { day: 2, time: '17:30' }     // day: 0 = Sunday … 2 = Tuesday
};

const slides = [
  { id: 'welcome', order: 1, active: true, imagePath: 'slides/welcome.jpg',
    title: { en: 'Welcome Home', ta: 'அன்புடன் வரவேற்கிறோம்' },
    subtitle: { en: 'A parish family under the care of St. Antony', ta: 'புனித அந்தோணியாரின் பாதுகாவலில் ஒரு பங்குக் குடும்பம்' } },
  { id: 'feast', order: 2, active: true, imagePath: 'slides/feast.jpg',
    title: { en: 'Feast of St. Antony', ta: 'புனித அந்தோணியார் திருவிழா' },
    subtitle: { en: 'Celebrated every June 13', ta: 'ஒவ்வொரு ஆண்டும் ஜூன் 13' } },
  { id: 'novena', order: 3, active: true, imagePath: 'slides/novena.jpg',
    title: { en: 'Tuesday Novena', ta: 'செவ்வாய் நவநாள்' },
    subtitle: { en: 'Every Tuesday at 5:30 PM', ta: 'ஒவ்வொரு செவ்வாயும் மாலை 5:30' } }
];

const events = [
  { id: 'advent-2026', active: true, date: ist('2026-11-29T06:00:00'),
    title: { en: 'First Sunday of Advent', ta: 'திருவருகைக் கால முதல் ஞாயிறு' },
    detail: { en: 'Advent wreath blessing at all Masses', ta: 'எல்லாத் திருப்பலிகளிலும் ஆசீர்வாதம்' } },
  { id: 'christmas-vigil-2026', active: true, date: ist('2026-12-24T23:30:00'),
    title: { en: 'Christmas Vigil Mass', ta: 'கிறிஸ்து பிறப்பு திருவிழிப்புத் திருப்பலி' },
    detail: { en: '11:30 PM · Carols from 11:00 PM', ta: 'இரவு 11:30 · கீதங்கள் 11:00 முதல்' } },
  { id: 'feast-2027', active: true, date: ist('2027-06-13T18:00:00'),
    title: { en: 'Feast of St. Antony', ta: 'புனித அந்தோணியார் திருவிழா' },
    detail: { en: 'Solemn Mass & car procession', ta: 'பெருவிழாத் திருப்பலி & தேர்ப் பவனி' } }
];

const activities = [
  ['Holy Mass', 'திருப்பலி', 'Daily · Sunday 4 Masses', 'தினமும் · ஞாயிறு 4 திருப்பலிகள்'],
  ['Tuesday Novena', 'செவ்வாய் நவநாள்', 'Every Tuesday, 5:30 PM', 'ஒவ்வொரு செவ்வாயும் மாலை 5:30'],
  ['Catechism Classes', 'மறைக்கல்வி வகுப்புகள்', 'Sundays after the 8:00 AM Mass', 'ஞாயிறு காலை 8:00 திருப்பலிக்குப் பின்'],
  ['Parish Choir', 'பாடகர் குழு', 'Practice Saturdays, 5:00 PM', 'சனிக்கிழமை மாலை 5:00 பயிற்சி'],
  ['Youth Ministry', 'இளைஞர் இயக்கம்', 'Second Sunday of the month', 'மாதத்தின் இரண்டாம் ஞாயிறு'],
  ['Legion of Mary', 'மரியாயின் சேனை', 'Wednesdays, 4:30 PM', 'புதன் மாலை 4:30'],
  ['St. Vincent de Paul Society', 'புனித வின்சென்ட் தே பவுல் சபை', 'Care for the poor · monthly collection', 'ஏழைகளுக்கான சேவை · மாதாந்திர காணிக்கை'],
  ['Annual Feast & Procession', 'ஆண்டுத் திருவிழா & தேர்ப் பவனி', 'June 13', 'ஜூன் 13']
].map(([en, ta, den, dta], i) => ({
  id: `activity-${String(i + 1).padStart(2, '0')}`,
  order: i + 1,
  title: { en, ta },
  detail: { en: den, ta: dta }
}));

// Sample family for testing login. Member dates stay as 'YYYY-MM-DD' strings
// (no time-zone shifts in date pickers); lastPaid is a Timestamp for sorting/filtering.
const blankMember = {
  name: '', head: false, relation: '', gender: 'M', dob: '', baptism: '', communion: '',
  confirmation: '', marital: 'S', marriage: '', education: '', profession: '', mobile: '', blood: '',
  feast: '',       // patron saint's day, 'MM-DD'
  activities: [],  // IDs from the activities collection
  photoPath: '', photoAt: 0
};
// id is the member's permanent key (their photo's file name), so it must not change.
let memberNo = 0;
const m = (o) => ({ id: `m${memberNo++}`, ...blankMember, ...o });

const sampleFamily = {
  code: 'SAC-0142',
  name: 'Arockiasamy Family',
  mobile: '9876543210',
  anbiyam: 'St. Joseph Anbiyam',
  address: '12, Church Street, Santhome, Chennai – 600004',
  amount: 1200,
  lastPaid: ist('2026-10-05T00:00:00'),
  members: [
    m({ name: 'John Arockiasamy', head: true, gender: 'M', dob: '1972-03-14', baptism: '1972-04-02', communion: '1980-05-11', confirmation: '1984-06-10', marital: 'M', marriage: '1998-01-25', education: 'B.Com', profession: 'Accountant', mobile: '9876543210', blood: 'B+' }),
    m({ name: 'Mary John', relation: 'Wife', gender: 'F', dob: '1976-08-20', baptism: '1976-09-12', communion: '1984-05-13', confirmation: '1988-06-12', marital: 'M', marriage: '1998-01-25', education: 'M.A., B.Ed', profession: 'Teacher', blood: 'O+' }),
    m({ name: 'Antony Raj', relation: 'Son', gender: 'M', dob: '2000-11-05', baptism: '2000-12-03', communion: '2008-05-11', confirmation: '2012-06-17', education: 'B.E.', profession: 'Software Engineer', mobile: '9840011223', blood: 'B+', feast: '06-13', activities: ['activity-04', 'activity-05'] }),
    m({ name: 'Jesintha', relation: 'Daughter', gender: 'F', dob: '2006-02-18', baptism: '2006-03-19', communion: '2014-05-04', confirmation: '2018-06-10', education: 'B.Sc (2nd year)', profession: 'Student', blood: 'O+' })
  ]
};

module.exports = { church, slides, events, activities, sampleFamily, blankMember };
