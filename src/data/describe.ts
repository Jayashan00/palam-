/**
 * Trilingual job and company copy for the sample data.
 * Jobs typed in by an employer carry their own text in `job.custom`.
 */
import { tx, type Locale } from '@/i18n/config';
import { districts } from './seed';
import type { Category, Company, Job, JobText, Level } from './types';

type Tri<T> = Record<Locale, T>;

const duties: Record<string, Tri<[string, string]>> = {
  it: {
    en: ['Design, build and ship reliable software features', 'Review code and keep quality high with tests'],
    si: ['විශ්වාසදායක මෘදුකාංග විශේෂාංග සැලසුම් කර, ගොඩනඟා, නිකුත් කිරීම', 'කේත සමාලෝචනය කර පරීක්ෂණ මගින් ගුණාත්මකභාවය පවත්වා ගැනීම'],
    ta: ['நம்பகமான மென்பொருள் அம்சங்களை வடிவமைத்து, உருவாக்கி, வெளியிடுதல்', 'குறியீட்டை மதிப்பாய்வு செய்து, சோதனைகள் மூலம் தரத்தைப் பேணுதல்'],
  },
  hospitality: {
    en: ['Give every guest a warm, memorable welcome', 'Keep service standards high during busy shifts'],
    si: ['සෑම අමුත්තෙකුටම උණුසුම්, අමතක නොවන පිළිගැනීමක් ලබා දීම', 'කාර්යබහුල වේලාවන්හිදී පවා සේවා ප්‍රමිතීන් ඉහළින් පවත්වා ගැනීම'],
    ta: ['ஒவ்வொரு விருந்தினருக்கும் அன்பான, மறக்க முடியாத வரவேற்பை வழங்குதல்', 'பரபரப்பான நேரங்களிலும் சேவைத் தரத்தை உயர்வாகப் பேணுதல்'],
  },
  healthcare: {
    en: ['Provide safe, compassionate care to patients', 'Keep accurate records and follow clinical protocols'],
    si: ['රෝගීන්ට ආරක්ෂිත, කරුණාවන්ත සත්කාරයක් ලබා දීම', 'නිවැරදි වාර්තා තබා ගනිමින් සායනික මාර්ගෝපදේශ අනුගමනය කිරීම'],
    ta: ['நோயாளிகளுக்குப் பாதுகாப்பான, கருணையுள்ள பராமரிப்பை வழங்குதல்', 'துல்லியமான பதிவுகளைப் பேணி, மருத்துவ நெறிமுறைகளைப் பின்பற்றுதல்'],
  },
  engineering: {
    en: ['Plan and supervise site work to the approved drawings', 'Make sure every job meets safety and quality standards'],
    si: ['අනුමත සැලසුම්වලට අනුව වැඩබිමේ කටයුතු සැලසුම් කර අධීක්ෂණය කිරීම', 'සෑම කාර්යයක්ම ආරක්ෂණ සහ තත්ත්ව ප්‍රමිතීන්ට අනුකූල බව සහතික කිරීම'],
    ta: ['அங்கீகரிக்கப்பட்ட வரைபடங்களின்படி பணித்தள வேலைகளைத் திட்டமிட்டு மேற்பார்வை செய்தல்', 'ஒவ்வொரு பணியும் பாதுகாப்பு மற்றும் தரத் தரநிலைகளைப் பூர்த்தி செய்வதை உறுதிசெய்தல்'],
  },
  apparel: {
    en: ['Keep production lines running to daily targets', 'Check garments against buyer quality standards'],
    si: ['දෛනික ඉලක්ක අනුව නිෂ්පාදන පේළි ක්‍රියාත්මකව තබා ගැනීම', 'ගැනුම්කරුවන්ගේ තත්ත්ව ප්‍රමිතීන්ට අනුව ඇඟලුම් පරීක්ෂා කිරීම'],
    ta: ['தினசரி இலக்குகளுக்கு ஏற்ப உற்பத்தி வரிசைகளை இயக்குதல்', 'வாங்குநரின் தரத் தரநிலைகளுக்கு ஏற்ப ஆடைகளைச் சரிபார்த்தல்'],
  },
  finance: {
    en: ['Prepare accurate reports, reconciliations and forecasts', 'Follow regulations and keep audit-ready records'],
    si: ['නිවැරදි වාර්තා, ගිණුම් සැසඳීම් සහ පුරෝකථන සකස් කිරීම', 'නියාමන අනුගමනය කර විගණනයට සූදානම් වාර්තා පවත්වා ගැනීම'],
    ta: ['துல்லியமான அறிக்கைகள், கணக்கு இணக்கங்கள் மற்றும் முன்கணிப்புகளைத் தயாரித்தல்', 'ஒழுங்குவிதிகளைப் பின்பற்றி, கணக்காய்வுக்குத் தயாரான பதிவுகளைப் பேணுதல்'],
  },
  education: {
    en: ['Plan and teach engaging lessons', "Track each student's progress and give useful feedback"],
    si: ['සිත් ඇදගන්නා පාඩම් සැලසුම් කර ඉගැන්වීම', 'එක් එක් සිසුවාගේ ප්‍රගතිය නිරීක්ෂණය කර ප්‍රයෝජනවත් ප්‍රතිපෝෂණ ලබා දීම'],
    ta: ['ஈர்க்கும் பாடங்களைத் திட்டமிட்டுக் கற்பித்தல்', 'ஒவ்வொரு மாணவரின் முன்னேற்றத்தையும் கண்காணித்து, பயனுள்ள பின்னூட்டம் வழங்குதல்'],
  },
  sales: {
    en: ['Find new customers and grow existing accounts', 'Run campaigns and report on what works'],
    si: ['නව පාරිභෝගිකයන් සොයා ගනිමින් පවතින ගිණුම් වර්ධනය කිරීම', 'ප්‍රචාරණ ව්‍යාපාර මෙහෙයවා ප්‍රතිඵල වාර්තා කිරීම'],
    ta: ['புதிய வாடிக்கையாளர்களைக் கண்டறிந்து, தற்போதைய கணக்குகளை வளர்த்தல்', 'பிரச்சாரங்களை நடத்தி, அவற்றின் பலன்களை அறிக்கையிடுதல்'],
  },
  logistics: {
    en: ['Coordinate shipments so orders arrive on time', 'Keep stock records accurate and up to date'],
    si: ['ඇණවුම් නියමිත වේලාවට ළඟා වන ලෙස භාණ්ඩ ප්‍රවාහනය සම්බන්ධීකරණය කිරීම', 'තොග වාර්තා නිවැරදිව හා යාවත්කාලීනව තබා ගැනීම'],
    ta: ['ஆர்டர்கள் சரியான நேரத்தில் சென்றடையும் வகையில் சரக்கு அனுப்புதலை ஒருங்கிணைத்தல்', 'இருப்புப் பதிவுகளைத் துல்லியமாகவும் புதுப்பித்த நிலையிலும் பேணுதல்'],
  },
  support: {
    en: ['Answer customer questions by phone, chat and email', 'Solve problems on first contact wherever possible'],
    si: ['දුරකථන, චැට් සහ ඊමේල් මගින් පාරිභෝගික ප්‍රශ්නවලට පිළිතුරු දීම', 'හැකි සෑම විටම පළමු සම්බන්ධතාවයේදීම ගැටලු විසඳීම'],
    ta: ['தொலைபேசி, அரட்டை மற்றும் மின்னஞ்சல் மூலம் வாடிக்கையாளர் கேள்விகளுக்குப் பதிலளித்தல்', 'முடிந்தவரை முதல் தொடர்பிலேயே பிரச்சினைகளைத் தீர்த்தல்'],
  },
  design: {
    en: ['Turn briefs into clear, original visual work', 'Present ideas and refine them with feedback'],
    si: ['අවශ්‍යතා පැහැදිලි, නව්‍ය දෘශ්‍ය නිර්මාණ බවට පත් කිරීම', 'අදහස් ඉදිරිපත් කර ප්‍රතිපෝෂණ අනුව වැඩිදියුණු කිරීම'],
    ta: ['தேவைகளைத் தெளிவான, தனித்துவமான காட்சிப் படைப்புகளாக மாற்றுதல்', 'யோசனைகளை முன்வைத்து, பின்னூட்டத்தின்படி மேம்படுத்துதல்'],
  },
  agriculture: {
    en: ['Manage daily field work and crop quality', 'Guide and support estate teams'],
    si: ['දෛනික ක්ෂේත්‍ර කටයුතු සහ බෝග ගුණාත්මකභාවය කළමනාකරණය කිරීම', 'වතු කණ්ඩායම්වලට මඟ පෙන්වා සහාය වීම'],
    ta: ['தினசரி களப்பணிகளையும் பயிர்த் தரத்தையும் நிர்வகித்தல்', 'தோட்டக் குழுக்களுக்கு வழிகாட்டி ஆதரவளித்தல்'],
  },
};

