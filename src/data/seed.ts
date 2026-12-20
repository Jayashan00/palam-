/**
 * Sample data for the demo. Everything here is fictional.
 * Replace this file with API calls when the backend is ready: the rest of
 * the app only talks to the store in src/lib/store.ts.
 */
import type { L } from '@/i18n/config';
import { slugify } from '@/lib/format';
import type {
  Activity,
  ActivityKind,
  Application,
  AppStatus,
  Category,
  Company,
  CompanySize,
  DB,
  District,
  Job,
  JobAlert,
  JobStatus,
  JobType,
  Level,
  Notice,
  Plan,
  Settings,
  TeamMember,
  Transaction,
  TxStatus,
  User,
  WorkMode,
} from './types';

const DAY = 86_400_000;
/** All sample dates are relative to today, so the demo never looks stale. */
export const seedDay = Math.floor(Date.now() / DAY);
/** `days` ago at `hour` o'clock UTC. Anything that would land in the future is pulled back into the last two hours. */
const ago = (days: number, hour = 9) =>
  new Date(Math.min((seedDay - days) * DAY + hour * 3_600_000, Date.now() - (24 - hour) * 7 * 60_000)).toISOString();
const ahead = (days: number) => new Date((seedDay + days) * DAY + 18 * 3_600_000).toISOString();
const l = (en: string, si: string, ta: string): L => ({ en, si, ta });

/* ------------------------------------------------------------------ districts */

export const districts: District[] = [
  ['colombo', 'Colombo', 'කොළඹ', 'கொழும்பு'],
  ['gampaha', 'Gampaha', 'ගම්පහ', 'கம்பஹா'],
  ['kalutara', 'Kalutara', 'කළුතර', 'களுத்துறை'],
  ['kandy', 'Kandy', 'මහනුවර', 'கண்டி'],
  ['matale', 'Matale', 'මාතලේ', 'மாத்தளை'],
  ['nuwara-eliya', 'Nuwara Eliya', 'නුවරඑළිය', 'நுவரெலியா'],
  ['galle', 'Galle', 'ගාල්ල', 'காலி'],
  ['matara', 'Matara', 'මාතර', 'மாத்தறை'],
  ['hambantota', 'Hambantota', 'හම්බන්තොට', 'அம்பாந்தோட்டை'],
  ['jaffna', 'Jaffna', 'යාපනය', 'யாழ்ப்பாணம்'],
  ['kilinochchi', 'Kilinochchi', 'කිලිනොච්චිය', 'கிளிநொச்சி'],
  ['mannar', 'Mannar', 'මන්නාරම', 'மன்னார்'],
  ['vavuniya', 'Vavuniya', 'වවුනියාව', 'வவுனியா'],
  ['mullaitivu', 'Mullaitivu', 'මුලතිව්', 'முல்லைத்தீவு'],
  ['batticaloa', 'Batticaloa', 'මඩකලපුව', 'மட்டக்களப்பு'],
  ['ampara', 'Ampara', 'අම්පාර', 'அம்பாறை'],
  ['trincomalee', 'Trincomalee', 'ත්‍රිකුණාමලය', 'திருகோணமலை'],
  ['kurunegala', 'Kurunegala', 'කුරුණෑගල', 'குருநாகல்'],
  ['puttalam', 'Puttalam', 'පුත්තලම', 'புத்தளம்'],
  ['anuradhapura', 'Anuradhapura', 'අනුරාධපුරය', 'அனுராதபுரம்'],
  ['polonnaruwa', 'Polonnaruwa', 'පොළොන්නරුව', 'பொலன்னறுவை'],
  ['badulla', 'Badulla', 'බදුල්ල', 'பதுளை'],
  ['monaragala', 'Monaragala', 'මොනරාගල', 'மொனராகலை'],
  ['ratnapura', 'Ratnapura', 'රත්නපුර', 'இரத்தினபுரி'],
  ['kegalle', 'Kegalle', 'කෑගල්ල', 'கேகாலை'],
].map(([id, en, si, ta]) => ({ id, name: l(en, si, ta) }));

/* ----------------------------------------------------------------- categories */

const categories: Category[] = [
  { id: 'it', name: l('IT & Software', 'තොරතුරු තාක්ෂණය', 'தகவல் தொழில்நுட்பம்'), short: l('IT', 'තාක්ෂණය', 'ஐ.டி'), icon: 'code', image: 3861959 },
  { id: 'hospitality', name: l('Hotels & Tourism', 'හෝටල් සහ සංචාරක', 'ஹோட்டல் & சுற்றுலா'), short: l('Hotels', 'හෝටල්', 'ஹோட்டல்'), icon: 'hotel', image: 2544830 },
  { id: 'healthcare', name: l('Healthcare', 'සෞඛ්‍ය සේවා', 'சுகாதாரம்'), short: l('Health', 'සෞඛ්‍ය', 'சுகாதாரம்'), icon: 'health', image: 4930705 },
  { id: 'engineering', name: l('Engineering & Construction', 'ඉංජිනේරු සහ ඉදිකිරීම්', 'பொறியியல் & கட்டுமானம்'), short: l('Engineering', 'ඉංජිනේරු', 'பொறியியல்'), icon: 'build', image: 8961146 },
  { id: 'apparel', name: l('Apparel & Manufacturing', 'ඇඟලුම් සහ නිෂ්පාදන', 'ஆடை & உற்பத்தி'), short: l('Apparel', 'ඇඟලුම්', 'ஆடை'), icon: 'apparel', image: 31199588 },
  { id: 'finance', name: l('Banking & Finance', 'බැංකු සහ මූල්‍ය', 'வங்கி & நிதி'), short: l('Finance', 'මූල්‍ය', 'நிதி'), icon: 'finance', image: 8297076 },
  { id: 'education', name: l('Education', 'අධ්‍යාපනය', 'கல்வி'), short: l('Education', 'අධ්‍යාපන', 'கல்வி'), icon: 'education', image: 5212648 },
  { id: 'sales', name: l('Sales & Marketing', 'අලෙවි සහ අලෙවිකරණය', 'விற்பனை & சந்தைப்படுத்தல்'), short: l('Sales', 'අලෙවි', 'விற்பனை'), icon: 'sales', image: 7710142 },
  { id: 'logistics', name: l('Logistics & Transport', 'ප්‍රවාහන සහ සැපයුම්', 'போக்குவரத்து & விநியோகம்'), short: l('Logistics', 'ප්‍රවාහන', 'விநியோகம்'), icon: 'logistics', image: 4487365 },
  { id: 'support', name: l('Customer Service & BPO', 'පාරිභෝගික සේවා', 'வாடிக்கையாளர் சேவை'), short: l('Support', 'සේවා', 'சேவை'), icon: 'support', image: 8204327 },
  { id: 'design', name: l('Design & Media', 'නිර්මාණ සහ මාධ්‍ය', 'வடிவமைப்பு & ஊடகம்'), short: l('Design', 'නිර්මාණ', 'வடிவமைப்பு'), icon: 'design', image: 7675023 },
  { id: 'agriculture', name: l('Agriculture & Plantations', 'කෘෂිකර්මය සහ වැවිලි', 'விவசாயம் & பெருந்தோட்டம்'), short: l('Agriculture', 'කෘෂි', 'விவசாயம்'), icon: 'agri', image: 5042896 },
];

