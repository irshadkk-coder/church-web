import type {
  WPCategory,
  WPChurchSettings,
  WPEventCPT,
  WPMinistryCPT,
  WPPage,
  WPPdfCPT,
  WPPost,
  WPVideoCPT,
} from '../types/wordpress';

export const PARISH_IMAGES = {
  heroSanctuary: '/images/church_hero_sanctuary_1797320733421.webp',
  exteriorHeritage: '/images/church_exterior_heritage_1797320730172.webp',
  choirOrgan: '/images/church_choir_organ_1797320730206.webp',
  communityFellowship: '/images/church_community_fellowship_1797320731983.webp',
  archiveManuscript: '/images/church_archive_manuscript_1797320731576.webp',
} as const;

export const WP_SETTINGS_SEED: WPChurchSettings = {
  church_name: "St. Mary's Historic Parish",
  founded_year: 1884,
  motto: 'In Quietness and in Confidence Shall Be Your Strength',
  welcome_headline: 'A Living Sanctuary of Grace, Scripture & Peace Since 1884',
  welcome_message:
    'Rooted in historic liturgy, faithful preaching, sacred choral music, and compassionate service to every neighbor.',
  intro_summary:
    'For more than one hundred and forty years, the stone arches of St. Mary’s have welcomed seekers, families, and neighbors into quiet reverence and enduring fellowship.',
  address_line_1: '42 Abbey Cloister Lane',
  address_line_2: 'Beacon Hill Historic District',
  city: 'Boston',
  state: 'MA',
  postal_code: '02108',
  country: 'United States',
  phone: '+1 (617) 555-0184',
  email: 'office@stmaryshistoricparish.org',
  office_hours: 'Tuesday – Friday, 9:00 AM – 4:00 PM',
  coordinates: {
    lat: 42.3588,
    lng: -71.0674,
  },
  social_links: {
    youtube: 'https://www.youtube.com',
    facebook: 'https://www.facebook.com',
    instagram: 'https://www.instagram.com',
    podcast: 'https://podcasts.apple.com',
  },
  worship_schedule: [
    {
      day: 'Sunday',
      time: '8:00 AM',
      serviceName: 'Morning Prayer & Holy Communion',
      notes: 'Spoken traditional liturgy in the Lady Chapel',
    },
    {
      day: 'Sunday',
      time: '10:30 AM',
      serviceName: 'Principal Parish Eucharist',
      notes: 'Choir, historic pipe organ, and children’s chapel',
    },
    {
      day: 'Sunday',
      time: '5:00 PM',
      serviceName: 'Choral Evensong & Vespers',
      notes: 'Candlelit psalmody, canticles, and quiet meditation',
    },
    {
      day: 'Wednesday',
      time: '12:15 PM',
      serviceName: 'Midweek Sanctuary Communion',
      notes: 'Thirty-minute service followed by fellowship tea',
    },
  ],
};

export const WP_CATEGORIES_SEED: WPCategory[] = [
  {
    id: 1,
    name: 'Parish Notices',
    slug: 'parish-notices',
    description: 'Official announcements from the Rector and Parish Vestry.',
    count: 2,
  },
  {
    id: 2,
    name: 'Worship & Liturgy',
    slug: 'worship-liturgy',
    description: 'Seasonal services, feast days, and sacred music gatherings.',
    count: 2,
  },
  {
    id: 3,
    name: 'Mercy & Outreach',
    slug: 'mercy-outreach',
    description: 'Neighborhood food pantry, clothing drives, and community care.',
    count: 1,
  },
  {
    id: 4,
    name: 'Heritage & Restoration',
    slug: 'heritage-restoration',
    description: 'Stewardship of our 1884 sanctuary stonework, stained glass, and organ.',
    count: 1,
  },
];

