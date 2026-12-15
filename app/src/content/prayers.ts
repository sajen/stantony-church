// Fixed prayer texts, bundled with the app (they never change).
// Each prayer: [title, paragraphs[]] per language.

import type { Lang } from '../i18n';

export type PrayerGroup = 'catholic' | 'antony';
export type Prayer = { id: string; group: PrayerGroup } & Record<Lang, [string, string[]]>;

export const PRAYERS: Prayer[] = [
  {
    id: 'our-father', group: 'catholic',
    en: ['Our Father', [
      'Our Father, who art in heaven, hallowed be thy name; thy kingdom come, thy will be done on earth as it is in heaven.',
      'Give us this day our daily bread, and forgive us our trespasses, as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen.'
    ]],
    ta: ['பரலோக மந்திரம்', [
      'பரலோகத்தில் இருக்கிற எங்கள் பிதாவே, உம்முடைய நாமம் அர்ச்சிக்கப்படுவதாக. உம்முடைய இராச்சியம் வருக. உம்முடைய சித்தம் பரலோகத்திலே செய்யப்படுவது போல பூலோகத்திலேயும் செய்யப்படுவதாக.',
      'எங்கள் அனுதின உணவை இன்று எங்களுக்குத் தாரும். எங்களுக்குத் தீமை செய்தவர்களை நாங்கள் பொறுப்பது போல எங்கள் பாவங்களைப் பொறுத்தருளும். எங்களைச் சோதனையில் விழவிடாதேயும். தீமையிலிருந்து எங்களை இரட்சித்தருளும். ஆமென்.'
    ]]
  },
  {
    id: 'hail-mary', group: 'catholic',
    en: ['Hail Mary', [
      'Hail Mary, full of grace, the Lord is with thee. Blessed art thou among women, and blessed is the fruit of thy womb, Jesus.',
      'Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.'
    ]],
    ta: ['அருள் நிறைந்த மரியே', [
      'அருள் நிறைந்த மரியே வாழ்க! கர்த்தர் உம்முடனே. பெண்களுக்குள் ஆசீர்வதிக்கப்பட்டவள் நீரே. உம்முடைய திருவயிற்றின் கனியாகிய இயேசுவும் ஆசீர்வதிக்கப்பட்டவரே.',
      'அர்ச்சிஷ்ட மரியாயே, சர்வேசுரனுடைய மாதாவே, பாவிகளாயிருக்கிற எங்களுக்காக இப்பொழுதும் எங்கள் மரண நேரத்திலும் வேண்டிக்கொள்ளும். ஆமென்.'
    ]]
  },
  {
    id: 'glory-be', group: 'catholic',
    en: ['Glory Be', [
      'Glory be to the Father, and to the Son, and to the Holy Spirit. As it was in the beginning, is now, and ever shall be, world without end. Amen.'
    ]],
    ta: ['திரித்துவ புகழ்', [
      'பிதாவுக்கும் சுதனுக்கும் பரிசுத்த ஆவிக்கும் மகிமை உண்டாவதாக. ஆதியிலே இருந்தது போல இப்பொழுதும் எப்பொழுதும் என்றென்றும் இருப்பதாக. ஆமென்.'
    ]]
  },
  {
    id: 'creed', group: 'catholic',
    en: ["Apostles' Creed", [
      'I believe in God, the Father almighty, Creator of heaven and earth, and in Jesus Christ, his only Son, our Lord, who was conceived by the Holy Spirit, born of the Virgin Mary, suffered under Pontius Pilate, was crucified, died and was buried; he descended into hell; on the third day he rose again from the dead; he ascended into heaven, and is seated at the right hand of God the Father almighty; from there he will come to judge the living and the dead.',
      'I believe in the Holy Spirit, the holy catholic Church, the communion of saints, the forgiveness of sins, the resurrection of the body, and life everlasting. Amen.'
    ]],
    ta: ['விசுவாச அறிக்கை', [
      'பரலோகத்தையும் பூலோகத்தையும் படைத்த சர்வ வல்லபரான பிதாவாகிய சர்வேசுரனை விசுவசிக்கிறேன். அவருடைய ஏக சுதனாகிய நம்முடைய ஆண்டவர் இயேசுக்கிறிஸ்துவை விசுவசிக்கிறேன். இவர் பரிசுத்த ஆவியினால் கர்ப்பமாய் உற்பவித்து, அர்ச்சிஷ்ட கன்னி மரியாயிடமிருந்து பிறந்தார். போஞ்சியுஸ் பிலாத்துவின் அதிகாரத்தில் பாடுபட்டு, சிலுவையில் அறையப்பட்டு, மரித்து அடக்கம் செய்யப்பட்டார். பாதாளத்தில் இறங்கி, மூன்றாம் நாள் மரித்தோரிடமிருந்து உயிர்த்தெழுந்தார். பரலோகத்திற்கு எழுந்தருளி, சர்வ வல்லபரான பிதாவாகிய சர்வேசுரனுடைய வலது பக்கத்தில் வீற்றிருக்கிறார். அவ்விடத்திலிருந்து உயிருள்ளவர்களையும் மரித்தவர்களையும் நடுத்தீர்க்க வருவார்.',
      'பரிசுத்த ஆவியை விசுவசிக்கிறேன். அர்ச்சிஷ்ட கத்தோலிக்கு திருச்சபையை விசுவசிக்கிறேன். அர்ச்சிஷ்டவர்களுடைய சமூதீதப் பிரயோஜனத்தை விசுவசிக்கிறேன். பாவப் பொறுத்தலை விசுவசிக்கிறேன். சரீர உத்தானத்தை விசுவசிக்கிறேன். நித்திய சீவியத்தை விசுவசிக்கிறேன். ஆமென்.'
    ]]
  },
  {
    id: 'prayer-st-antony', group: 'antony',
    en: ['Prayer to St. Antony', [
      'O Holy St. Antony, gentlest of Saints, your love for God and charity for His creatures made you worthy, when on earth, to possess miraculous powers.',
      'Encouraged by this thought, I implore you to obtain for me (mention your request).',
      'O gentle and loving St. Antony, whose heart was ever full of human sympathy, whisper my petition into the ears of the sweet Infant Jesus, who loved to be folded in your arms. The gratitude of my heart will ever be yours. Amen.'
    ]],
    ta: ['புனித அந்தோனியாரிடம் செபம்', [
      'ஓ புனித அந்தோனியாரே, புனிதர்களுள் மிகவும் சாந்தமானவரே, இறைவன் மீது நீர் கொண்ட அன்பும் அவருடைய படைப்புகள் மீது நீர் கொண்ட இரக்கமும், இவ்வுலகில் நீர் வாழ்ந்தபோதே புதுமைகள் செய்யும் வரத்தை உமக்குப் பெற்றுத் தந்தன.',
      'இந்த நம்பிக்கையோடு, எனக்கு (உங்கள் வேண்டுதலைக் கூறவும்) பெற்றுத் தரும்படி உம்மை மன்றாடுகிறேன்.',
      'ஓ அன்பும் கனிவும் நிறைந்த புனித அந்தோனியாரே, உம் கரங்களில் தவழ விரும்பிய இனிய குழந்தை இயேசுவின் செவிகளில் என் மன்றாட்டைச் சொல்லும். என் இதயத்தின் நன்றி என்றும் உமக்கே உரியது. ஆமென்.'
    ]]
  },
  {
    id: 'lost-things', group: 'antony',
    en: ['Prayer for Lost Things', [
      'Dear St. Antony, you are the patron of the poor and the helper of all who seek lost articles. Help me to find the object I have lost, so that I will be able to make better use of the time that I will gain for God’s greater honour and glory.',
      'Grant your gracious aid to all who seek what they have lost — especially those who seek to regain God’s grace. Amen.'
    ]],
    ta: ['காணாமற்போனவற்றுக்கான செபம்', [
      'அன்புள்ள புனித அந்தோனியாரே, ஏழைகளின் பாதுகாவலரே, காணாமற்போனவற்றைத் தேடுவோருக்கு உதவுபவரே, நான் இழந்த பொருளைக் கண்டடைய எனக்கு உதவி செய்யும்.',
      'இழந்ததைத் தேடும் அனைவருக்கும், சிறப்பாக இறையருளை மீண்டும் பெற விரும்புவோருக்கும் உமது உதவியைத் தாரும். ஆமென்.'
    ]]
  },
  {
    id: 'tuesday', group: 'antony',
    en: ['Tuesday Novena Prayer', [
      'O glorious St. Antony, faithful servant of God and friend of the poor, we gather on this holy Tuesday seeking your intercession.',
      'Look kindly on our families, our parish and all who suffer. Present our needs before the Lord, that we may live in His grace and come to share His glory. Amen.'
    ]],
    ta: ['செவ்வாய் நவநாள் செபம்', [
      'மகிமை நிறைந்த புனித அந்தோனியாரே, இறைவனின் பிரமாணிக்கமுள்ள ஊழியரே, ஏழைகளின் நண்பரே, இந்தப் புனித செவ்வாயன்று உமது பரிந்துரையை நாடி வந்துள்ளோம்.',
      'எங்கள் குடும்பங்களையும், எங்கள் பங்கையும், துன்புறும் அனைவரையும் கனிவுடன் கண்ணோக்கும். எங்கள் தேவைகளை ஆண்டவர் முன் சமர்ப்பியும். ஆமென்.'
    ]]
  }
];

export const prayersIn = (group: PrayerGroup) => PRAYERS.filter((p) => p.group === group);
export const prayerById = (id: string) => PRAYERS.find((p) => p.id === id);