/* ---------------------------------------------------------------------- plans */

const plans: Plan[] = [
  {
    id: 'single',
    name: l('Single post', 'තනි දැන්වීම', 'ஒற்றை விளம்பரம்'),
    blurb: l('For one vacancy, no commitment', 'එක් පුරප්පාඩුවක් සඳහා, බැඳීමකින් තොරව', 'ஒரு வெற்றிடத்திற்கு, எந்தக் கடப்பாடும் இல்லை'),
    price: 4900, billing: 'post', posts: 1, featured: 0, seats: 1, days: 30,
    tracking: true, analytics: false, prioritySupport: false, popular: false, active: true,
  },
  {
    id: 'growth',
    name: l('Growth', 'වර්ධන', 'வளர்ச்சி'),
    blurb: l('For teams that hire every month', 'සෑම මසකම බඳවා ගන්නා කණ්ඩායම් සඳහා', 'ஒவ்வொரு மாதமும் ஆட்சேர்க்கும் குழுக்களுக்கு'),
    price: 14900, billing: 'month', posts: 5, featured: 1, seats: 3, days: 45,
    tracking: true, analytics: true, prioritySupport: false, popular: true, active: true,
  },
  {
    id: 'business',
    name: l('Business', 'ව්‍යාපාරික', 'வணிகம்'),
    blurb: l('For high-volume hiring across branches', 'ශාඛා රැසක් පුරා විශාල බඳවා ගැනීම් සඳහා', 'பல கிளைகளில் பெருமளவு ஆட்சேர்ப்புக்கு'),
    price: 34900, billing: 'month', posts: 20, featured: 5, seats: 10, days: 60,
    tracking: true, analytics: true, prioritySupport: true, popular: false, active: true,
  },
];

/* ------------------------------------------------------------------ companies */

type CompanyRow = [string, string, L, string, string, CompanySize, number, string, number, string | null, number, number, number];
const companyRows: CompanyRow[] = [
  ['orbitra', 'Orbitra Technologies', l('Software for banks, telcos and startups', 'බැංකු, දුරකථන සමාගම් සහ නව ව්‍යාපාර සඳහා මෘදුකාංග', 'வங்கிகள், தொலைத்தொடர்பு நிறுவனங்கள் மற்றும் புதிய தொழில்களுக்கான மென்பொருள்'), 'it', 'colombo', '201-500', 2014, '#0b7f79', 3184356, 'growth', 2, 1, 420],
  ['pekoe', 'Pekoe Pay', l('Simple digital payments for every shop', 'සෑම වෙළඳසැලකටම සරල ඩිජිටල් ගෙවීම්', 'ஒவ்வொரு கடைக்கும் எளிய டிஜிட்டல் கொடுப்பனவுகள்'), 'finance', 'colombo', '51-200', 2019, '#7a3e9d', 7654131, 'single', 0, 0, 300],
  ['lagoon', 'Lagoon & Lantern Hotels', l('Boutique hotels along the southern coast', 'දකුණු වෙරළ තීරයේ සුවිශේෂී හෝටල්', 'தென் கடற்கரையோர தனித்துவமான ஹோட்டல்கள்'), 'hospitality', 'galle', '501-1000', 2006, '#c2571a', 6939763, 'business', 14, 3, 380],
  ['suwaya', 'Suwaya Hospitals', l('Private hospitals in the hill country', 'කඳුකරයේ පෞද්ගලික රෝහල්', 'மலையகத்தின் தனியார் மருத்துவமனைகள்'), 'healthcare', 'kandy', '1000+', 1998, '#c8324a', 31499386, 'growth', 3, 0, 400],
  ['stonebridge', 'Stonebridge Engineering', l('Roads, bridges and commercial buildings', 'මාර්ග, පාලම් සහ වාණිජ ගොඩනැගිලි', 'வீதிகள், பாலங்கள் மற்றும் வணிகக் கட்டடங்கள்'), 'engineering', 'colombo', '201-500', 2003, '#3f5566', 8961073, 'growth', 1, 1, 260],
  ['ruhunu', 'Ruhunu Threads', l('Sportswear made for global brands', 'ගෝලීය සන්නාම සඳහා ක්‍රීඩා ඇඳුම්', 'உலகளாவிய பிராண்டுகளுக்கான விளையாட்டு ஆடைகள்'), 'apparel', 'gampaha', '1000+', 1995, '#b0387a', 4492087, 'business', 16, 4, 200],
  ['vidula', 'Vidula Learning', l('After-school learning centres and online classes', 'පාසලෙන් පසු ඉගෙනුම් මධ්‍යස්ථාන සහ මාර්ගගත පන්ති', 'பாடசாலைக்குப் பிந்தைய கற்றல் நிலையங்கள் மற்றும் இணைய வகுப்புகள்'), 'education', 'kandy', '51-200', 2011, '#2456d6', 8617773, 'single', 0, 0, 240],
  ['minmini', 'Minmini Retail', l('Neighbourhood supermarkets in the east', 'නැගෙනහිර පළාතේ ප්‍රාදේශීය සුපිරි වෙළඳසැල්', 'கிழக்கின் அயல்புற பல்பொருள் அங்காடிகள்'), 'sales', 'batticaloa', '201-500', 2009, '#b97800', 6476260, 'growth', 4, 1, 150],
  ['bluereef', 'BlueReef Logistics', l('Freight, warehousing and last-mile delivery', 'භාණ්ඩ ප්‍රවාහනය, ගබඩා සහ නිවසටම බෙදාහැරීම', 'சரக்குப் போக்குவரத்து, களஞ்சியம் மற்றும் வீட்டு விநியோகம்'), 'logistics', 'colombo', '501-1000', 2001, '#0e6ba8', 4481259, 'growth', 2, 0, 330],
  ['palmyra', 'Palmyra Digital', l('Customer support teams based in Jaffna', 'යාපනය පදනම් කරගත් පාරිභෝගික සහාය කණ්ඩායම්', 'யாழ்ப்பாணத்தை தளமாகக் கொண்ட வாடிக்கையாளர் ஆதரவுக் குழுக்கள்'), 'support', 'jaffna', '51-200', 2017, '#2e7d4f', 8867261, 'growth', 3, 1, 120],
  ['pixelkade', 'Pixelkade Studio', l('Brand, web and motion design studio', 'සන්නාම, වෙබ් සහ චලන නිර්මාණ චිත්‍රාගාරය', 'பிராண்ட், இணைய மற்றும் அசைவூட்ட வடிவமைப்பு ஸ்டுடியோ'), 'design', 'colombo', '11-50', 2020, '#d43d73', 16313504, 'single', 1, 0, 90],
  ['mistvale', 'Mistvale Plantations', l('High-grown tea estates since 1982', '1982 සිට උඩරට තේ වතු', '1982 முதல் மலையகத் தேயிலைத் தோட்டங்கள்'), 'agriculture', 'nuwara-eliya', '1000+', 1982, '#4e7a1e', 321570, 'growth', 2, 0, 180],
];