export const WP_PAGES_SEED: WPPage[] = [
  {
    id: 101,
    slug: 'home',
    date: '2026-01-12T09:00:00Z',
    modified: '2026-12-10T14:20:00Z',
    title: { rendered: 'A House of Prayer for All Generations' },
    excerpt: {
      rendered:
        '<p>Since 1884, St. Mary’s Historic Parish has stood as a quiet witness of Christian hospitality, historic liturgy, and neighborhood mercy.</p>',
    },
    content: {
      rendered: `
        <p>Whether you have walked through our oak doors for fifty years or are stepping into a parish sanctuary for the first time, you are warmly welcome here. Our worship unites ancient Scripture, thoughtful pastoral teaching, and sacred music lifted beneath timber arches.</p>
        <p>Beyond Sunday worship, our parish gathers throughout the week for Scripture study, choral rehearsal, and neighborhood pantry service—seeking the peace and flourishing of our city.</p>
      `,
    },
    acf: {
      subtitle: 'Welcome to St. Mary’s',
      hero_quote: 'In quietness and in confidence shall be your strength.',
      hero_quote_source: 'Isaiah 30:15',
      featured_image_url: PARISH_IMAGES.heroSanctuary,
      featured_image_caption:
        'Morning light pouring through the east lancet windows onto the 1884 oak nave.',
    },
  },
  {
    id: 102,
    slug: 'about-us',
    date: '2026-01-15T10:00:00Z',
    modified: '2026-12-02T11:15:00Z',
    title: { rendered: 'About St. Mary’s Historic Parish' },
    excerpt: {
      rendered:
        '<p>Discover our parish mission, historic Christian confession, pastoral clergy, and rhythm of weekly worship.</p>',
    },
    content: {
      rendered: `
        <h2>Our Mission &amp; Calling</h2>
        <p>St. Mary’s Historic Parish exists to glorify God through reverent worship, faithful proclamation of Holy Scripture, and steadfast love toward our neighbors. We believe that silence, beauty, and truth are gifts the Church preserves for a hurried world.</p>
        <p>Each Lord’s Day, households, students, elders, and visitors gather around Word and Table to sing the timeless hymns of the faith and depart into the city renewed for works of mercy.</p>
        <blockquote>We do not preserve an empty monument to the past; we keep a living hearth of prayer for every generation to come.</blockquote>
        <h3>What to Expect on Sunday</h3>
        <p>Ushers welcome guests at the west porch with printed bulletins containing the complete order of service. Coffee and warm fellowship follow the 10:30 AM Eucharist in the Parish Cloister Hall.</p>
      `,
    },
    acf: {
      subtitle: 'Identity, Confession & Clergy',
      featured_image_url: PARISH_IMAGES.exteriorHeritage,
      featured_image_caption:
        'The weathered limestone facade and bell tower of St. Mary’s in autumn morning light.',
      core_beliefs: [
        {
          numeral: 'I',
          title: 'Reverent Historic Liturgy',
          description:
            'We worship in continuity with the historic Church—uniting Scripture readings, corporate prayer, and the Sacraments.',
        },
        {
          numeral: 'II',
          title: 'Faithful Biblical Preaching',
          description:
            'Every homily seeks to unfold the Scriptures with intellectual honesty, pastoral warmth, and clarity for daily life.',
        },
        {
          numeral: 'III',
          title: 'Sacred Music & Craft',
          description:
            'Our choir, pipe organ, and architectural stewardship honor God through unhurried beauty and excellence.',
        },
        {
          numeral: 'IV',
          title: 'Compassionate Parish Care',
          description:
            'Through our pantry, visitation ministry, and civic partnerships, we serve elderly neighbors and families in need.',
        },
      ],
      clergy_leadership: [
        {
          name: 'The Rev. Canon Arthur Pendelton',
          role: 'Rector & Senior Pastor',
          tenure: 'Called in 2016',
          bio: 'Ordained in 2002, Canon Pendelton previously served parishes in Oxford and New Haven. He oversees preaching, pastoral counseling, and adult catechesis.',
        },
        {
          name: 'The Rev. Margaret Hollis',
          role: 'Associate Priest for Pastoral Care',
          tenure: 'Serving since 2020',
          bio: 'Leads hospital visitation, homebound communion, family formation, and the St. Martha Pantry coalition.',
        },
        {
          name: 'Dr. Thomas Aldridge',
          role: 'Organist & Director of Sacred Music',
          tenure: 'Appointed 2014',
          bio: 'Directs the Adult Parish Choir, Youth Schola, and weekly Evensong recitals on our 1908 pipe organ.',
        },
        {
          name: 'Eleanor Vance',
          role: 'Parish Archivist & Senior Warden',
          tenure: 'Vestry Member since 2019',
          bio: 'Stewards the parish historical collection, masonry preservation trust, and community docent tours.',
        },
      ],
      worship_schedule: WP_SETTINGS_SEED.worship_schedule,
    },
  },
  {
    id: 103,
    slug: 'church-history',
    date: '2026-01-20T10:00:00Z',
    modified: '2026-11-28T16:40:00Z',
    title: { rendered: 'Our Chronicle: 1884 to the Present' },
    excerpt: {
      rendered:
        '<p>From a modest limestone chapel in 1884 to a landmark sanctuary of sacred architecture, music, and neighborhood stewardship.</p>',
    },
    content: {
      rendered: `
        <h2>Stones Laid in Quiet Faith</h2>
        <p>In the spring of 1884, thirty-two founding families laid the limestone cornerstone of St. Mary’s at the edge of Abbey Cloister Lane. Master masons from Vermont and local timber framers raised the hammerbeam nave within eighteen months, dedicating the house of prayer on All Saints’ Day 1885.</p>
        <p>Across wars, economic depressions, and seasons of neighborhood renewal, the parish bell has tolled daily at noon—a steady reminder of stillness above a changing city.</p>
        <blockquote>Every carved oak pew and worn stone step bears silent witness to ordinary saints who kept the lamp of prayer burning through uncertain centuries.</blockquote>
        <h3>Preserving Our Living Archive</h3>
        <p>Our parish muniment room houses hand-inscribed vestry ledgers, original 1884 architectural blueprints, and correspondence spanning nearly a century and a half. Guided historical tours are offered on the first Saturday of each month.</p>
      `,
    },
    acf: {
      subtitle: '140 Years of Heritage',
      featured_image_url: PARISH_IMAGES.archiveManuscript,
      featured_image_caption:
        'Original 1884 architectural elevation and hand-inscribed parish register preserved in the archive.',
      historical_milestones: [
        {
          year: '1884',
          era: 'Foundation',
          title: 'Cornerstone Laid on Abbey Cloister Lane',
          description:
            'Thirty-two founding households charter St. Mary’s Historic Parish and break ground for the Romanesque limestone sanctuary.',
          archivalNote: 'Vestry Ledger I, Folio 3',
        },
        {
          year: '1896',
          era: 'Sanctuary Craft',
          title: 'Installation of the East Stained Glass Lancets',
          description:
            'Seven hand-leaded stained glass windows depicting the Beatitudes are dedicated in memory of the parish founders.',
          archivalNote: 'Glassmakers Guild Contract, 1896',
        },
        {
          year: '1908',
          era: 'Sacred Music',
          title: 'Dedication of the Gallery Pipe Organ',
          description:
            'A three-manual, thirty-eight-rank mechanical-action pipe organ enclosed in carved walnut is inaugurated for Evensong.',
          archivalNote: 'Organ Dedication Program, Oct 1908',
        },
        {
          year: '1943',
          era: 'Wartime Hospitality',
          title: 'Opening of the Cloister Hospitality Canteen',
          description:
            'Parish volunteers serve weekly suppers and maintain an evening prayer vigil for departing service members and families.',
          archivalNote: 'Rector’s War Chronicle, 1943–1945',
        },
        {
          year: '1978',
          era: 'Neighborhood Mercy',
          title: 'Founding of the St. Martha Parish Pantry',
          description:
            'The parish undercroft is converted into a weekly food and winter clothing co-operative serving the historic district.',
          archivalNote: 'Annual Stewardship Report, 1978',
        },
        {
          year: '2024',
          era: 'Renewal',
          title: 'Centennial Limestone & Roof Conservation',
          description:
            'Comprehensive slate roof and bell-tower masonry restoration secures the historic fabric for the coming century.',
          archivalNote: 'Preservation Trust Completion Deed',
        },
      ],
    },
  },
];

