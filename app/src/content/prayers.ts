// Fixed prayer texts, bundled with the app (they never change).
// Each prayer: [title, paragraphs[]] per language.
// Catholic prayers below; St. Antony prayers and songs from the parish booklet after them.

import type { Lang } from '../i18n';

export type PrayerGroup = 'catholic' | 'antony' | 'songs';
/** [title, paragraphs]. Lines inside a paragraph are split by \n; a paragraph starting with "# " is a sub-heading. */
export type PrayerText = [title: string, paras: string[]];
/** Songs have Tamil only. */
export type Prayer = { id: string; group: PrayerGroup; ta: PrayerText; en?: PrayerText };

export const PRAYERS: Prayer[] = [
  {
    id: 'our-father', group: 'catholic',
    en: ['Our Father', [
`Our Father in heaven,
hallowed be your name,
your kingdom come,
your will be done,
on earth as in heaven.
Give us today our daily bread.
Forgive us our sins
as we forgive those who sin against us.
Lead us not into temptation
but deliver us from evil.
For the kingdom, the power, and the glory are yours
now and for ever.
Amen.`
    ]],
    ta: ['பரலோக மந்திரம்', [
`விண்ணுலகில் இருக்கிற எங்கள் தந்தையே,
உமது பெயர் தூயது எனப் போற்றப்பெறுக!
உமது ஆட்சி வருக.
உமது திருவுளம் விண்ணுலகில் நிறைவேறுவது போல
மண்ணுலகிலும் நிறைவேறுக.
எங்கள் அன்றாட உணவை இன்று எங்களுக்குத் தாரும்.
எங்களுக்கு எதிராகக் குற்றம் செய்வோரை
நாங்கள் மன்னிப்பது போல
எங்கள் குற்றங்களை மன்னியும்.
எங்களைச் சோதனைக்கு உட்படுத்தாதேயும்,
தீயோனிடமிருந்து எங்களை விடுவித்தருளும்.
ஆமென்.`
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
      'தந்தைக்கும், மகனுக்கும், தூய ஆவியாருக்கும் மாட்சி உண்டாவதாக. தொடக்கத்திலே இருந்தது போல இப்பொழுதும் எப்பொழுதும் என்றென்றும் இருப்பதாக.\n– ஆமென்.'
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

  // ---- St. Antony: from the parish booklet "புனித அந்தோணியார் புகழ்மாலை" (Malayadivaram, West Tambaram).
  // Tamil exactly as printed. English is our translation (to be checked by the parish).
  {
    id: 'antony-rosary', group: 'antony',
    ta: ['புனித அந்தோணியார் ஜெபமாலை செபிக்கும் முறை', [
      'இச்செபமாலை, ஒரு சுரூபம் 30 மணிகளடங்கியது ஒவ்வொரு சுரூபமும் மும்மூன்று மணிகளாய்க் கோர்த்து இடையில் இடம் விட்டிருக்கிற செபமாலை, புதுமைகள் வேண்டுவோர் Siquaen\'s என்ற செபத்தில் பின்வருமாறு இருக்கிற 13 செபங்களை சொல்லி ஒவ்வொன்றுக்கும் பின் ஒரு விண்ணு, அருள்., திரு.சொல்லி செபிக்க வேண்டும். அதற்குப் புனித பாப்பானவர்களால் அநேக பலன்கள் அளிக்கப் பட்டிருக்கின்றன. மேலும் 1896ஆம் வருடம் ஜூன் மாதம் 9ஆம் தேதி Sacred Congregation of Indulgences என்னும் பரிசுத்த பலன்கள் குழு 100 நாள் பலன் கொடுக்கப் பட்டிருக்கின்றது.',
      '(புனித அந்தோணியாரின் அற்புதங்களைத் தியானித்துச் சொல்லத் தக்கது)',
      'தந்தை, மகன், தூய ஆவியாரின் பெயராலே...\n– ஆமென்.',
      'விண்ணகத்தையும் மண்ணகத்தையும் படைத்த எல்லாம் வல்ல தந்தையாகிய கடவுளை நம்புகின்றேன். அவருடைய ஒரே மகனாகிய நம் ஆண்டவர் இயேசு கிறிஸ்துவை நம்புகின்றேன். இவர் தூய ஆவியால் கருவுற்று கன்னி மரியாவிடமிருந்து பிறந்தார். பொந்தியு பிலாத்தின் அதிகாரத்தில் பாடுபட்டுச் சிலுவையில் அறையப்பட்டு, இறந்து, அடக்கம் செய்யப்பட்டார். பாதாளத்தில் இறங்கி, மூன்றாம் நாள் இறந்தோரிடமிருந்து உயிர்த்தெழுந்தார். விண்ணகத்திற்கு எழுந்தருளி எல்லாம் வல்ல தந்தையாகிய கடவுளின் வலப்பக்கத்தில் வீற்றிருக்கின்றார். அங்கிருந்து வாழ்வோருக்கும் இறந்தோருக்கும் தீர்ப்பு வழங்க வருவார். தூய ஆவியாரை நம்புகின்றேன். புனித, கத்தோலிக்கத் திருஅவையை நம்புகின்றேன். புனிதர்களின் உறவு ஒன்றிப்பை நம்புகின்றேன். பாவமன்னிப்பை நம்புகின்றேன். உடலின் உயிர்ப்பை நம்புகின்றேன். நிலைவாழ்வை நம்புகின்றேன்.\n– ஆமென்.',
      'விண்ணுலகில் இருக்கிற எங்கள் தந்தையே, உமது பெயர் தூயது எனப் போற்றப் பெறுக! உமது ஆட்சி வருக. உமது திருவுளம் விண்ணுலகில் நிறைவேறுவது போல மண்ணுலகிலும் நிறைவேறுக. எங்கள் அன்றாட உணவை இன்று எங்களுக்குத் தாரும். எங்களுக்கு எதிராகக் குற்றம் செய்வோரை நாங்கள் மன்னிப்பது போல எங்கள் குற்றங்களை மன்னியும். எங்களைச் சோதனைக்கு உட்படுத்தாதேயும். தீமையிலிருந்து எங்களை விடுவித்தருளும்.\n– ஆமென்.',
      'அருள் மிகப்பெற்ற புனித அந்தோணியாரே வாழ்க! குழந்தை இயேசுவை கரத்தில் ஏந்தியதால் நீர் போற்றப்படுவீராக உமது வல்லமையும் புதுமையும் எமது வாழ்வில் நிறைவுறச் செய்வீராக.',
      'எங்கள் அன்றாட தேவைகளை இயேசுவிடம் பரிந்துபேசி பெற்றுத்தாரும். எங்கள் பாவங்களிலிருந்து விடுதலை தந்து சோதனை வேதனைகளைத்தாங்கும் பெலனை எங்களுக்கு பெற்றுத்தர வேண்டிக் கொள்ளும்.\n(மூன்று முறை)',
      'தந்தைக்கும், மகனுக்கும், தூய ஆவியாருக்கும் மாட்சி உண்டாவதாக. தொடக்கத்திலே இருந்தது போல இப்பொழுதும் எப்பொழுதும் என்றென்றும் இருப்பதாக.\n– ஆமென்.',
      '# 13 மறையுண்மைகள்',
      'இறைவனின் தூதன் எனவும், நல்ல சிறுவன் எனவும் அழைக்கப்பட்ட புனித அந்தோணியாரிடம் நம் குடும்பங்களில் உள்ள சிறுபிள்ளைகளுக்காக செபிப்போம்.',
      '(விண்ணுலகில் இருக்கிற, 3 முறை அருள் மிகப்பெற்ற,\nதந்தைக்கும், மகனுக்கும்,...\nஓ என் இயேசுவே! எங்கள் பாவங்களைப் பொறுத்தருளும். எங்களை நரக நெருப்பிலிருந்து மீட்டருளும். எல்லாரையும் விண்ணுலகப் பாதையில் நடத்தியருளும். உமது இரக்கம் யாருக்கு அதிகம் தேவையோ, அவர்களுக்குச் சிறப்பான உதவி புரியும்\n– ஆமென்.',
      'வாழ்க, வாழ்க, வாழ்க, அந்தோணியாரே (ஒரு முறை பாடவும்).',
      '2. ஆலய தரையில் சிலுவை வரைந்து அலகையை ஓட்டம் பிடிக்கச்செய்த புனித அந்தோணியாரிடம் சாத்தானை வெல்ல செபிப்போம்.\n– (ஒரு விண்ணு, அருள், தந்தைக்கும்...)',
      '3. தீய மாய சூழலில் சிக்காமல் தனித்தன்மையுடன் வாழ்ந்த புனித அந்தோணியாரிடம் இளைஞர் இளம் பெண்களுக்காக செபிப்போம்.\n– (ஒரு விண்ணு, அருள், தந்தைக்கும்...)',
      '4. துறவற இல்லத்தில் அர்ப்பண உள்ளத்தோடு வாழ்ந்த புனித அந்தோணியாரிடம் செய்யும் செயல்களில் அர்ப்பணத்தோடு வாழ செபிப்போம்.\n– (ஒரு விண்ணு, அருள், தந்தைக்கும்...)',
      '5. நற்கருணை நாதர் மேல் ஆழ்ந்த விசுவாசம் வைத்திருந்த புனித அந்தோணியாரிடம் விசுவாசத்தை அதிகப்படுத்த செபிப்போம்.\n– (ஒரு விண்ணு, அருள், தந்தைக்கும்...)',
      '6. கீழ்ப்படிதல், தாழ்ச்சி முதலிய நற்குணங்களைப் பெற்ற புனித அந்தோணியாரிடம் நற்குணங்களால் நிரம்ப செபிப்போம்.\n– (ஒரு விண்ணு, அருள், தந்தைக்கும்...)',
      '7. இறைவனின் திருவுளத்தை ஏற்றுக்கொண்டு வாழ்ந்த புனித அந்தோணியாரிடம் நம் துன்பத்தில் இறைவன் துணை நிற்க செபிப்போம்.\n– (ஒரு விண்ணு, அருள், தந்தைக்கும்...)',
      '8. தவ முயற்சிகள் செய்து பாவ சோதனைகளை வென்ற புனித அந்தோணியாரிடம் தூய வாழ்வு வாழ செபிப்போம்.\n– (ஒரு விண்ணு, அருள், தந்தைக்கும்...)',
      '9. மறையுரையால் மக்களைக் கவர்ந்த புனித அந்தோணியாரிடம் குருக்களை ஆசீர்வதிக்க செபிப்போம்.\n– (ஒரு விண்ணு, அருள், தந்தைக்கும்...)',
      '10. நூல்களில் உள்ளவற்றை மனப்பாடமாக சொல்லும் நினைவாற்றல் பெற்ற புனித அந்தோணியாரிடம் படிக்கும் பிள்ளைகளுக்காக செபிப்போம்.\n– (ஒரு விண்ணு, அருள், தந்தைக்கும்...)',
      '11. தூய்மையையும், வாய்மையையும் வாழ்க்கையாகக் கொண்ட அந்தோணியாரிடம் தொழில் முனைவோருக்காக செபிப்போம்.\n– (ஒரு விண்ணு, அருள், தந்தைக்கும்...)',
      '12. ஒப்புரவு அளிப்பதில் அதிக ஆர்வம் காட்டிய புனித அந்தோணியாரிடம் பாவிகள் மனந்திரும்ப செபிப்போம்.\n– (ஒரு விண்ணு, அருள், தந்தைக்கும்...)',
      '13. பிரிவினைக் கொள்கைகளை அகற்றுவதில் தெளிந்த அறிவுடைய அந்தோணியாரிடம் கத்தோலிக்க விசுவாசத்தை இழந்து விட்டவர்களுக்காக செபிப்போம்.\n– (ஒரு விண்ணு, அருள், தந்தைக்கும்...)',
      'முதன்மை வானதூதரான புனித மிக்கேலே வானதூதர்களான கபிரியேலே, இராபேலே, திருத்தூதர்களான புனித பேதுருவே பவுலே, யோவானே, நாங்கள் எத்துணை பாவிகளாய் இருந்தாலும் நாங்கள் இப்போது வேண்டிக்கொண்ட இந்த 39 மணி மன்றாட்டையும் புனித அந்தோணியாரின் திருப்பாதத்திலே காணிக்கையாக வைக்க உங்களை மன்றாடுகிறோம்.',
      'இதனால் பாவிகள் மனந்திரும்பும்படியாகவும், உத்தரிக்கிற ஸ்தலத்தில் இருக்கின்ற ஆத்மாக்கள் மோட்சம் சேரும்படியாகவும், வேண்டுதல் செய்யும் அனைத்து பக்தர்களின் கருத்துகள் நிறைவேறும் படியாகவும் வேண்டி மன்றாடுகிறோம்.',
      'எங்கள் பாதுகாவலரான மலையடிவாரம் புனித அந்தோணியாரே எங்களுக்காக வேண்டிக் கொள்ளும்.\n(மூன்று முறை சொல்லவும்)',
      'தந்தை, மகன், தூய ஆவியாரின் பெயராலே.\n– ஆமென்',
      '“தேவதாய், பாவிகளுக்கு அடைக்கலமாகவும், பாவங்களை எதிர்ப்பதற்கு போதுமான பலத்தையும் தருகிறார்”.\n– புனித அந்தோணியார்'
    ]],
    en: ['How to Pray the St. Antony Rosary', [
      'This rosary has 30 beads on one string, each string strung in sets of three beads with a space between. Those who seek miracles should say the 13 prayers below, taken from the prayer "Si quaeris", and after each one say an Our Father, a Hail St. Antony and a Glory Be. The Holy Fathers have granted many indulgences for it. In addition, on 9 June 1896 the Sacred Congregation of Indulgences granted an indulgence of 100 days.',
      '(It is good to say this while meditating on the miracles of St. Antony.)',
      'In the name of the Father, and of the Son, and of the Holy Spirit...\n– Amen.',
      'I believe in God, the Father almighty, Creator of heaven and earth, and in Jesus Christ, his only Son, our Lord, who was conceived by the Holy Spirit, born of the Virgin Mary, suffered under Pontius Pilate, was crucified, died and was buried; he descended into hell; on the third day he rose again from the dead; he ascended into heaven, and is seated at the right hand of God the Father almighty; from there he will come to judge the living and the dead. I believe in the Holy Spirit, the holy catholic Church, the communion of saints, the forgiveness of sins, the resurrection of the body, and life everlasting.\n– Amen.',
      'Our Father in heaven, hallowed be your name, your kingdom come, your will be done, on earth as in heaven. Give us today our daily bread. Forgive us our sins as we forgive those who sin against us. Lead us not into temptation but deliver us from evil.\n– Amen.',
      'Hail, St. Antony, full of grace! Because you held the Child Jesus in your arms, may you be praised. May your power and your wonders be fulfilled in our lives.',
      'Plead with Jesus and obtain for us our daily needs. Free us from our sins, and pray that we receive the strength to bear trials and sufferings.\n(Three times)',
      'Glory be to the Father, and to the Son, and to the Holy Spirit. As it was in the beginning, is now, and ever shall be, world without end.\n– Amen.',
      '# The 13 Mysteries',
      'Let us pray to St. Antony, who was called the messenger of God and the good child, for the little children in our families.',
      '(Our Father, Hail St. Antony three times,\nGlory Be...\nO my Jesus! Forgive us our sins. Save us from the fire of hell. Lead everyone on the path to heaven. Give special help to those who most need your mercy.\n– Amen.',
      'Hail, hail, hail, St. Antony! (Sing once.)',
      '2. Let us pray to St. Antony, who drew a cross on the church floor and put the devil to flight, that we may overcome Satan.\n– (Our Father, Hail St. Antony, Glory Be...)',
      '3. Let us pray to St. Antony, who lived true to himself without being caught in a world of evil and deceit, for young men and young women.\n– (Our Father, Hail St. Antony, Glory Be...)',
      '4. Let us pray to St. Antony, who lived in the friary with a heart given to God, that we may live with dedication in all we do.\n– (Our Father, Hail St. Antony, Glory Be...)',
      '5. Let us pray to St. Antony, who had deep faith in the Lord of the Eucharist, that our faith may grow.\n– (Our Father, Hail St. Antony, Glory Be...)',
      '6. Let us pray to St. Antony, who had virtues such as obedience and humility, that we may be filled with virtue.\n– (Our Father, Hail St. Antony, Glory Be...)',
      '7. Let us pray to St. Antony, who lived accepting the will of God, that God may stand by us in our sufferings.\n– (Our Father, Hail St. Antony, Glory Be...)',
      '8. Let us pray to St. Antony, who did penance and overcame the temptations of sin, that we may live pure lives.\n– (Our Father, Hail St. Antony, Glory Be...)',
      '9. Let us pray to St. Antony, who drew people by his preaching, that priests may be blessed.\n– (Our Father, Hail St. Antony, Glory Be...)',
      '10. Let us pray to St. Antony, who had the memory to recite by heart what was in books, for children who are studying.\n– (Our Father, Hail St. Antony, Glory Be...)',
      '11. Let us pray to St. Antony, who made purity and truthfulness his way of life, for those who run their own business.\n– (Our Father, Hail St. Antony, Glory Be...)',
      '12. Let us pray to St. Antony, who was eager to grant reconciliation, that sinners may turn back to God.\n– (Our Father, Hail St. Antony, Glory Be...)',
      '13. Let us pray to St. Antony, wise and clear in removing teachings that divide, for those who have lost the Catholic faith.\n– (Our Father, Hail St. Antony, Glory Be...)',
      'St. Michael the Archangel, archangels Gabriel and Raphael, holy apostles Peter, Paul and John: sinners though we are, we beg you to place this prayer of 39 beads that we have now prayed as an offering at the holy feet of St. Antony.',
      'Through it we pray that sinners may turn back to God, that the souls in purgatory may reach heaven, and that the intentions of all the devotees who pray may be fulfilled.',
      'St. Antony of Malayadivaram, our protector, pray for us.\n(Say three times)',
      'In the name of the Father, and of the Son, and of the Holy Spirit.\n– Amen',
      '“The Mother of God is a refuge for sinners, and gives enough strength to resist sin.”\n– St. Antony'
    ]]
  },
  {
    id: 'antony-litany', group: 'antony',
    ta: ['புனித அந்தோணியாரின் மன்றாட்டு மாலை', [
`ஆண்டவரே இரக்கமாயிரும்
கிறிஸ்துவே இரக்கமாயிரும்
ஆண்டவரே இரக்கமாயிரும்
கிறிஸ்துவே எங்கள் பிரார்த்தனையைக் கேட்டருளும்
கிறிஸ்துவே எங்கள் பிரார்த்தனையை
நன்றாய்க் கேட்டருளும்`,
`பரத்தை படைத்த பிதா சர்வேசுரா..
எங்களுக்காக வேண்டிக்கொள்ளும்
உலகத்தை மீட்ட சுதன் தேவா...
எங்களுக்காக வேண்டிக்கொள்ளும்
பரிசுத்த ஆவி சர்வேசுரா..
எங்களுக்காக வேண்டிக்கொள்ளும்
தமத்திருத்துவ ஏக சர்வேசுரா..
எங்களுக்காக வேண்டிக்கொள்ளும்
அர்சிஷ்ட மரியாயே..
எங்களுக்காக வேண்டிக்கொள்ளும்`,
`பக்தி சுவாலக சபையின் பாதுகாவலரே.....
எங்களுக்காக வேண்டிக்கொள்ளும்
தேவத்தாய்க்கு விசேஷ பிரியமான
புனித அந்தோணியாரே......
எங்களுக்காக வேண்டிக்கொள்ளும்
பக்தி சுவாலக சபையின் நவரத்தினமான
புனித அந்தோணியாரே......
பக்தி சுவாலக பிரான்சிஸ்குவை உத்தம
விதமாய் கண்டு பாவித்தவரான
புனித அந்தோணியாரே.....
ஆத்துமாக்களை இரட்சிக்க வேண்டுமென்னும்
ஆவலினால் அப்போஸ்தலரான
புனித அந்தோணியாரே.....
தேவஸ்னேக பெருக்கத்தினால் வேதசாட்சியான
புனித அந்தோணியாரே.....
புண்ணியங்களினால் பூரண ஸ்துதியாரான
புனித அந்தோணியாரே.....
கன்னியர்களுடைய புனிதத்தன்மையுடைய
புனித அந்தோணியாரே.....
உமது கரங்களில் திவ்விய பாலனை ஏந்தப்பேறுபெற்ற
புனித அந்தோணியாரே.....
பதித மார்க்கங்களை சிதறடிக்கும் சம்மட்டியான
புனித அந்தோணியாரே.....
திருச்சபையின் தெளிவான தீபமான
புனித அந்தோணியாரே.....
கீழ்படிதலுக்கு உத்தம மாதிரிகையான
புனித அந்தோணியாரே.....
தரித்திரத்தை குறையற நேசித்தவரான
புனித அந்தோணியாரே......
கற்பில் தூய்மையின் லீலியான
புனித அந்தோணியாரே.......
சிநேகத்தால் வாசனை வீசுகின்ற ரோஜா புஷ்பமான
புனித அந்தோணியாரே.......
பேய்களை நடுநடுங்கச் செய்கிறவரான
புனித அந்தோணியாரே.......
கஸ்திப்படுகிறவர்களுக்கு தேற்றரவான
புனித அந்தோணியாரே.......
யாத்திரைகாரருக்கு வழிகாட்டியான
புனித அந்தோணியாரே.....
வியாதிக்காரரை குணப்படுத்துகிறவரான
புனித அந்தோணியாரே.....
புதுமைகளினால் பிரபல்யமான
புனித அந்தோணியாரே .....
ஊமைகளுக்குப் பேசும்வரம் அளிக்கிறவரான
புனித அந்தோணியாரே .....
செவிடருக்கு கேட்கும் சக்தி அளிக்கிறவரான
புனித அந்தோணியாரே .....
குருடருக்குப் பார்வை அளிக்கிறவரான
புனித அந்தோணியாரே .....
முடவர்களை சுகப்படுத்துகிறவரான
புனித அந்தோணியாரே .....
மரித்தவர்களை உயிர்ப்பிக்கச் செய்கின்றவரான
புனித அந்தோணியாரே .....
காணாமல் போன பொருட்களைக் கண்டெடுக்கச்
செய்கிறவரான புனித அந்தோணியாரே .....
உம்மை மன்றாடுகின்றவர்களுக்கெல்லாம் தவறாமல்
உதவி செய்கிறவரான புனித அந்தோணியாரே.......
பசாசின் சகல தொல்லைகளிலிருந்து எங்களை
காக்கும் புனித அந்தோணியாரே.......
இடி, பெரும் காற்று நின்று எங்களைக்காக்கும்
புனித அந்தோணியாரே......
எங்கள் ஆயுட்காலமெல்லாம் எங்களுக்கு உதவி
செய்யும் புனித அந்தோணியாரே.......
மலையடிவாரம் அமர்ந்து வரம் தரும்
புனித அந்தோணியாரே.......
நற்கருணையின் முன் கழுதையை மண்டியிடச்
செய்தவரான புனித அந்தோணியாரே ......
மீன்களுக்குப் போதித்தவரான புனித அந்தோணியாரே.......
கடலலையினைத் தடுத்தவரான
புனித அந்தோணியாரே.....
கோடி அற்புதம், அதிசயங்களைச் செய்கிறவரான
புனித அந்தோணியாரே.....
திருச்சிலுவையை நேசித்தவரான
புனித அந்தோணியாரே.....
அடிமைகளை மீட்கிறவரான
புனித அந்தோணியாரே.......
தர்மத்தை விரும்பிச்செய்கிறவரான
புனித அந்தோணியாரே.......`,
`உலகின் பாவங்களைப் போக்கும்
உத்தம செம்மறி புருவையாம்
உன்னத இயேசு கிறிஸ்துவே
எங்கள் பாவங்களைப் பொறுத்தருளும்`,
`உலகின் பாவங்களைப் போக்கும்
உத்தம செம்மறி புருவையாம்
உன்னத இயேசு கிறிஸ்துவே
எங்கள் பிரார்த்தனை கேட்டருளும்`,
`உலகின் பாவங்களைப் போக்கும்
உத்தம செம்மறி புருவையாம்
உன்னத இயேசு கிறிஸ்துவே
எங்களை தயைபண்ணி இரட்சியும்`
    ]],
    en: ['Litany of St. Antony', [
`Lord, have mercy.
Christ, have mercy.
Lord, have mercy.
Christ, hear our prayer.
Christ, graciously
hear our prayer.`,
`God the Father, Creator of heaven,
have mercy on us.
God the Son, Redeemer of the world,
have mercy on us.
God the Holy Spirit,
have mercy on us.
Holy Trinity, one God,
have mercy on us.
Holy Mary,
pray for us.`,
`Patron of the Seraphic Order.....
pray for us.
St. Antony, specially beloved
of the Mother of God......
pray for us.
St. Antony, jewel
of the Seraphic Order......
St. Antony, who perfectly followed
the Seraphic St. Francis.....
St. Antony, apostle
in your zeal to save souls.....
St. Antony, martyr
through your great love of God.....
St. Antony, worthy of full praise
for your virtues.....
St. Antony, pure
as the virgins.....
St. Antony, blessed to hold
the Divine Child in your arms.....
St. Antony, hammer
that shatters false teachings.....
St. Antony, bright lamp
of the Church.....
St. Antony, perfect model
of obedience.....
St. Antony, who loved poverty
without fault......
St. Antony, lily
of chastity and purity.......
St. Antony, rose
fragrant with love.......
St. Antony, who makes
the devils tremble.......
St. Antony, comfort
of the sorrowful.......
St. Antony, guide
of pilgrims.....
St. Antony, healer
of the sick.....
St. Antony, famous
for your miracles.....
St. Antony, who gives
speech to the mute.....
St. Antony, who gives
hearing to the deaf.....
St. Antony, who gives
sight to the blind.....
St. Antony, who heals
the lame.....
St. Antony, who raises
the dead.....
St. Antony, who helps us
find what is lost.....
St. Antony, who never fails to help
all who pray to you.......
St. Antony, who guards us
from every attack of the devil.......
St. Antony, who stands and shields us
from thunder and great winds......
St. Antony, who helps us
all the days of our life.......
St. Antony, who sits at Malayadivaram
and grants favours.......
St. Antony, who made the donkey
kneel before the Eucharist......
St. Antony, who preached to the fishes.......
St. Antony, who held back
the waves of the sea.....
St. Antony, worker of countless
miracles and wonders.....
St. Antony, lover
of the Holy Cross.....
St. Antony, who sets
captives free.......
St. Antony, who gladly
gives to the poor.......`,
`Jesus Christ most high,
perfect Lamb of God,
who takes away the sins of the world,
forgive us our sins.`,
`Jesus Christ most high,
perfect Lamb of God,
who takes away the sins of the world,
hear our prayer.`,
`Jesus Christ most high,
perfect Lamb of God,
who takes away the sins of the world,
have mercy on us and save us.`
    ]]
  },
  {
    id: 'antony-praise', group: 'antony',
    ta: ['மலையடிவாரம் புனித அந்தோணியாருக்கு புகழுரை', [
`இப்புண்ணிய ஷேத்ரத்தில்,
மாட்சிமை தங்கிய மேலான சிம்மாசனத்தில்
கிருபாசனம் கொண்டு எழுந்தருளியிருக்கிற
புனித அந்தோணியாரே!
பரிசுத்த தனம் விளங்கும் லீலியே!
விலைமதிக்கப்படாத மாணிக்கமே!`,
`பரலோக பூலோக காவலரே!
கஸ்தி துன்பப்படுகிறவர்களுக்கு
பரம சஞ்சீவியானவரே!
பாவிகளின் தஞ்சமே உமது இன்பமான
சந்நிதானம் தேடி வந்தோம்`,
`உமது திருமுக மண்டலத்தை அண்ணாந்து பார்த்து
உம்மை கெஞ்சி மன்றாடுகிறோம்
மகா சிரவனம் பொருந்திய புனித அந்தோணியாரே !
சூரத்தனம் உள்ள மேய்ப்பரே !
பசாசுகளை மிரட்டி ஓட்டுபவரே !
திருச்சபையின் கருணையின் கண்ணாடியானவரே !
இவ்வுலகில் எங்கள் ஆதரவும் நீர் அல்லவோ !
எங்கள் தஞ்சமும் நீரல்லவோ
எங்கள் சந்தோஷமும், நம்பிக்கையும்,
பாக்கியமும் நீரல்லவோ!`,
`நீர் எங்கள் ஞானத்தந்தை என்பதை
எங்களுக்கு காண்பியும்
பிள்ளைகள் செய்த குற்றங்களை
தாய் தந்தையர்கள் பாராட்டுவார்களோ !`,
`உம்மைத்தேடி வந்த நிர்பாக்கியர்கள் பேரில் தயவாயிரும்
அழுகிறவர்களை அரவணையும்,
அல்லல்படுகிறவர்களுக்கு ஆறுதலாக வாரும் !`,
`நீர் இரங்காவிட்டால் எங்களுக்கு வேறு யார் இரங்குவார்?
நீர் ஆதரியாவிட்டால் எங்களை வேறு யார் ஆதரிப்பார்?
நீர் நினையாவிட்டால் எங்களை வேறு யார் நினைப்பார்?
நீர் உதவாவிட்டால் எங்களுக்கு வேறு யார் உதவுவார்?`,
`தஞ்சமென்று ஓடி வந்த அடியார்கள் மேல் தயவாயிரும்!
பரிசுத்த வெண்மையின் தூயதான தயாபரமே
தயைகடலே தவிப்பவர்க்கு தடாகமே!
தனித்தவர்களுக்கு தஞ்சமே!
உமது இன்பமான சன்னிதானம் தேடிவந்தோம்.
ஆறு காடு கடல்களை கடந்து ஓடி வந்தோம்.
துன்பம் பிணி வறுமை முதலிய
கேடுகளினாலே வாடி நொந்தோம்`,
`எங்கள் நம்பிக்கை வீண்போகுமோ?
எங்கள் மன்றாட்டு மறுக்கப்படுமோ?
எங்கள் யாத்திரைகள் பயனற்றதாய் போகுமோ?`,
`எங்கள் அழுகை கண்ணீர் உம்முடைய இதயத்தை
உருக்காது போகுமோ?
அப்படி ஆகுமோ ஐயா
எங்களின் அன்பான தகப்பனே?`,
`எங்களை முழுவதும் ஒப்புக்கொடுக்கிறோம்
எங்களைக் கையேற்றுக் கொண்டு ஆசீர்வதித்தருளும்
ஆமென்.`
    ]],
    en: ['Praise of St. Antony of Malayadivaram', [
`St. Antony,
enthroned in this holy shrine
on a high and glorious throne,
seated on the seat of mercy!
Lily shining with holiness!
Priceless jewel!`,
`Guardian of heaven and earth!
For those in sorrow and suffering
you are the healing remedy from above!
Refuge of sinners, we have come
seeking your gracious presence.`,
`Looking up at your holy face,
we plead with you and pray.
St. Antony, greatly renowned!
Courageous shepherd!
You who drive away the devils!
Mirror of the Church's mercy!
Are you not our support in this world?
Are you not our refuge?
Are you not our joy, our hope
and our blessing?`,
`Show us
that you are our spiritual father.
Would a mother and father
hold their children's faults against them?`,
`Be kind to the unfortunate who have come seeking you.
Embrace those who weep,
come as comfort to those in distress!`,
`If you do not have pity on us, who else will?
If you do not support us, who else will?
If you do not remember us, who else will?
If you do not help us, who else will?`,
`Be kind to your servants who have run to you for refuge!
Pure and merciful one, holy in your whiteness,
ocean of mercy, pool for those who thirst!
Refuge of the lonely!
We have come seeking your gracious presence.
We have hurried here across rivers, forests and seas.
We are worn out and grieving
from sorrow, sickness, poverty and other troubles.`,
`Will our hope be in vain?
Will our prayer be refused?
Will our pilgrimages come to nothing?`,
`Will our weeping and tears
fail to melt your heart?
Could that ever be,
our loving father?`,
`We offer ourselves to you completely.
Accept us and bless us.
Amen.`
    ]]
  },
  {
    id: 'antony-favours', group: 'antony',
    ta: ['கோடி அற்புதர் புனித அந்தோணியாரின் வரம் தரும் செபம்', [
      'புதுமைகள் பலப்புரிய அருள்பெற்ற புனித அந்தோணியாரே, எங்கள் விண்ணப்பங்களை ஏற்று, எங்களுக்கு இறைவனின் அருளைப் பெற்றுத்தாரும். குழந்தை இயேசுவைக் கையில் ஏந்தும் பேறு பெற்ற புனித அந்தோணியாரே! துன்பப்படுவோருக்கு துணைபுரியும் வள்ளலே. ஏழைகளையும் ஆதரவற்றவர்களையும் அன்புடன் அரவணைக்கும் நேசத்தந்தையே, இதோ உமது மன்றாட்டின் பயனை உணர்ந்து, அசைக்க முடியாத முழுநம்பிக்கையுடன் உமது திருத்தலத்திற்கு வந்து கூடியுள்ளோம். நீர் ஏந்தியுள்ள குழந்தை இயேசுவிடம் எங்களுக்காக பரிந்து பேசி, எம் ஆன்மாவுக்கும், உடலுக்கும் வேண்டிய வரங்களைப் பெற்றுத்தாரும்.',
      'இறையருளை ஏராளமாய் பெற்ற புனித அந்தோணியாரே! நாங்கள் உம் வாழ்வை பின்பற்றி, எல்லாவற்றிற்கும் மேலாக இறைவனையே அன்பு செய்யவும், அவருக்காகவே வாழவும் எங்களுக்காக வேண்டிக்கொள்ளும். நாங்கள் அனைவரும் ஒருவரை ஒருவர் அன்பு செய்து, விண்ணுலகம் வந்து சேர எங்களுக்கு அருள் பெற்றுத் தந்தருளும்.',
      'எங்கள் பாதுகாவலரான புனித அந்தோணியாரே! மகிமையில் விளங்கிடும் புனித லீலியே, துன்பப்படுவோரின் துயர் துடைப்பவரே, அழுவோரின் ஆறுதலே! உம்மை நாடி நிற்கும் எங்களை உம் அன்பால் அரவணைத்து ஏற்றுக் கொள்ளும். துன்ப துயரங்களிலிருந்து எங்களைக் காப்பாற்றும். வறுமையில் வாடும் எங்கள் வாழ்வை வளமாக்கும். சோதனைகளை வெல்ல வலிமையைப் பெற்றுத் தாரும். அமைதியின்றி அலையும் எங்களுக்கு ஆறுதல் தாரும். வாழ்வதற்கு வழி அறியாது வருந்தும் எமக்கு வாழ வழிகாட்டும். எங்கள் குடும்பங்களையும், வேலைகளையும், நிலங்களையும் பாதுகாத்தருளும். நீங்காத வியாதிகளை உமது வல்லமையுள்ள மன்றாட்டால் எங்களிடமிருந்து நீக்கியருளும். ஆமென்.'
    ]],
    en: ['Prayer for Favours to St. Antony, Worker of Countless Miracles', [
      'St. Antony, graced to work many wonders, accept our petitions and obtain for us the grace of God. St. Antony, blessed to hold the Child Jesus in your arms! Generous helper of those who suffer. Loving father, who tenderly embraces the poor and the helpless: knowing the power of your prayer, we have gathered at your shrine with full and unshakeable faith. Plead for us with the Child Jesus whom you hold, and obtain for us the graces we need for soul and body.',
      'St. Antony, filled with the grace of God! Pray for us, that following your life we may love God above all things and live for him alone. Obtain for us the grace to love one another, so that we may all come to heaven.',
      'St. Antony, our protector! Holy lily shining in glory, you who wipe away the sorrow of those who suffer, comfort of those who weep! Embrace us with your love and accept us who come to you. Save us from sorrow and distress. Make our lives, worn down by poverty, prosperous. Obtain for us the strength to overcome trials. Give comfort to us who wander without peace. Show the way to us who grieve, not knowing how to live. Protect our families, our work and our lands. By your powerful prayer, take away from us the illnesses that will not leave us. Amen.'
    ]]
  },
  {
    id: 'antony-lost', group: 'antony',
    ta: ['காணாமல் போன பொருளைக் கண்டடைய செபம்', [
      'ஓ மகா மகத்துவம் பொருந்திய உன்னத புனித அந்தோணியாரே! சகல நன்மைகளும் நிறையப் பெற்ற திருத்தூதரே! நீர் காணாமல் போன பொருள்களை மீண்டும் கண்டடைந்து தரும் வரத்தை இறைவனிடம் இருந்து பெற்றுக் கொண்டீரே! நாங்கள் தொலைத்த (.......) பொருளைத் திரும்ப கண்டடையும்படி இதோ உமது பரிந்துரையை நாடி தேடி வந்திருக்கிற எங்களுக்கு இத்தருணத்தில் உதவி புரிந்தருளும்.',
      'விலை மதிப்பு உள்ளதாக இருந்தாலும், அதனுடைய பயன்பாடு மிகுதியாக இருந்தாலும் நாங்கள் இழந்த பொருளை கண்டடைவதில் மிகுந்த ஆவல் உள்ளவர்களாக இருக்கிறோம். எங்கள் உள்ளத்து ஆவலை நீர் அறிவீர். ஆகவே எங்களை அறியாமல் நாங்கள் தொலைத்த இந்த பொருளை அல்லது நபரை மீண்டும் கண்டடைந்து தருமாறு உமது அன்பு இயேசுவிடம் எங்களுக்காக பரிந்துரை செய்வீராக.',
      'ஆமென்.'
    ]],
    en: ['Prayer to Find What Is Lost', [
      'O great and most glorious St. Antony! Apostle filled with every good gift! You received from God the gift of finding lost things and giving them back! We have come seeking your help so that we may find again the thing we have lost (.......): help us now, at this moment.',
      'Whether it is of great value or of great use, we long to find what we have lost. You know the longing of our hearts. So plead for us with your beloved Jesus, that this thing, or this person, that we lost without knowing may be found again and given back to us.',
      'Amen.'
    ]]
  },
  {
    id: 'antony-sick', group: 'antony',
    ta: ['நோயாளிகளுக்காக செபம்', [
      'மரித்தோரை உயிர்த்தெழச் செய்யும் இறை ஆற்றல் பெற்றவரான புனித அந்தோணியாரே, அண்டி வருவோரின் அடைக்கலமும், ஆதரவுமானவரே. கொடிய நோய்களாலும், மன வருத்தத்தாலும் பேயின் அச்சுறுத்தலாலும் மிகுந்த அவதிக்குள்ளாகி இருக்கும் இறை மக்களை உம்பாதம் ஒப்படைக்கின்றோம்.',
      'வரங்களை வாரி வழங்குவதில் வள்ளல் தன்மை உடையவரான புனித அந்தோணியாரே, இறைவனுடைய கட்டளைகளுக்கு கீழ்ப்படியாமல் பாவத்தை அரங்கேற்றி வருவதால் கொள்ளை நோய், தொற்றுநோய், பல்வேறு வகையான காய்ச்சல், இதயநோய், புற்றுநோய், போன்ற கொடிய நோய்களால் அன்றாட வாழ்க்கைப் போராட்டம் நடத்திக் கொண்டிருக்கும் நோயாளிகளை உம் கரத்தில் தருகின்றோம். நோயின் வருத்தத்தால் துன்புறும் இவர்களின் வேதனைகளை நீர் நன்கரிவீர்.',
      'ஆகையால், ஆரோக்கியத்தை இழந்து நோயின் கொடிய தாக்குதல்களுக்கு உள்ளாகி உடலிலும், மனதிலும் துயரத்தை அனுபவிக்கும் மக்களுக்கு ஆறுதலும், தேற்றுதலும் அளித்தருளும்.',
      'நீர் இறைவனிடமிருந்து பெற்றுள்ள எண்ணற்ற அருள் வரங்களால் எங்களது பாவத்தை அகற்றி, நாங்கள் புண்ணிய வாழ்வில் நிலைத்திருந்து, எங்கள் பாவங்களுக்காக பரிகாரம் செய்து நோயிலிருந்தும், இந்த நோயினால் ஏற்படும் துன்பங்களிலிருந்தும் விடுதலை அடைய உம்முடைய பரிந்துரையை நாடும்போது நீர் எங்களுக்காக அருள்நாதர் இயேசு கிறிஸ்துவிடம் பரிந்து பேசி எங்களுக்கு உடல் நலனையும், மன நலனையும், ஆரோக்கியத்தையும் பெற்றுத் தருவீராக.',
      'ஆமென்.\nஒரு விண்....அருள்.... மூவொரு'
    ]],
    en: ['Prayer for the Sick', [
      'St. Antony, who received from God the power to raise the dead, refuge and support of all who come to you: we place at your feet the people of God who suffer greatly from grave illness, from sorrow of heart and from the fear of evil spirits.',
      'St. Antony, generous in pouring out favours: we place in your hands the sick who struggle every day with grave illnesses such as plague, infectious disease, fevers of many kinds, heart disease and cancer, which come because we disobey the commandments of God and live in sin. You know well the pain of those who suffer from sickness.',
      'Therefore, give comfort and consolation to those who have lost their health, who suffer the cruel attacks of illness, and who grieve in body and mind.',
      'Through the countless graces you have received from God, take away our sin. When we seek your help, that we may remain in a good life, make amends for our sins and be freed from sickness and from the suffering it brings, plead for us with Jesus Christ our Lord and obtain for us health of body, peace of mind and wellbeing.',
      'Amen.\nOur Father.... Hail St. Antony.... Glory Be'
    ]]
  },
  {
    id: 'antony-evil', group: 'antony',
    ta: ['அலகையின் தொல்லையிலிருந்து விடுபட செபம்', [
      'புனித அந்தோணியாரே! நீர் இவ்வுலகில் வாழ்ந்தபோது, உம்மைக் கண்டதும் பேய்கள் இடி வீழ்ந்த நாகம் போல அஞ்சி ஓடின. தூயவர் நீர் சிலுவை அடையாளத்தால் பேய்களை வெற்றி கொண்டீரே! உமக்குப் பேய்கள் பணிந்தனவென்றால், உமது இறைப்பக்தியும், தூய வாழ்வும், கடின தவ வாழ்வும், தேவ அன்னையின் மீதான பக்தியும், திருச்சிலுவை மீது நீர் கொண்டு இருந்த அளவற்ற பற்றுதலுமல்லோ காரணம். நாங்களும் தூய வாழ்வு வாழ்வதன் மூலம் அலகையை வெற்றி கொள்வோமாக.',
      'தூய அந்தோணி மாமுனியே! திருச்சிலுவை அடையாளத்தால் எம்மை தொல்லைப்படுத்தும் மாற்றானை ஓட்டிட தீவிரித்து வரவேண்டுமென்று, உம்மை தாழ்மையுடன் மன்றாடுகிறோம்.',
      'ஆமென்.'
    ]],
    en: ['Prayer for Freedom from the Evil One', [
      'St. Antony! When you lived in this world, devils fled in fear at the sight of you, like a snake struck by lightning. Holy one, you overcame the devils by the sign of the cross! If the devils obeyed you, was it not because of your devotion to God, your holy life, your life of hard penance, your devotion to the Mother of God and your boundless love for the Holy Cross? May we too overcome the evil one by living holy lives.',
      'Holy St. Antony, great saint! We humbly beg you to hasten to us and, by the sign of the Holy Cross, drive away the enemy who troubles us.',
      'Amen.'
    ]]
  },

  // ---- Songs: Tamil only, as printed in the booklet.
  {
    id: 'song-1', group: 'songs',
    ta: ['பாடல் - 1', [
`கர்த்தரை கரத்தில் ஏந்தி
அற்புதம் பல செய்திட
உற்பவித்த உத்தமரே அந்தோணியார்
மண்ணில் அற்பசுக பாவம் போக்கி
அர்த்தமற்ற வாழ்வை மாற்றும்
நற்றவரே நல்லவரே (அந்தோணியார்) - 3`,
`1. கோவேறு கழுதை கூட கூடி நின்ற
கூட்டம் காண குனிந்து வணங்கச்
செய்த அந்தோணியார்
சேட்டை செய்யும் சாத்தானுக்கும்
சாட்டை அடி தந்து அதன்
கோட்டைகளை தகர்த்திட (அந்தோணியார்) - 4`
    ]]
  },
  {
    id: 'song-2', group: 'songs',
    ta: ['பாடல் - 2', [
`வரம் தருவார் வாழ்வளிப்பார்
பதுவை பதியின் அந்தோணியார்
தரணியிலே தயை புரிவார்
வரம் அருள் புனித அந்தோணியார் - 2`,
`உறவுகள் பிரிந்திடும் நேரமெல்லாம்
உலகங்கள் வெறுத்திடும் வேளையிலே
நிலவாய் இதயத்தில் இருந்திடுவார்
நிழலாய் நம்மை தொடர்ந்திடுவார்
கண்ணின் மணியாய் காத்திடுவார்
கருணை மழை எனில் பொழிந்திடுவார் -(2)
நிதம் அவர் புகழினை பாடிடுவோம்
தினம் அவர் பாதம் பணிந்திடுவோம்.`,
`இடர்களில் எம் மனம் இருந்தாலும் -
உன் நினைவுகள் இதயத்தில் நீங்காதே
சொந்தமாய் என்னில் நீ வருவாய்
சோகங்கள் தீர்த்திடும் மருந்தாவாய்
நோய்கள் நீக்கி சுகம் தருவாய்
சுமைகள் நீக்கி சுபம் தருவாய் -(2)
நெஞ்சில் நீங்காத புனிதர் நீர்
தேசத்தை நெஞ்சில் வளர்த்தவர் நீர்.`
    ]]
  },
  {
    id: 'song-3', group: 'songs',
    ta: ['பாடல் - 3', [
`நம்புங்கள் ஜெபியுங்கள் நல்லது நடக்கும் -2`,
`1. துன்பங்களோ துயரங்களோ
சோதனையோ வேதனையோ -2
பதுவைப் புனிதர் பரிந்துரைப்பார்
எல்லாம் வல்லவர் நடத்தி வைப்பார் -2`,
`2. மனச்சுமையோ பாரங்களோ
உடற்பிணியோ ஊனங்களோ -2
பதுவைப் புனிதர் பரிந்துரைப்பார்
எல்லாம் வல்லவர் நலம் தருவார் -2`,
`3. வறியவரோ சிறியவரோ
முதியவரோ இளையோரோ -2
பதுவைப் புனிதர் பரிந்துரைப்பார்
எல்லாம் வல்லவர் அணைத்துக் கொள்வார் -2`
    ]]
  },
  {
    id: 'song-4', group: 'songs',
    ta: ['பாடல் - 4', [
`ஆயிரம் ஆயிரம் அதிசயங்கள்
அனுதினம் ஆற்றிடும் தூயவனே
ஆவலாய் உன் துணை நாடிவந்தோம்
அடியவர் எமைநிதம் ஆதரிப்பாய்`,
`1. பதுவையாம் நகரினில் வாழ்ந்தவனே
பரமனின் அன்பினில் உயர்ந்தவனே
புதுமைகள் புரியும் புண்ணியனே
போற்றினோம் எங்கள் காவலனே`,
`2. கேட்பதைக் கேட்க - யாம் மறந்தாலும்
கொடுப்பதைக் கொடுக்க நீர் மறப்பதில்லை
கேட்பதை மறப்பதும் இல்லையன்றோ நீர்
கேட்குமுன் வழங்கும் வள்ளலன்றோ`,
`புனித அந்தோணியாரே !
எங்களுக்காக வேண்டிக் கொள்ளும் !`
    ]]
  }
];

export const prayersIn = (group: PrayerGroup) => PRAYERS.filter((p) => p.group === group);
export const prayerById = (id: string) => PRAYERS.find((p) => p.id === id);
/** The text in the wanted language; songs (Tamil only) always give the Tamil. */
export const prayerText = (p: Prayer, lang: Lang): PrayerText => (lang === 'en' && p.en) || p.ta;
/** First line of the text, for the list (skips section headings). */
export const preview = (paras: string[]) => (paras.find((x) => !x.startsWith('# ')) || '').split('\n')[0];