const companies: Company[] = companyRows.map(
  ([id, name, tagline, categoryId, districtId, size, founded, color, cover, planId, credits, featuredCredits, joined], i) => ({
    id,
    slug: slugify(name),
    name,
    tagline,
    categoryId,
    districtId,
    size,
    founded,
    website: `https://${id}.example`,
    color,
    cover,
    verified: i !== 10,
    status: 'active',
    planId,
    credits,
    featuredCredits,
    ownerId: `e_${id}`,
    createdAt: ago(joined),
  }),
);

/* ----------------------------------------------------------------------- jobs */

type JobRow = [string, string, string, string, string, string, JobType, WorkMode, Level, number, number, string, number, string?];
// title en | si | ta | company | category | district | type | mode | level | min | max | skills | posted days ago | flags
// flags: f featured, u urgent, p pending review, z paused, x closed, oNN openings
const jobRows: JobRow[] = [
  ['Senior Software Engineer', 'ජ්‍යෙෂ්ඨ මෘදුකාංග ඉංජිනේරු', 'மூத்த மென்பொருள் பொறியாளர்', 'orbitra', 'it', 'colombo', 'full-time', 'hybrid', 'senior', 350000, 550000, 'React,Node.js,TypeScript,AWS', 1, 'f o2'],
  ['QA Automation Engineer', 'QA ස්වයංක්‍රීයකරණ ඉංජිනේරු', 'QA தானியக்கப் பொறியாளர்', 'orbitra', 'it', 'colombo', 'full-time', 'hybrid', 'mid', 180000, 280000, 'Playwright,Cypress,API testing', 4],
  ['DevOps Engineer', 'DevOps ඉංජිනේරු', 'DevOps பொறியாளர்', 'orbitra', 'it', 'colombo', 'full-time', 'remote', 'mid', 300000, 450000, 'Kubernetes,Terraform,CI/CD', 6, 'u'],
  ['Software Engineering Intern', 'මෘදුකාංග ඉංජිනේරු සීමාවාසික', 'மென்பொருள் பொறியியல் பயிற்சியாளர்', 'orbitra', 'it', 'colombo', 'internship', 'onsite', 'entry', 40000, 60000, 'JavaScript,Git,SQL', 2, 'o4'],
  ['Financial Analyst', 'මූල්‍ය විශ්ලේෂක', 'நிதி ஆய்வாளர்', 'pekoe', 'finance', 'colombo', 'full-time', 'onsite', 'mid', 150000, 230000, 'Excel,Financial modelling,Power BI', 3],
  ['Accounts Executive', 'ගිණුම් විධායක', 'கணக்கு நிர்வாகி', 'pekoe', 'finance', 'colombo', 'full-time', 'onsite', 'entry', 80000, 120000, 'QuickBooks,Reconciliation,AAT', 9],
  ['Risk and Compliance Officer', 'අවදානම් සහ අනුකූලතා නිලධාරී', 'இடர் மற்றும் இணக்க அதிகாரி', 'pekoe', 'finance', 'colombo', 'full-time', 'hybrid', 'senior', 250000, 380000, 'AML,KYC,Regulatory reporting', 12],
  ['Mobile App Developer', 'ජංගම යෙදුම් සංවර්ධක', 'மொபைல் செயலி உருவாக்குநர்', 'pekoe', 'it', 'colombo', 'full-time', 'hybrid', 'mid', 220000, 340000, 'Flutter,Dart,REST APIs', 2, 'f'],
  ['Executive Chef', 'විධායක සූපවේදී', 'நிர்வாக சமையல் கலைஞர்', 'lagoon', 'hospitality', 'galle', 'full-time', 'onsite', 'lead', 280000, 420000, 'Menu planning,Kitchen management,HACCP', 5, 'f'],
  ['Front Office Executive', 'පෙරටු කාර්යාල විධායක', 'முன்னலுவலக நிர்வாகி', 'lagoon', 'hospitality', 'galle', 'full-time', 'onsite', 'entry', 65000, 95000, 'Opera PMS,Guest service,English', 1, 'o3'],
  ['Guest Relations Manager', 'අමුත්තන් සම්බන්ධතා කළමනාකරු', 'விருந்தினர் உறவு மேலாளர்', 'lagoon', 'hospitality', 'galle', 'full-time', 'onsite', 'senior', 160000, 240000, 'Guest experience,Team leadership', 8],
  ['Housekeeping Supervisor', 'ගෘහ පාලන අධීක්ෂක', 'இல்லப் பராமரிப்பு மேற்பார்வையாளர்', 'lagoon', 'hospitality', 'matara', 'full-time', 'onsite', 'mid', 70000, 100000, 'Housekeeping,Rostering,Inventory', 14],
  ['Registered Nurse', 'ලියාපදිංචි හෙද නිලධාරී', 'பதிவு செய்யப்பட்ட தாதி', 'suwaya', 'healthcare', 'kandy', 'full-time', 'onsite', 'mid', 90000, 140000, 'Patient care,ICU,SLNC registration', 0, 'f u o8'],
  ['Medical Laboratory Technologist', 'වෛද්‍ය රසායනාගාර තාක්ෂණවේදී', 'மருத்துவ ஆய்வகத் தொழில்நுட்பவியலாளர்', 'suwaya', 'healthcare', 'kandy', 'full-time', 'onsite', 'mid', 85000, 130000, 'Haematology,Biochemistry,LIS', 7],
  ['Pharmacist', 'ඖෂධවේදී', 'மருந்தாளர்', 'suwaya', 'healthcare', 'kurunegala', 'full-time', 'onsite', 'mid', 110000, 160000, 'Dispensing,SLMC registration', 10],
  ['Hospital Administrator', 'රෝහල් පරිපාලක', 'மருத்துவமனை நிர்வாகி', 'suwaya', 'healthcare', 'kandy', 'full-time', 'onsite', 'senior', 200000, 300000, 'Operations,Budgeting,Compliance', 16],
  ['Civil Engineer', 'සිවිල් ඉංජිනේරු', 'சிவில் பொறியாளர்', 'stonebridge', 'engineering', 'colombo', 'full-time', 'onsite', 'mid', 180000, 260000, 'AutoCAD,Structural design,IESL', 3, 'f'],
  ['Quantity Surveyor', 'ප්‍රමාණ සමීක්ෂක', 'அளவு மதிப்பீட்டாளர்', 'stonebridge', 'engineering', 'gampaha', 'full-time', 'onsite', 'mid', 150000, 220000, 'BOQ,Cost control,Contracts', 6],
  ['Site Supervisor', 'වැඩබිම් අධීක්ෂක', 'பணித்தள மேற்பார்வையாளர்', 'stonebridge', 'engineering', 'hambantota', 'contract', 'onsite', 'mid', 90000, 130000, 'Site safety,Scheduling,NVQ 4', 11, 'o2'],
  ['Electrical Engineer', 'විදුලි ඉංජිනේරු', 'மின் பொறியாளர்', 'stonebridge', 'engineering', 'colombo', 'full-time', 'onsite', 'senior', 220000, 320000, 'Power systems,MEP,ETAP', 18],
  ['Production Manager', 'නිෂ්පාදන කළමනාකරු', 'உற்பத்தி மேலாளர்', 'ruhunu', 'apparel', 'gampaha', 'full-time', 'onsite', 'senior', 250000, 350000, 'Lean manufacturing,Line balancing', 5],
  ['Quality Controller', 'තත්ත්ව පාලක', 'தரக் கட்டுப்பாட்டாளர்', 'ruhunu', 'apparel', 'gampaha', 'full-time', 'onsite', 'entry', 60000, 85000, 'AQL,Garment inspection', 2, 'o6'],
  ['Sewing Machine Operator', 'මැහුම් යන්ත්‍ර ක්‍රියාකරු', 'தையல் இயந்திர இயக்குநர்', 'ruhunu', 'apparel', 'gampaha', 'full-time', 'onsite', 'entry', 45000, 65000, 'Juki machines,Overlock', 0, 'u o25'],
  ['Merchandiser', 'මර්චන්ඩයිසර්', 'மெர்ச்சண்டைசர்', 'ruhunu', 'apparel', 'gampaha', 'full-time', 'onsite', 'mid', 120000, 180000, 'Buyer communication,Costing,T&A', 13],
  ['English Language Teacher', 'ඉංග්‍රීසි භාෂා ගුරු', 'ஆங்கில மொழி ஆசிரியர்', 'vidula', 'education', 'kandy', 'full-time', 'onsite', 'mid', 75000, 110000, 'TESL,Classroom management', 4, 'f'],
  ['Mathematics Tutor', 'ගණිත උපදේශක', 'கணித ஆசிரியர்', 'vidula', 'education', 'jaffna', 'part-time', 'onsite', 'mid', 40000, 70000, 'O/L and A/L syllabus,Tamil medium', 7],
  ['Curriculum Developer', 'විෂයමාලා සංවර්ධක', 'பாடத்திட்ட உருவாக்குநர்', 'vidula', 'education', 'kandy', 'full-time', 'remote', 'senior', 150000, 210000, 'Instructional design,Assessment', 15],
  ['Student Counsellor', 'ශිෂ්‍ය උපදේශක', 'மாணவர் ஆலோசகர்', 'vidula', 'education', 'kandy', 'full-time', 'onsite', 'mid', 80000, 115000, 'Counselling,Career guidance', 20],
  ['Sales Executive', 'අලෙවි විධායක', 'விற்பனை நிர்வாகி', 'minmini', 'sales', 'batticaloa', 'full-time', 'onsite', 'entry', 60000, 90000, 'Field sales,Tamil,Negotiation', 1, 'o5'],
  ['Digital Marketing Manager', 'ඩිජිටල් අලෙවිකරණ කළමනාකරු', 'டிஜிட்டல் சந்தைப்படுத்தல் மேலாளர்', 'minmini', 'sales', 'colombo', 'full-time', 'hybrid', 'senior', 200000, 300000, 'Meta Ads,SEO,Analytics', 3, 'f'],
  ['Store Manager', 'වෙළඳසැල් කළමනාකරු', 'கடை மேலாளர்', 'minmini', 'sales', 'trincomalee', 'full-time', 'onsite', 'mid', 110000, 150000, 'Retail operations,Stock control', 9],
  ['Brand Executive', 'සන්නාම විධායක', 'பிராண்ட் நிர்வாகி', 'minmini', 'sales', 'colombo', 'full-time', 'onsite', 'mid', 100000, 140000, 'Brand planning,Trade marketing', 17],
  ['Logistics Coordinator', 'ප්‍රවාහන සම්බන්ධීකාරක', 'போக்குவரத்து ஒருங்கிணைப்பாளர்', 'bluereef', 'logistics', 'colombo', 'full-time', 'onsite', 'mid', 90000, 130000, 'Freight forwarding,Customs,ERP', 2],
  ['Warehouse Supervisor', 'ගබඩා අධීක්ෂක', 'கிடங்கு மேற்பார்வையாளர்', 'bluereef', 'logistics', 'gampaha', 'full-time', 'onsite', 'mid', 85000, 120000, 'WMS,Forklift safety,Inventory', 6],
  ['Delivery Rider', 'බෙදාහැරීම් රයිඩර්', 'டெலிவரி ரைடர்', 'bluereef', 'logistics', 'colombo', 'part-time', 'onsite', 'entry', 50000, 80000, 'Motorbike licence,Route planning', 0, 'u o15'],
  ['Supply Chain Analyst', 'සැපයුම් දාම විශ්ලේෂක', 'விநியோகச் சங்கிலி ஆய்வாளர்', 'bluereef', 'logistics', 'colombo', 'full-time', 'hybrid', 'mid', 150000, 210000, 'SQL,Demand planning,Excel', 5, 'f'],
  ['Customer Support Associate', 'පාරිභෝගික සහාය සහකාර', 'வாடிக்கையாளர் ஆதரவு உதவியாளர்', 'palmyra', 'support', 'jaffna', 'full-time', 'onsite', 'entry', 55000, 80000, 'Tamil,English,Zendesk', 1, 'f o10'],
  ['Call Centre Team Lead', 'ඇමතුම් මධ්‍යස්ථාන කණ්ඩායම් නායක', 'அழைப்பு மையக் குழுத் தலைவர்', 'palmyra', 'support', 'jaffna', 'full-time', 'onsite', 'senior', 130000, 180000, 'Coaching,QA scoring,Rostering', 8],
  ['Data Entry Operator', 'දත්ත ඇතුළත් කිරීමේ ක්‍රියාකරු', 'தரவு உள்ளீட்டாளர்', 'palmyra', 'support', 'vavuniya', 'full-time', 'remote', 'entry', 40000, 55000, 'Typing 40 wpm,Excel', 4, 'o6'],
  ['Technical Support Engineer', 'තාක්ෂණික සහාය ඉංජිනේරු', 'தொழில்நுட்ப ஆதரவுப் பொறியாளர்', 'palmyra', 'support', 'jaffna', 'full-time', 'hybrid', 'mid', 110000, 160000, 'Networking,Linux,Ticketing', 12],
  ['UI/UX Designer', 'UI/UX නිර්මාණකරු', 'UI/UX வடிவமைப்பாளர்', 'pixelkade', 'design', 'colombo', 'full-time', 'hybrid', 'mid', 180000, 280000, 'Figma,Design systems,Prototyping', 2, 'f'],
  ['Graphic Designer', 'ග්‍රැෆික් නිර්මාණකරු', 'கிராஃபிக் வடிவமைப்பாளர்', 'pixelkade', 'design', 'colombo', 'full-time', 'onsite', 'entry', 70000, 110000, 'Illustrator,Photoshop,Branding', 6],
  ['Video Editor', 'වීඩියෝ සංස්කාරක', 'வீடியோ தொகுப்பாளர்', 'pixelkade', 'design', 'colombo', 'contract', 'remote', 'mid', 90000, 140000, 'Premiere Pro,After Effects', 10],
  ['Content Writer (Sinhala)', 'අන්තර්ගත ලේඛක (සිංහල)', 'உள்ளடக்க எழுத்தாளர் (சிங்களம்)', 'pixelkade', 'design', 'kandy', 'part-time', 'remote', 'entry', 45000, 75000, 'Sinhala copywriting,SEO', 1, 'p'],
  ['Estate Manager', 'වතු කළමනාකරු', 'தோட்ட மேலாளர்', 'mistvale', 'agriculture', 'nuwara-eliya', 'full-time', 'onsite', 'lead', 220000, 320000, 'Plantation management,Budgeting', 7],
  ['Agronomist', 'කෘෂි විද්‍යාඥ', 'வேளாண் விஞ்ஞானி', 'mistvale', 'agriculture', 'badulla', 'full-time', 'onsite', 'mid', 130000, 190000, 'Soil science,Crop protection', 11],
  ['Tea Factory Officer', 'තේ කර්මාන්තශාලා නිලධාරී', 'தேயிலைத் தொழிற்சாலை அதிகாரி', 'mistvale', 'agriculture', 'nuwara-eliya', 'full-time', 'onsite', 'mid', 85000, 120000, 'Tea manufacture,ISO 22000', 19, 'z'],
  ['Field Officer', 'ක්ෂේත්‍ර නිලධාරී', 'கள அதிகாரி', 'mistvale', 'agriculture', 'ratnapura', 'full-time', 'onsite', 'entry', 60000, 85000, 'Field supervision,Record keeping', 0, 'p o3'],
];