export const WP_POSTS_SEED: WPPost[] = [
  {
    id: 201,
    slug: 'advent-lessons-and-carols-2026',
    date: '2026-12-10T09:30:00Z',
    modified: '2026-12-12T08:00:00Z',
    title: { rendered: 'Service of Nine Lessons & Carols by Candlelight' },
    excerpt: {
      rendered:
        '<p>Join the Parish Choir and Youth Schola on Sunday, December 20 at 5:00 PM for our candlelit Advent tradition followed by warm cider in the Cloister Hall.</p>',
    },
    content: {
      rendered: `
        <p>As winter settles over Abbey Cloister Lane, we warmly invite parishioners, neighbors, and friends to our annual Service of Nine Lessons and Carols on Sunday, December 20 at 5:00 PM. Lit solely by beeswax tapers and sanctuary lanterns, the service traces the promise of the Nativity through nine readings from Scripture.</p>
        <h3>Musical Program</h3>
        <p>Under the direction of Dr. Thomas Aldridge, our choir will sing settings by Herbert Howells, Elizabeth Poston, and Boris Ord alongside beloved congregational carols accompanied by the 1908 pipe organ.</p>
        <ul>
          <li><strong>Sanctuary Doors Open:</strong> 4:15 PM for quiet organ prelude</li>
          <li><strong>Processional:</strong> 5:00 PM sharp with solo treble chorister</li>
          <li><strong>Cloister Reception:</strong> Spiced apple cider and shortbread after the blessing</li>
        </ul>
        <p>Admission is open to all without tickets. A freewill offering will support the St. Martha Winter Fuel &amp; Pantry Fund.</p>
      `,
    },
    categories: [1, 2],
    acf: {
      author_name: 'The Rev. Canon Arthur Pendelton',
      author_role: 'Rector',
      featured_image_url: PARISH_IMAGES.choirOrgan,
      featured_image_caption: 'The 1908 carved walnut pipe organ prepared for Advent Evensong.',
      is_pinned_announcement: true,
      event_reference_date: '2026-12-20',
    },
  },
  {
    id: 202,
    slug: 'winter-coat-and-pantry-ingathering',
    date: '2026-12-04T14:00:00Z',
    modified: '2026-12-05T10:00:00Z',
    title: { rendered: 'St. Martha Winter Pantry & Warm Coat Ingathering' },
    excerpt: {
      rendered:
        '<p>Our annual December collection of wool coats, blankets, and shelf-stable staples serves ninety local households throughout the winter months.</p>',
    },
    content: {
      rendered: `
        <p>Each December, the St. Martha Parish Pantry partners with neighborhood social workers and senior living coordinators to ensure that no household near our parish faces winter cold without warm coats or nourishing groceries.</p>
        <p>Collection chests stand inside the west narthex and Cloister Hall entrance. Donations may be brought before Sunday services or delivered to the Parish Office Tuesday through Friday between 9:00 AM and 4:00 PM.</p>
        <h3>Most Needed Provisions</h3>
        <ul>
          <li>New or gently laundered adult and children’s winter coats and wool scarves</li>
          <li>Rolled oats, dried lentils, canned soups, olive oil, and whole-grain pasta</li>
          <li>Twin and full wool blankets and thermal socks</li>
        </ul>
      `,
    },
    categories: [3, 1],
    acf: {
      author_name: 'The Rev. Margaret Hollis',
      author_role: 'Associate Priest',
      featured_image_url: PARISH_IMAGES.communityFellowship,
      featured_image_caption: 'Cloister Hall hospitality table prepared for Thursday pantry volunteers.',
      is_pinned_announcement: true,
    },
  },
  {
    id: 203,
    slug: 'south-nave-stained-glass-conservation-report',
    date: '2026-11-22T11:00:00Z',
    modified: '2026-11-22T11:00:00Z',
    title: { rendered: 'Completion of the South Nave Stained Glass Conservation' },
    excerpt: {
      rendered:
        '<p>After nine months of artisan lead-came conservation, the 1896 Beatitudes windows have returned to the south wall in renewed radiance.</p>',
    },
    content: {
      rendered: `
        <p>Visitors stepping into the south aisle this week will notice an extraordinary warmth of amber, ruby, and cobalt light falling across the limestone floor. Specialist glaziers have completed the delicate conservation of three 1896 lancet panels.</p>
        <p>Every piece of mouth-blown antique glass was documented, gently washed with deionized water, and reset in hand-drawn lead cames protected by ventilated exterior glazing.</p>
        <blockquote>Color muted by six decades of city soot now sings across the nave exactly as our 1896 artisans intended.</blockquote>
      `,
    },
    categories: [4],
    acf: {
      author_name: 'Eleanor Vance',
      author_role: 'Parish Archivist & Senior Warden',
      featured_image_url: PARISH_IMAGES.heroSanctuary,
      featured_image_caption: 'Afternoon sunlight streaming through the newly conserved lancet glass.',
      is_pinned_announcement: false,
    },
  },
  {
    id: 204,
    slug: 'christmas-eve-and-christmas-day-liturgies',
    date: '2026-12-08T10:15:00Z',
    modified: '2026-12-08T10:15:00Z',
    title: { rendered: 'Order of Christmas Eve & Christmas Day Worship' },
    excerpt: {
      rendered:
        '<p>Service times for the 4:00 PM Family Crib Service, 11:00 PM Midnight Candlelight Eucharist, and 10:00 AM Christmas Morning worship.</p>',
    },
    content: {
      rendered: `
        <p>All are welcome to gather beneath the timber arches of St. Mary’s as we celebrate the Feast of the Nativity.</p>
        <h3>Christmas Eve — Thursday, December 24</h3>
        <ul>
          <li><strong>4:00 PM — Family Crib &amp; Carols Service:</strong> Brief scripture readings and traditional carols tailored for young children.</li>
          <li><strong>10:30 PM — Sacred Organ &amp; String Prelude:</strong> Pastoral works by Corelli, Bach, and Vaughan Williams.</li>
          <li><strong>11:00 PM — Midnight Candlelight Eucharist:</strong> Festal choral liturgy with incense and Silent Night by candlelight.</li>
        </ul>
        <h3>Christmas Day — Friday, December 25</h3>
        <ul>
          <li><strong>10:00 AM — Christmas Morning Holy Communion:</strong> Quiet, joyful service with familiar hymns and brief homily.</li>
        </ul>
      `,
    },
    categories: [2, 1],
    acf: {
      author_name: 'Parish Office',
      author_role: 'Liturgical Committee',
      featured_image_url: PARISH_IMAGES.exteriorHeritage,
      featured_image_caption: 'St. Mary’s sanctuary ready to welcome Christmas Eve worshipers.',
      is_pinned_announcement: false,
    },
  },
  {
    id: 205,
    slug: 'epiphany-scripture-reading-circle-registration',
    date: '2026-11-14T09:00:00Z',
    modified: '2026-11-14T09:00:00Z',
    title: { rendered: 'Winter Scripture & Patristic Reading Circle Opens' },
    excerpt: {
      rendered:
        '<p>Eight Wednesday evenings in the Parish Library reading the Gospel of John alongside classic commentary from the early Church.</p>',
    },
    content: {
      rendered: `
        <p>Beginning Wednesday, January 13, our winter reading circle meets around the Parish Library hearth from 6:45 PM to 8:15 PM. Each evening begins with ten minutes of silent reading followed by guided conversation and Compline in the Lady Chapel.</p>
        <p>Printed study guides are provided free of charge at the first session or available in PDF format from our Downloads archive.</p>
      `,
    },
    categories: [2],
    acf: {
      author_name: 'The Rev. Canon Arthur Pendelton',
      author_role: 'Rector',
      featured_image_url: PARISH_IMAGES.archiveManuscript,
      featured_image_caption: 'Study volumes laid out on the oak library table.',
      is_pinned_announcement: false,
    },
  },
];