const sharedDuties: Tri<[string, string]> = {
  en: ['Work closely with colleagues across teams', 'Suggest improvements to how the team works'],
  si: ['වෙනත් කණ්ඩායම්වල සගයන් සමඟ සමීපව කටයුතු කිරීම', 'කණ්ඩායමේ වැඩ කරන ආකාරය වැඩිදියුණු කිරීමට යෝජනා ඉදිරිපත් කිරීම'],
  ta: ['பிற குழுக்களின் சக ஊழியர்களுடன் நெருக்கமாகப் பணியாற்றுதல்', 'குழுவின் பணிமுறையை மேம்படுத்த யோசனைகளை வழங்குதல்'],
};

const experience: Record<Level, Tri<string>> = {
  entry: {
    en: 'No experience needed. We train you on the job',
    si: 'පළපුරුද්දක් අවශ්‍ය නැත. රැකියාවේදීම පුහුණුව ලබා දේ',
    ta: 'அனுபவம் தேவையில்லை. பணியிலேயே பயிற்சி வழங்கப்படும்',
  },
  mid: {
    en: '2 to 4 years of relevant experience',
    si: 'අදාළ ක්ෂේත්‍රයේ වසර 2 සිට 4 දක්වා පළපුරුද්ද',
    ta: 'தொடர்புடைய துறையில் 2 முதல் 4 ஆண்டுகள் அனுபவம்',
  },
  senior: {
    en: '5 or more years of relevant experience',
    si: 'අදාළ ක්ෂේත්‍රයේ වසර 5ක් හෝ ඊට වැඩි පළපුරුද්ද',
    ta: 'தொடர்புடைய துறையில் 5 அல்லது அதற்கு மேற்பட்ட ஆண்டுகள் அனுபவம்',
  },
  lead: {
    en: '8 or more years of experience, including leading a team',
    si: 'කණ්ඩායම් නායකත්වය ඇතුළුව වසර 8ක් හෝ ඊට වැඩි පළපුරුද්ද',
    ta: 'குழுத் தலைமைத்துவம் உட்பட 8 அல்லது அதற்கு மேற்பட்ட ஆண்டுகள் அனுபவம்',
  },
};