const jobs: Job[] = jobRows.map(([en, si, ta, companyId, categoryId, districtId, type, mode, level, min, max, skills, posted, flags = ''], i) => {
  const status: JobStatus = flags.includes('p') ? 'pending' : flags.includes('z') ? 'paused' : flags.includes('x') ? 'closed' : 'active';
  const openings = Number(/o(\d+)/.exec(flags)?.[1] ?? 1);
  return {
    id: `j${i + 1}`,
    slug: `${slugify(en)}-${companyId}`,
    title: l(en, si, ta),
    companyId,
    categoryId,
    districtId,
    type,
    mode,
    level,
    salaryMin: min,
    salaryMax: max,
    showSalary: i % 9 !== 6,
    skills: skills.split(','),
    openings,
    postedAt: ago(posted, 8 + (i % 9)),
    deadline: ahead(30 - posted + (i % 5) * 3),
    status,
    featured: /(^| )f/.test(flags),
    urgent: /(^| )u/.test(flags),
    views: 140 + ((i * 97) % 23) * 41 + (20 - posted) * 9,
  };
});

/* ---------------------------------------------------------------------- users */

const seekerRows: [string, string, string, string, string[], number | undefined, number, number][] = [
  ['kavindu', 'Kavindu Jayasuriya', 'colombo', 'Full-stack engineer, 4 years with React and Node.js', ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'AWS'], 2379004, 260000, 120],
  ['tharshini', 'Tharshini Sivakumar', 'jaffna', 'Customer support specialist, fluent in Tamil and English', ['Zendesk', 'Tamil', 'English', 'CRM'], 7580821, 85000, 96],
  ['fathima', 'Fathima Rizna', 'kandy', 'AAT-qualified accounts executive', ['QuickBooks', 'Reconciliation', 'Excel', 'Payroll'], 1065084, 110000, 84],
  ['nuwan', 'Nuwan Bandara', 'kurunegala', 'Civil engineer, site experience on road projects', ['AutoCAD', 'Site supervision', 'BOQ'], 6102858, 190000, 70],
  ['sanduni', 'Sanduni Wickramasinghe', 'galle', 'Registered nurse with ICU experience', ['Patient care', 'ICU', 'Emergency care'], 4930705, 120000, 66],
  ['arun', 'Arun Selvarajah', 'batticaloa', 'Sous chef, trained in resort kitchens', ['Kitchen management', 'HACCP', 'Menu planning'], 6498090, 150000, 58],
  ['imran', 'Mohamed Imran', 'colombo', 'Logistics coordinator, freight and customs', ['Freight forwarding', 'Customs', 'ERP'], 2379005, 115000, 51],
  ['dinithi', 'Dinithi Rathnayake', 'gampaha', 'UI designer who codes her own prototypes', ['Figma', 'Design systems', 'HTML/CSS'], 4511649, 200000, 47],
  ['isuru', 'Isuru Madushanka', 'colombo', 'QA engineer, API and UI automation', ['Playwright', 'Postman', 'Java'], undefined, 210000, 40],
  ['priyanka', 'Priyanka Rajendran', 'jaffna', 'Software engineer, Java and Spring Boot', ['Java', 'Spring Boot', 'MySQL'], 1197132, 240000, 33],
  ['chathura', 'Chathura Senanayake', 'kandy', 'DevOps engineer, Kubernetes and Terraform', ['Kubernetes', 'Terraform', 'GitHub Actions'], undefined, 340000, 27],
  ['amaya', 'Amaya Gunasekara', 'colombo', 'Final-year computer science undergraduate', ['JavaScript', 'Python', 'Git'], undefined, 50000, 19],
  ['hiruni', 'Hiruni De Alwis', 'galle', 'Marketing executive, social and content', ['Meta Ads', 'Content', 'Canva'], 5270668, 105000, 12],
  ['vimal', 'Vimal Thevarajah', 'trincomalee', 'Accountant, CA Sri Lanka finalist', ['IFRS', 'Tax', 'Excel'], undefined, 160000, 6],
];