export const WP_EVENTS_SEED: WPEventCPT[] = [
  {
    id: 301,
    slug: 'nine-lessons-and-carols',
    date: '2026-12-01T00:00:00Z',
    title: { rendered: 'Nine Lessons & Carols by Candlelight' },
    excerpt: {
      rendered:
        '<p>Annual candlelit Advent service with choir, readings, and cloister refreshments.</p>',
    },
    acf: {
      event_date: '2026-12-20',
      event_time: '5:00 PM – 6:30 PM',
      location: 'Main Sanctuary & Cloister Hall',
      liturgical_season: 'Fourth Sunday of Advent',
      contact_email: 'music@stmaryshistoricparish.org',
    },
  },
  {
    id: 302,
    slug: 'christmas-eve-midnight-eucharist',
    date: '2026-12-01T00:00:00Z',
    title: { rendered: 'Midnight Candlelight Eucharist & String Prelude' },
    excerpt: {
      rendered:
        '<p>Festal Christmas Eve liturgy preceded by thirty minutes of organ and strings.</p>',
    },
    acf: {
      event_date: '2026-12-24',
      event_time: '10:30 PM – 12:15 AM',
      location: 'Main Sanctuary',
      liturgical_season: 'Christmas Eve',
      contact_email: 'office@stmaryshistoricparish.org',
    },
  },
  {
    id: 303,
    slug: 'first-saturday-heritage-tour',
    date: '2026-12-02T00:00:00Z',
    title: { rendered: 'First Saturday Architecture & Stained Glass Tour' },
    excerpt: {
      rendered:
        '<p>Docent-led historical walk exploring our 1884 stonework, hammerbeam nave, and archival registers.</p>',
    },
    acf: {
      event_date: '2027-01-02',
      event_time: '11:00 AM – 12:15 PM',
      location: 'West Porch Gathering',
      liturgical_season: 'Christmastide',
      contact_email: 'archives@stmaryshistoricparish.org',
    },
  },
  {
    id: 304,
    slug: 'epiphany-evensong-and-supper',
    date: '2026-12-03T00:00:00Z',
    title: { rendered: 'Epiphany Choral Evensong & Parish Supper' },
    excerpt: {
      rendered:
        '<p>Festal choral vespers celebrating the Feast of the Epiphany followed by shared parish supper.</p>',
    },
    acf: {
      event_date: '2027-01-06',
      event_time: '6:00 PM – 8:30 PM',
      location: 'Main Sanctuary & Cloister Hall',
      liturgical_season: 'Epiphany',
      contact_email: 'fellowship@stmaryshistoricparish.org',
    },
  },
];