const sharedRequirements: Tri<[string, string]> = {
  en: ['A relevant qualification or equivalent practical experience', 'Good communication in Sinhala, Tamil or English'],
  si: ['අදාළ සුදුසුකමක් හෝ ඊට සමාන ප්‍රායෝගික පළපුරුද්දක්', 'සිංහල, දෙමළ හෝ ඉංග්‍රීසි භාෂාවෙන් හොඳ සන්නිවේදන හැකියාව'],
  ta: ['தொடர்புடைய தகைமை அல்லது அதற்கு இணையான நடைமுறை அனுபவம்', 'சிங்களம், தமிழ் அல்லது ஆங்கிலத்தில் நல்ல தொடர்பாடல் திறன்'],
};

const skillsLine: Tri<(skills: string) => string> = {
  en: (s) => `Working knowledge of ${s}`,
  si: (s) => `${s} පිළිබඳ ප්‍රායෝගික දැනුම`,
  ta: (s) => `${s} பற்றிய நடைமுறை அறிவு`,
};

const benefits: Tri<string[]> = {
  en: ['EPF and ETF contributions from day one', 'Medical insurance for you and your family', 'Paid annual leave and festival bonuses', 'Training and a clear path to promotion'],
  si: ['පළමු දිනයේ සිටම EPF සහ ETF දායකත්වය', 'ඔබටත් ඔබේ පවුලටත් වෛද්‍ය රක්ෂණය', 'වැටුප් සහිත වාර්ෂික නිවාඩු සහ උත්සව ප්‍රසාද දීමනා', 'පුහුණුව සහ උසස්වීම් සඳහා පැහැදිලි මාවතක්'],
  ta: ['முதல் நாளிலிருந்தே EPF மற்றும் ETF பங்களிப்பு', 'உங்களுக்கும் உங்கள் குடும்பத்திற்கும் மருத்துவக் காப்புறுதி', 'ஊதியத்துடன் கூடிய வருடாந்த விடுமுறை மற்றும் பண்டிகை போனஸ்', 'பயிற்சி மற்றும் பதவி உயர்வுக்கான தெளிவான பாதை'],
};