const employerNames: Record<string, [string, number?]> = {
  orbitra: ['Ruwan Dissanayake', 17582358],
  pekoe: ['Shalini Abeywardena'],
  lagoon: ['Chamara de Silva', 7109090],
  suwaya: ['Anoma Herath'],
  stonebridge: ['Lakshan Gunawardena'],
  ruhunu: ['Nirmala Kumari'],
  vidula: ['Pradeep Ekanayake'],
  minmini: ['Vithya Kanagaratnam'],
  bluereef: ['Rizwan Farook'],
  palmyra: ['Sutharsan Nadarajah'],
  pixelkade: ['Hasini Peiris'],
  mistvale: ['Roshan Wijesekara'],
};

const emailOf = (name: string) => `${name.toLowerCase().replace(/[^a-z]+/g, '.')}@mail.example`;

const users: User[] = [
  {
    id: 'a_admin', role: 'admin', name: 'Ishara Fernando', email: 'admin@paalam.example', phone: '+94 11 555 0100',
    districtId: 'colombo', status: 'active', createdAt: ago(480), lastActive: ago(0, 7),
  },
  ...seekerRows.map(([id, name, districtId, headline, skills, avatar, expectedSalary, joined], i): User => ({
    id: `s_${id}`,
    role: 'seeker',
    name,
    email: emailOf(name),
    phone: `+94 7${i % 8} 555 01${String(10 + i)}`,
    avatar,
    districtId,
    status: 'active',
    createdAt: ago(joined),
    lastActive: ago(i % 4, 10),
    headline,
    about: '',
    skills,
    expectedSalary,
    openToWork: i % 5 !== 4,
    profileViews: 18 + ((i * 37) % 60),
    cvName: i % 3 === 2 ? undefined : `${name.split(' ')[0]}_CV.pdf`,
    experience: [],
    education: [],
  })),
  ...companyRows.map(([id, , , , districtId, , , , , , , , joined], i): User => ({
    id: `e_${id}`,
    role: 'employer',
    name: employerNames[id][0],
    email: emailOf(employerNames[id][0]),
    phone: `+94 11 555 02${String(10 + i)}`,
    avatar: employerNames[id][1],
    districtId,
    status: 'active',
    createdAt: ago(joined),
    lastActive: ago(i % 6, 11),
    companyId: id,
  })),
];