export const WP_MINISTRIES_SEED: WPMinistryCPT[] = [
  {
    id: 401,
    slug: 'parish-choir-and-sacred-music',
    title: { rendered: 'Parish Choir & Sacred Music' },
    excerpt: {
      rendered:
        '<p>Stewarding the choral heritage across Sunday Eucharist, Evensong, and seasonal festivals.</p>',
    },
    content: {
      rendered:
        '<p>Our volunteer Adult Choir and Youth Schola rehearse weekly in the Choir Loft, cultivating Gregorian chant, Renaissance polyphony, and classic English hymnody.</p>',
    },
    acf: {
      category: 'Worship & Music',
      meeting_schedule: 'Thursdays, 7:00 PM – 8:45 PM',
      location: 'Gallery Choir Loft',
      leader_name: 'Dr. Thomas Aldridge',
      leader_email: 'music@stmaryshistoricparish.org',
      featured_image_url: PARISH_IMAGES.choirOrgan,
    },
  },
  {
    id: 402,
    slug: 'st-martha-neighborhood-pantry',
    title: { rendered: 'St. Martha Neighborhood Pantry' },
    excerpt: {
      rendered:
        '<p>Weekly grocery hospitality, winter coat drives, and warm soup lunches for local households.</p>',
    },
    content: {
      rendered:
        '<p>Established in 1978, the St. Martha Pantry welcomes neighbors each Thursday morning for fresh produce, shelf staples, and unhurried conversation over tea.</p>',
    },
    acf: {
      category: 'Mercy & Outreach',
      meeting_schedule: 'Thursdays, 9:00 AM – 12:00 PM',
      location: 'Cloister Undercroft',
      leader_name: 'The Rev. Margaret Hollis',
      leader_email: 'outreach@stmaryshistoricparish.org',
      featured_image_url: PARISH_IMAGES.communityFellowship,
    },
  },
  {
    id: 403,
    slug: 'scripture-and-catechesis-circle',
    title: { rendered: 'Scripture & Patristic Study Circle' },
    excerpt: {
      rendered:
        '<p>Unhurried Wednesday evening study of Scripture and Christian classics around the library hearth.</p>',
    },
    content: {
      rendered:
        '<p>Open to lifelong believers and thoughtful inquirers alike, our reading circle pairs close study of biblical books with reflections from Augustine, Chrysostom, and George Herbert.</p>',
    },
    acf: {
      category: 'Christian Formation',
      meeting_schedule: 'Wednesdays, 6:45 PM – 8:15 PM',
      location: 'The Parish Library',
      leader_name: 'The Rev. Canon Arthur Pendelton',
      leader_email: 'rector@stmaryshistoricparish.org',
      featured_image_url: PARISH_IMAGES.archiveManuscript,
    },
  },
  {
    id: 404,
    slug: 'altar-guild-and-sanctuary-care',
    title: { rendered: 'Altar Guild & Heritage Care' },
    excerpt: {
      rendered:
        '<p>Quiet preparation of linen vestments, beeswax candles, seasonal flowers, and historic brass.</p>',
    },
    content: {
      rendered:
        '<p>Serving in rotating monthly teams, the Altar Guild cares for the sanctuary vessels and seasonal hangings with prayerful attention to beauty and reverence.</p>',
    },
    acf: {
      category: 'Worship & Music',
      meeting_schedule: 'Saturdays, 9:30 AM – 11:00 AM',
      location: 'The Sacristy',
      leader_name: 'Clara Thornton',
      leader_email: 'altarguild@stmaryshistoricparish.org',
      featured_image_url: PARISH_IMAGES.heroSanctuary,
    },
  },
  {
    id: 405,
    slug: 'homebound-visitation-companions',
    title: { rendered: 'Homebound Companions & Visitation' },
    excerpt: {
      rendered:
        '<p>Bringing Holy Communion, recorded sermons, handwritten notes, and companionship to parish elders.</p>',
    },
    content: {
      rendered:
        '<p>Trained lay visitors partner with our clergy to ensure senior parishioners who are unable to attend Sunday worship remain woven into the prayer and friendship of the parish.</p>',
    },
    acf: {
      category: 'Pastoral Care',
      meeting_schedule: 'First Tuesday Monthly, 2:00 PM',
      location: 'Lady Chapel & Neighborhood Homes',
      leader_name: 'The Rev. Margaret Hollis',
      leader_email: 'care@stmaryshistoricparish.org',
      featured_image_url: PARISH_IMAGES.exteriorHeritage,
    },
  },
  {
    id: 406,
    slug: 'youth-schola-and-sunday-atelier',
    title: { rendered: 'Youth Schola & Children’s Chapel' },
    excerpt: {
      rendered:
        '<p>Forming children through sacred storytelling, scripture memory, classical hymns, and seasonal crafts.</p>',
    },
    content: {
      rendered:
        '<p>Children gather in the sanctuary with their families before stepping into the south cloister room for age-centered biblical storytelling and choral singing.</p>',
    },
    acf: {
      category: 'Family & Youth',
      meeting_schedule: 'Sundays, 10:30 AM (during Principal Eucharist)',
      location: 'South Cloister Classrooms',
      leader_name: 'Hannah Whitaker',
      leader_email: 'families@stmaryshistoricparish.org',
      featured_image_url: PARISH_IMAGES.communityFellowship,
    },
  },
];