const summary: Tri<(title: string, company: string, district: string) => string> = {
  en: (t, c, d) =>
    `${c} is hiring a ${t} in ${d}. You will join a team that values clear communication, steady growth and fair pay.`,
  si: (t, c, d) =>
    `${c} ආයතනය ${d} දිස්ත්‍රික්කයේ ${t} තනතුර සඳහා බඳවා ගැනීම් සිදු කරයි. පැහැදිලි සන්නිවේදනය, වෘත්තීය දියුණුව සහ සාධාරණ වැටුප අගය කරන කණ්ඩායමකට ඔබට එක්විය හැකිය.`,
  ta: (t, c, d) =>
    `${c} நிறுவனம் ${d} மாவட்டத்தில் ${t} பதவிக்கு ஆட்சேர்ப்பு செய்கிறது. தெளிவான தொடர்பாடல், தொழில் வளர்ச்சி மற்றும் நியாயமான சம்பளத்தை மதிக்கும் குழுவில் நீங்கள் இணையலாம்.`,
};

export const districtName = (id: string, locale: Locale) => tx(districts.find((d) => d.id === id)?.name, locale) || id;

export function describeJob(job: Job, company: Company | undefined, locale: Locale): JobText {
  if (job.custom) return job.custom;
  const specific = duties[job.categoryId]?.[locale] ?? [];
  return {
    summary: summary[locale](tx(job.title, locale), company?.name ?? '', districtName(job.districtId, locale)),
    responsibilities: [...specific, ...sharedDuties[locale]],
    requirements: [
      experience[job.level][locale],
      ...sharedRequirements[locale],
      ...(job.skills.length ? [skillsLine[locale](job.skills.slice(0, 3).join(', '))] : []),
    ],
    benefits: benefits[locale],
  };
}

const about: Tri<(c: Company, district: string, category: string) => string> = {
  en: (c, d, cat) =>
    `Founded in ${c.founded}, ${c.name} is based in ${d} and employs ${c.size} people. The company hires through Paalam for roles in ${cat} and related fields.`,
  si: (c, d, cat) =>
    `${c.founded} දී ආරම්භ කළ ${c.name} ආයතනය ${d} දිස්ත්‍රික්කයේ පිහිටා ඇති අතර සේවකයින් ${c.size} දෙනෙකු සේවය කරයි. ${cat} සහ ඊට අදාළ ක්ෂේත්‍රවල තනතුරු සඳහා මෙම ආයතනය පාලම හරහා බඳවා ගැනීම් සිදු කරයි.`,
  ta: (c, d, cat) =>
    `${c.founded} இல் நிறுவப்பட்ட ${c.name} நிறுவனம் ${d} மாவட்டத்தில் அமைந்துள்ளது; ${c.size} ஊழியர்கள் பணியாற்றுகின்றனர். ${cat} மற்றும் தொடர்புடைய துறைகளில் உள்ள பதவிகளுக்கு இந்நிறுவனம் பாலம் மூலம் ஆட்சேர்ப்பு செய்கிறது.`,
};

export function describeCompany(company: Company, category: Category | undefined, locale: Locale): string {
  const own = tx(company.about, locale);
  if (own) return own;
  return about[locale](company, districtName(company.districtId, locale), tx(category?.name, locale));
}