const kavindu = users.find((u) => u.id === 's_kavindu')!;
kavindu.about =
  'I build web products end to end. Most recently I led the checkout rebuild for a retail app used across the island. I enjoy mentoring juniors and writing clear documentation.';
kavindu.phone = '';
kavindu.experience = [
  { id: 'x1', title: 'Software Engineer', company: 'Kandy Code Works', from: '2022', to: '', note: 'Led a team of three on a retail checkout rebuild. Cut page load time by half.' },
  { id: 'x2', title: 'Associate Software Engineer', company: 'Harbourline Apps', from: '2020', to: '2022', note: 'Built REST APIs and admin dashboards for logistics clients.' },
];
kavindu.education = [
  { id: 'd1', school: 'University of Moratuwa', qualification: 'BSc (Hons) in Information Technology', year: '2020' },
  { id: 'd2', school: 'Royal College, Colombo', qualification: 'G.C.E. Advanced Level, Physical Science', year: '2015' },
];

/* --------------------------------------------------------------- applications */

const appRows: [string, number, AppStatus, number, number][] = [
  // Orbitra roles, so the employer demo has a full pipeline
  ['kavindu', 1, 'interview', 1, 5], ['priyanka', 1, 'shortlisted', 1, 4], ['chathura', 1, 'applied', 0, 0], ['isuru', 1, 'rejected', 1, 2], ['dinithi', 1, 'applied', 0, 0], ['amaya', 1, 'applied', 0, 0],
  ['isuru', 2, 'offered', 3, 5], ['amaya', 2, 'applied', 2, 0], ['priyanka', 2, 'shortlisted', 3, 3], ['kavindu', 2, 'applied', 1, 0],
  ['chathura', 3, 'interview', 4, 4], ['kavindu', 3, 'shortlisted', 5, 4], ['priyanka', 3, 'applied', 2, 0],
  ['amaya', 4, 'shortlisted', 1, 4], ['isuru', 4, 'applied', 1, 0], ['tharshini', 4, 'applied', 0, 0],
  // other employers
  ['kavindu', 8, 'applied', 1, 0], ['priyanka', 8, 'interview', 1, 4], ['fathima', 5, 'shortlisted', 2, 4], ['fathima', 6, 'offered', 7, 5], ['vimal', 5, 'applied', 1, 0], ['vimal', 7, 'applied', 4, 0],
  ['arun', 9, 'interview', 3, 5], ['hiruni', 10, 'applied', 0, 0], ['sanduni', 13, 'shortlisted', 0, 4], ['sanduni', 16, 'applied', 5, 0],
  ['nuwan', 17, 'interview', 2, 4], ['nuwan', 18, 'applied', 3, 0], ['nuwan', 19, 'rejected', 9, 2],
  ['imran', 33, 'shortlisted', 1, 4], ['imran', 36, 'applied', 2, 0], ['imran', 34, 'applied', 4, 0],
  ['tharshini', 37, 'interview', 1, 5], ['tharshini', 38, 'applied', 5, 0], ['tharshini', 29, 'applied', 1, 0],
  ['dinithi', 41, 'shortlisted', 1, 5], ['dinithi', 42, 'applied', 3, 0], ['hiruni', 30, 'shortlisted', 2, 4], ['hiruni', 32, 'applied', 8, 0],
  ['kavindu', 41, 'rejected', 2, 2], ['arun', 11, 'applied', 6, 0], ['fathima', 25, 'applied', 2, 0],
];