export const WP_VIDEOS_SEED: WPVideoCPT[] = [
  {
    id: 501,
    slug: 'waiting-in-watchful-hope-advent-sermon',
    date: '2026-12-06T12:00:00Z',
    title: { rendered: 'Waiting in Watchful Hope: The Patience of Advent' },
    excerpt: {
      rendered:
        '<p>Second Sunday of Advent homily reflecting on Isaiah’s peaceable kingdom and quiet Christian hope.</p>',
    },
    acf: {
      youtube_url: 'https://www.youtube.com/watch?v=M7lc1UVf-VE',
      speaker: 'The Rev. Canon Arthur Pendelton',
      series: 'Advent Sermons',
      recorded_date: '2026-12-06',
      duration: '24:18',
      scripture_reference: 'Isaiah 11:1–10',
      featured: true,
    },
  },
  {
    id: 502,
    slug: 'choral-evensong-autumn-vespers-recital',
    date: '2026-11-29T18:00:00Z',
    title: { rendered: 'Choral Evensong & 1908 Pipe Organ Voluntary' },
    excerpt: {
      rendered:
        '<p>Recorded live during Advent Vespers in the main sanctuary, featuring psalmody, Magnificat, and organ prelude.</p>',
    },
    acf: {
      youtube_url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
      speaker: 'Dr. Thomas Aldridge & Parish Choir',
      series: 'Sacred Music & Evensong',
      recorded_date: '2026-11-29',
      duration: '38:45',
      scripture_reference: 'Psalm 122 · Magnificat',
      featured: true,
    },
  },
  {
    id: 503,
    slug: 'table-hospitality-in-a-hurried-age',
    date: '2026-11-15T12:00:00Z',
    title: { rendered: 'Table Hospitality in a Hurried Age' },
    excerpt: {
      rendered:
        '<p>Sunday teaching on how unhurried meals and neighborly welcome heal urban loneliness and embody the Gospel.</p>',
    },
    acf: {
      youtube_url: 'https://www.youtube.com/watch?v=ScMzIvxBSi4',
      speaker: 'The Rev. Margaret Hollis',
      series: 'Parish Life & Mercy',
      recorded_date: '2026-11-15',
      duration: '21:50',
      scripture_reference: 'Luke 14:12–24',
      featured: true,
    },
  },
  {
    id: 504,
    slug: 'the-stones-speak-140-years-of-st-marys',
    date: '2026-10-25T15:00:00Z',
    title: { rendered: 'The Stones Speak: 140 Years of Architecture & Prayer' },
    excerpt: {
      rendered:
        '<p>An illustrated heritage lecture by Senior Warden Eleanor Vance examining our 1884 hammerbeam nave and stained glass.</p>',
    },
    acf: {
      youtube_url: 'https://www.youtube.com/watch?v=LXb3EKWsInQ',
      speaker: 'Eleanor Vance, Parish Archivist',
      series: 'Heritage Lectures',
      recorded_date: '2026-10-25',
      duration: '31:12',
      scripture_reference: '1 Peter 2:4–5',
      featured: false,
    },
  },
  {
    id: 505,
    slug: 'psalms-of-ascent-pilgrim-songs',
    date: '2026-10-11T12:00:00Z',
    title: { rendered: 'Songs for the Steep Road: Reflections on Psalm 121' },
    excerpt: {
      rendered:
        '<p>Opening sermon in our autumn series on the Psalms of Ascent, examining steadfast trust across changing seasons.</p>',
    },
    acf: {
      youtube_url: 'https://www.youtube.com/watch?v=YE7VzlLtp-4',
      speaker: 'The Rev. Canon Arthur Pendelton',
      series: 'Psalms of Ascent',
      recorded_date: '2026-10-11',
      duration: '26:04',
      scripture_reference: 'Psalm 121:1–8',
      featured: false,
    },
  },
];