const applications: Application[] = appRows.map(([who, jobNo, status, days, rating], i) => ({
  id: `ap${i + 1}`,
  jobId: `j${jobNo}`,
  userId: `s_${who}`,
  status,
  appliedAt: ago(days, 8 + (i % 10)),
  coverNote:
    i % 3 === 0
      ? 'I have followed your company for a while and this role matches my experience closely. I can start within a month.'
      : i % 3 === 1
        ? 'Please find my profile attached. I would welcome a chance to talk about how I can contribute.'
        : '',
  rating,
  note: status === 'interview' ? 'Strong first call. Invite for a technical round.' : '',
}));

/* --------------------------------------------------------------- transactions */

const txRows: [string, string, number, TxStatus?, boolean?][] = [
  ['orbitra', 'growth', 152], ['orbitra', 'growth', 121], ['orbitra', 'growth', 91], ['orbitra', 'growth', 60], ['orbitra', 'growth', 30], ['orbitra', 'growth', 2],
  ['pekoe', 'single', 140], ['pekoe', 'single', 75], ['pekoe', 'single', 20],
  ['lagoon', 'business', 100], ['lagoon', 'business', 70], ['lagoon', 'business', 40], ['lagoon', 'business', 10],
  ['suwaya', 'business', 160], ['suwaya', 'business', 130], ['suwaya', 'growth', 95], ['suwaya', 'growth', 65], ['suwaya', 'growth', 35], ['suwaya', 'growth', 5],
  ['stonebridge', 'growth', 80], ['stonebridge', 'growth', 50], ['stonebridge', 'growth', 20],
  ['ruhunu', 'business', 45], ['ruhunu', 'business', 15], ['ruhunu', 'single', 118],
  ['vidula', 'single', 110], ['vidula', 'single', 25],
  ['minmini', 'single', 55, 'refunded'], ['minmini', 'growth', 28],
  ['bluereef', 'growth', 125], ['bluereef', 'growth', 95], ['bluereef', 'growth', 64], ['bluereef', 'growth', 33], ['bluereef', 'growth', 3],
  ['palmyra', 'single', 88], ['palmyra', 'growth', 18],
  ['pixelkade', 'single', 70], ['pixelkade', 'single', 42], ['pixelkade', 'single', 12],
  ['mistvale', 'growth', 135], ['mistvale', 'growth', 100, 'failed'], ['mistvale', 'growth', 38],
];

const transactions: Transaction[] = txRows
  .map(([companyId, planId, days, status = 'paid', annual = false], i) => {
    const plan = plans.find((p) => p.id === planId)!;
    return {
      id: `tx${i + 1}`,
      invoice: `PLM-${String(2400 + i)}`,
      companyId,
      planId,
      amount: annual ? Math.round(plan.price * 12 * 0.8) : plan.price,
      status,
      method: i % 4 === 3 ? ('bank' as const) : ('card' as const),
      annual,
      createdAt: ago(days, 9 + (i % 8)),
    };
  })
  .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

/* ------------------------------------------------------------------- the rest */

const alerts: JobAlert[] = [
  { id: 'al1', userId: 's_kavindu', keyword: 'React', categoryId: 'it', districtId: 'colombo', frequency: 'daily', active: true },
  { id: 'al2', userId: 's_kavindu', keyword: '', categoryId: 'it', districtId: '', frequency: 'weekly', active: true },
  { id: 'al3', userId: 's_tharshini', keyword: 'support', categoryId: 'support', districtId: 'jaffna', frequency: 'instant', active: true },
];

const notices: Notice[] = [
  { id: 'n1', userId: 's_kavindu', kind: 'statusChanged', subject: 'j1', status: 'interview', createdAt: ago(0, 6), read: false },
  { id: 'n2', userId: 's_kavindu', kind: 'statusChanged', subject: 'j3', status: 'shortlisted', createdAt: ago(2, 14), read: false },
  { id: 'n3', userId: 's_kavindu', kind: 'applicationSent', subject: 'j8', createdAt: ago(1, 10), read: true },
  { id: 'n4', userId: 'e_orbitra', kind: 'newApplicant', subject: 'j1', createdAt: ago(0, 8), read: false },
  { id: 'n5', userId: 'e_orbitra', kind: 'newApplicant', subject: 'j4', createdAt: ago(0, 7), read: false },
  { id: 'n6', userId: 'e_orbitra', kind: 'paymentReceived', subject: 'PLM-2405', createdAt: ago(2, 9), read: true },
  { id: 'n7', userId: 'a_admin', kind: 'jobPending', subject: 'j48', createdAt: ago(0, 9), read: false },
  { id: 'n8', userId: 'a_admin', kind: 'jobPending', subject: 'j44', createdAt: ago(1, 12), read: false },
  { id: 'n9', userId: 'a_admin', kind: 'companyPending', subject: 'pixelkade', createdAt: ago(3, 12), read: true },
];

const act = (kind: ActivityKind, actor: string, target: string, days: number, hour: number): Activity => ({
  id: `ac_${kind}_${days}_${hour}`,
  kind,
  actor,
  target,
  createdAt: ago(days, hour),
});

const activity: Activity[] = [
  act('jobPosted', 'Roshan Wijesekara', 'Field Officer', 0, 9),
  act('applicationSent', 'Chathura Senanayake', 'Senior Software Engineer', 0, 8),
  act('userRegistered', 'Vimal Thevarajah', 'Job seeker', 0, 7),
  act('jobPosted', 'Hasini Peiris', 'Content Writer (Sinhala)', 1, 12),
  act('paymentReceived', 'Orbitra Technologies', 'PLM-2405', 2, 9),
  act('paymentReceived', 'BlueReef Logistics', 'PLM-2432', 3, 13),
  act('jobApproved', 'Ishara Fernando', 'Registered Nurse', 3, 10),
  act('companyVerified', 'Ishara Fernando', 'Palmyra Digital', 5, 15),
  act('paymentReceived', 'Suwaya Hospitals', 'PLM-2418', 5, 11),
  act('userSuspended', 'Ishara Fernando', 'spam.account@mail.example', 6, 16),
  act('planSaved', 'Ishara Fernando', 'Growth', 9, 10),
  act('paymentRefunded', 'Ishara Fernando', 'PLM-2426', 12, 14),
];

const team: TeamMember[] = [
  { id: 'tm1', companyId: 'orbitra', name: 'Ruwan Dissanayake', email: 'ruwan.dissanayake@mail.example', role: 'owner' },
  { id: 'tm2', companyId: 'orbitra', name: 'Menaka Jayawardena', email: 'menaka@orbitra.example', role: 'recruiter' },
  { id: 'tm3', companyId: 'orbitra', name: 'Kasun Alwis', email: 'kasun@orbitra.example', role: 'viewer' },
];

const settings: Settings = {
  announcementOn: true,
  announcement: l(
    'Job seekers never pay on Paalam. Search, apply and track applications for free.',
    'රැකියා සොයන්නන්ගෙන් පාලම කිසිදු ගාස්තුවක් අය නොකරයි. සෙවීම, අයදුම් කිරීම සහ තත්ත්වය බැලීම නොමිලේ.',
    'வேலை தேடுபவர்களிடம் பாலம் எந்தக் கட்டணமும் அறவிடுவதில்லை. தேடுதல், விண்ணப்பித்தல், நிலையை அறிதல் அனைத்தும் இலவசம்.',
  ),
  requireJobApproval: true,
  allowRegistration: true,
  supportEmail: 'support@paalam.example',
};

export function createSeed(): DB {
  // structuredClone keeps the module-level arrays pristine across "reset demo" calls
  return structuredClone({
    seedDay,
    users,
    companies,
    jobs,
    applications,
    categories,
    plans,
    transactions,
    saved: [
      { userId: 's_kavindu', jobId: 'j41' },
      { userId: 's_kavindu', jobId: 'j36' },
      { userId: 's_kavindu', jobId: 'j30' },
    ],
    alerts,
    notices,
    activity,
    team,
    settings,
  });
}

/** Immutable copy for server components (metadata, sitemap, structured data). */
export const seed: DB = createSeed();

export const DEMO_ACCOUNTS = { seeker: 's_kavindu', employer: 'e_orbitra', admin: 'a_admin' } as const;