export const WP_PDFS_SEED: WPPdfCPT[] = [
  {
    id: 601,
    slug: 'weekly-parish-bulletin-advent-iii',
    date: '2026-12-13T08:00:00Z',
    title: { rendered: 'Weekly Parish Bulletin — Third Sunday of Advent' },
    excerpt: {
      rendered:
        '<p>Complete order of worship for 10:30 AM Eucharist, lectionary readings, parish intercessions, and December notices.</p>',
    },
    acf: {
      pdf_url: '/api/pdfs/weekly-parish-bulletin-advent-iii.pdf',
      category: 'Weekly Bulletins',
      file_size: '420 KB',
      page_count: 8,
      published_date: '2026-12-13',
      issue_number: 'Vol. CXLII · No. 50',
      summary_sections: [
        'ORDER OF WORSHIP - THIRD SUNDAY OF ADVENT: Processional Hymn "O Come, O Come, Emmanuel" followed by the Collect for Purity and Lectionary Readings from Isaiah 35:1-10, Psalm 146, and Matthew 11:2-11.',
        'RECTOR\'S PASTORAL NOTE: Dear Parishioners, as we approach Nine Lessons and Carols on December 20, may our households slow to receive the quietness and confidence of Christ\'s coming.',
        'PARISH NOTICES: Winter Coat & Pantry donations continue through December 22 in the West Narthex chests. Choir rehearsal meets Thursday at 7:00 PM in the Gallery Loft.',
      ],
    },
  },
  {
    id: 602,
    slug: 'advent-and-christmastide-devotional-2026',
    date: '2026-11-29T08:00:00Z',
    title: { rendered: 'Advent & Christmastide Daily Prayer Booklet' },
    excerpt: {
      rendered:
        '<p>Twenty-eight daily Scripture readings, historic collects, and evening meditations prepared by our parish clergy.</p>',
    },
    acf: {
      pdf_url: '/api/pdfs/advent-and-christmastide-devotional-2026.pdf',
      category: 'Devotionals & Study',
      file_size: '1.1 MB',
      page_count: 32,
      published_date: '2026-11-29',
      issue_number: 'Seasonal Guide · Advent 2026',
      summary_sections: [
        'A RULE OF QUIET PRAYER FOR ADVENT: Read slowly beside a candle, pause in silence for one minute, and close with the Collect of the Week.',
        'WEEK ONE - WATCHFULNESS: Meditations drawn from Romans 13 and the sermons of Lancelot Andrewes.',
        'WEEK TWO TO FOUR: Reflections on Isaiah 40, the Magnificat of Mary, and Christmas morning prayers for families.',
      ],
    },
  },
  {
    id: 603,
    slug: 'annual-parish-stewardship-report-2025',
    date: '2026-02-18T10:00:00Z',
    title: { rendered: 'Annual Parish Stewardship & Vestry Report (2025–2026)' },
    excerpt: {
      rendered:
        '<p>Transparent financial stewardship account, St. Martha Pantry impact summary, and limestone restoration milestones.</p>',
    },
    acf: {
      pdf_url: '/api/pdfs/annual-parish-stewardship-report-2025.pdf',
      category: 'Annual Reports',
      file_size: '890 KB',
      page_count: 24,
      published_date: '2026-02-18',
      issue_number: 'Fiscal Year 2025–2026',
      summary_sections: [
        'WARDENS\' STEWARDSHIP SUMMARY: Through the steady generosity of 214 pledging households, St. Mary\'s completed the fiscal year without debt while expanding neighborhood mercy.',
        'ST. MARTHA PANTRY OUTREACH: Distributed 4,680 grocery baskets across 52 Thursdays and funded winter fuel grants for 34 senior households.',
        'HERITAGE FABRIC PRESERVATION: Completed conservation of three 1896 stained glass lancets and ongoing maintenance of the 1908 pipe organ.',
      ],
    },
  },
  {
    id: 604,
    slug: 'historic-sanctuary-architectural-walking-guide',
    date: '2026-05-10T10:00:00Z',
    title: { rendered: 'Architectural Walking Guide: Our 1884 Sanctuary' },
    excerpt: {
      rendered:
        '<p>Self-guided pamphlet describing the hammerbeam roof, seven Beatitudes stained glass lancets, and 1908 walnut organ.</p>',
    },
    acf: {
      pdf_url: '/api/pdfs/historic-sanctuary-architectural-walking-guide.pdf',
      category: 'Heritage & Archives',
      file_size: '1.4 MB',
      page_count: 16,
      published_date: '2026-05-10',
      issue_number: 'Archival Monograph No. 4',
      summary_sections: [
        'STOP 1 - THE WEST LIMESTONE PORCH (1884): Hand-dressed Vermont limestone archways inscribed with Isaiah 30:15.',
        'STOP 2 - THE HAMMERBEAM NAVE: Clear-span oak trusses erected without interior columns to carry acoustic warmth.',
        'STOP 3 - THE BEATITUDES LANCET WINDOWS (1896): Deep pot-metal mineral glass casting ruby and gold shafts across the chancel.',
      ],
    },
  },
  {
    id: 605,
    slug: 'sacramental-preparation-and-membership-handbook',
    date: '2026-09-05T10:00:00Z',
    title: { rendered: 'Baptism, Confirmation & Parish Membership Handbook' },
    excerpt: {
      rendered:
        '<p>Pastoral guidance for families preparing for Holy Baptism, Confirmation, or Marriage at St. Mary’s Historic Parish.</p>',
    },
    acf: {
      pdf_url: '/api/pdfs/sacramental-preparation-and-membership-handbook.pdf',
      category: 'Pastoral Guides',
      file_size: '540 KB',
      page_count: 14,
      published_date: '2026-09-05',
      issue_number: 'Edition IX · Revised 2026',
      summary_sections: [
        'HOLY BAPTISM: Celebrated within Principal Sunday Worship on major feasts. Parents and sponsors meet twice with the Rector.',
        'HOLY MATRIMONY: Couples are invited to contact the Parish Office six months prior to arrange premarital preparation and organ music.',
      ],
    },
  },
  {
    id: 606,
    slug: 'gospel-of-john-winter-study-reader',
    date: '2026-11-18T10:00:00Z',
    title: { rendered: 'Gospel of John — Winter Reading Circle Syllabus' },
    excerpt: {
      rendered:
        '<p>Eight-week study syllabus with historical notes, patristic excerpts, and weekly reflection questions.</p>',
    },
    acf: {
      pdf_url: '/api/pdfs/gospel-of-john-winter-study-reader.pdf',
      category: 'Devotionals & Study',
      file_size: '680 KB',
      page_count: 20,
      published_date: '2026-11-18',
      issue_number: 'Winter Term 2027',
      summary_sections: [
        'COURSE OVERVIEW: Eight Wednesday evenings in the Parish Library beginning January 13, 2027 at 6:45 PM.',
        'READINGS: The Prologue, Wedding at Cana, Good Shepherd Discourse, and High Priestly Prayer.',
      ],
    },
  },
];
