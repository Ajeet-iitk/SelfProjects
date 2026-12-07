/* ==========================================================================
   Language: Hindi and Hinglish (off by default)
   Pick the language in the Dive Console (Engine tab). The page text is
   translated in place from the table below, matching whole strings, and
   anything that appears later (cards, panels, dialogs) is translated as it is
   added. Switching back to English restores the original text exactly.
   Repository names and descriptions come from GitHub and stay as written.

   TO ADD OR FIX A TRANSLATION: add a row  [english, hindi, hinglish]  to ROWS.
   The English must match the on-screen text exactly (whitespace is ignored).
   ========================================================================== */

(() => {
  "use strict";

  const S = window.Settings;
  if (!S) return;

  // [English, Hindi (Devanagari), Hinglish (Roman Hindi)]
  const ROWS = [
    // ----- navigation and hero -------------------------------------------------
    ["Projects", "प्रोजेक्ट्स", "Projects"],
    ["Explore", "खोजें", "Explore karo"],
    ["Marine Watch", "समुद्र दर्शन", "Marine Watch"],
    ["GitHub profile", "GitHub प्रोफ़ाइल", "GitHub profile"],
    ["Browse the shelf", "शेल्फ़ देखें", "Shelf dekho"],
    ["Hobby arcade", "हॉबी आर्केड", "Hobby arcade"],
    ["Games, gizmos and", "गेम्स, गैजेट्स और", "Games, gizmos aur"],
    ["gloriously odd", "शानदार अजीब", "kamaal ke ajeeb"],
    ["side projects.", "साइड प्रोजेक्ट्स।", "side projects."],
    [
      "A living shelf of things I built for the fun of it — 3D racers, a mock Parliament, a slot-machine alarm clock. Every card links to the source, and most of them you can play in the browser.",
      "मज़े के लिए बनाई गई चीज़ों की एक जीती-जागती शेल्फ़ — 3D रेसर, एक नकली संसद, स्लॉट-मशीन वाली अलार्म घड़ी। हर कार्ड सोर्स से जुड़ा है, और ज़्यादातर को आप ब्राउज़र में ही खेल सकते हैं।",
      "Maze ke liye banayi gayi cheezon ki ek jeeti-jaagti shelf — 3D racers, ek mock Parliament, slot-machine wala alarm clock. Har card source se linked hai, aur zyaadatar ko aap browser mein hi khel sakte ho.",
    ],
    ["Builds", "बिल्ड्स", "Builds"],
    ["Playable now", "अभी खेलने लायक", "Abhi khelne layak"],
    ["Since", "तब से", "Since"],
    ["Visitors", "विज़िटर", "Visitors"],

    // ----- the shelf ------------------------------------------------------------
    ["The shelf", "शेल्फ़", "The shelf"],
    ["Descriptions, stars and live URLs are pulled from GitHub when the page loads.", "विवरण, स्टार और लाइव लिंक पेज खुलते ही GitHub से लाए जाते हैं।", "Descriptions, stars aur live links page khulte hi GitHub se aate hain."],
    ["Search projects, tech, tags…", "प्रोजेक्ट, तकनीक, टैग खोजें…", "Projects, tech, tags search karo…"],
    ["Sort", "क्रम", "Sort"],
    ["Recently updated", "हाल में अपडेट", "Haal mein update"],
    ["Featured", "चुनिंदा", "Featured"],
    ["Random", "रैंडम", "Random"],
    ["Nothing matches that.", "कुछ नहीं मिला।", "Kuch match nahi hua."],
    ["Try a different word, or clear the filters.", "कोई और शब्द आज़माएँ, या फ़िल्टर हटाएँ।", "Koi aur word try karo, ya filters hata do."],
    ["Clear filters", "फ़िल्टर हटाएँ", "Filters hatao"],
    ["All", "सभी", "Sab"],
    ["Games", "गेम्स", "Games"],
    ["Web", "वेब", "Web"],
    ["Apps", "ऐप्स", "Apps"],
    ["Experiments", "प्रयोग", "Experiments"],
    ["Live", "लाइव", "Live"],
    ["Game", "गेम", "Game"],
    ["App", "ऐप", "App"],
    ["Experiment", "प्रयोग", "Experiment"],
    ["Project", "प्रोजेक्ट", "Project"],
    ["Play", "खेलें", "Khelo"],
    ["Code", "कोड", "Code"],
    ["Private", "निजी", "Private"],
    ["Show fewer", "कम दिखाएँ", "Kam dikhao"],

    // ----- Things to explore ------------------------------------------------------
    ["Things to explore", "खोजने लायक चीज़ें", "Explore karne layak cheezein"],
    ["Tap a bubble. The deeper the zone, the stranger the trick.", "किसी बुलबुले को छुएँ। ज़ोन जितना गहरा, करामात उतनी अनोखी।", "Kisi bubble ko tap karo. Zone jitna gehra, trick utni ajeeb."],
    ["Sunlight zone", "धूप वाला ज़ोन", "Sunlight zone"],
    ["Reef", "चट्टान", "Reef"],
    ["Midnight zone", "आधी रात का ज़ोन", "Midnight zone"],
    ["Abyss", "महागर्त", "Abyss"],
    ["Try it", "आज़माएँ", "Try karo"],
    ["Open player", "प्लेयर खोलें", "Player kholo"],
    ["Enter Marine Watch", "समुद्र दर्शन शुरू करें", "Marine Watch shuru karo"],
    ["Dive in the sub", "पनडुब्बी में गोता", "Sub mein dive karo"],
    ["Go to the shelf", "शेल्फ़ पर जाएँ", "Shelf par jao"],
    ["Dive to the bottom", "तल तक गोता लगाएँ", "Bottom tak dive karo"],
    ["Try the sonar", "सोनार आज़माएँ", "Sonar try karo"],
    ["Back to the top", "ऊपर लौटें", "Upar wapas jao"],
    ["Open the console", "कंसोल खोलें", "Console kholo"],
    // item titles
    ["Day & night", "दिन और रात", "Din aur raat"],
    ["Drifting UI", "बहता इंटरफ़ेस", "Behta interface"],
    ["Depth meter", "गहराई मापक", "Depth meter"],
    ["Sonar search", "सोनार खोज", "Sonar search"],
    ["Screenshots", "स्क्रीनशॉट", "Screenshots"],
    ["Grid or list", "ग्रिड या सूची", "Grid ya list"],
    ["Christmas theme", "क्रिसमस थीम", "Christmas theme"],
    ["Shuffle", "फेंटें", "Shuffle"],
    ["Visitor count", "विज़िटर गिनती", "Visitor count"],
    ["Show more", "और दिखाएँ", "Aur dikhao"],
    ["Feed the fish", "मछलियों को खिलाएँ", "Machhliyon ko khilao"],
    ["Dolphin calls", "डॉल्फ़िन की पुकार", "Dolphin ki pukaar"],
    ["Spooked fish", "डरी मछलियाँ", "Dari machhliyan"],
    ["Scuba crew", "स्कूबा दल", "Scuba crew"],
    ["Growing reef", "बढ़ती चट्टान", "Badhti reef"],
    ["Water drips", "पानी की बूँदें", "Paani ki boondein"],
    ["Music", "संगीत", "Music"],
    ["Dive Console", "डाइव कंसोल", "Dive Console"],
    ["Camera frame", "कैमरा फ़्रेम", "Camera frame"],
    ["Go fishing", "मछली पकड़ें", "Machhli pakdo"],
    ["Submarine", "पनडुब्बी", "Submarine"],
    ["Night dive", "रात का गोता", "Raat ka dive"],
    ["Meet the deep", "गहराई से मिलें", "Gehrai se milo"],
    ["Feed the deep", "गहराई को खिलाएँ", "Gehrai ko khilao"],
    ["Whale songs", "व्हेल के गीत", "Whale ke gaane"],
    ["Giant squid", "विशाल स्क्विड", "Giant squid"],
    ["Bubble storm", "बुलबुलों का तूफ़ान", "Bubble storm"],
    ["Hindi and Hinglish", "हिन्दी और हिंग्लिश", "Hindi aur Hinglish"],
    ["The whole page can switch to Hindi or Hinglish. It is off until you pick it in the console.", "पूरा पेज हिन्दी या हिंग्लिश में बदल सकता है। यह तब तक बंद रहता है जब तक आप कंसोल में इसे न चुनें।", "Poora page Hindi ya Hinglish mein badal sakta hai. Ye tab tak off rehta hai jab tak aap console mein ise na chuno."],
    ["Console", "कंसोल", "Console"],
    ["Message bottles", "संदेश वाली बोतलें", "Message bottles"],
    ["A bottle drifts by with a note inside", "एक बोतल अंदर चिट्ठी लिए बहती आती है", "Ek bottle andar note liye behti aati hai"],
    ["Message in a bottle", "बोतल में संदेश", "Bottle mein message"],
    ["A bottle drifts across the water now and then. Click it to read a project spotlight or a tip.", "कभी-कभी एक बोतल पानी पर बहती आती है। उस पर क्लिक करके किसी प्रोजेक्ट की झलक या कोई सुझाव पढ़ें।", "Kabhi-kabhi ek bottle paani par behti aati hai. Us par click karke kisi project ki jhalak ya koi tip padho."],
    // item keys
    ["Toggle", "बदलें", "Toggle"],
    ["Hover", "ऊपर रखें", "Hover"],
    ["Scroll", "स्क्रॉल", "Scroll"],
    ["Click", "क्लिक", "Click"],
    ["Filter", "फ़िल्टर", "Filter"],
    ["Listen", "सुनें", "Suno"],
    ["Watch", "देखें", "Dekho"],
    ["Wait", "रुकें", "Ruko"],
    ["Player", "प्लेयर", "Player"],
    ["Feed", "खिलाएँ", "Khilao"],
    ["Shake", "हिलाएँ", "Hilao"],
    ["Wheel", "पहिया", "Wheel"],
    ["Hero", "शुरुआत", "Hero"],
    ["Dec 1-Jan 7", "1 दिस.–7 जन.", "1 Dec–7 Jan"],
    // item texts
    ["Flip the sun/moon switch. The new light ripples out from it.", "सूरज/चाँद का स्विच पलटें। नई रोशनी वहीं से लहर की तरह फैलती है।", "Sun/moon wala switch palto. Nayi roshni wahin se lehar ki tarah phailti hai."],
    ["The navbar, text and cards bob on the current and lean away from your cursor.", "नेवबार, टेक्स्ट और कार्ड धारा में हिलते हैं और आपके कर्सर से दूर झुक जाते हैं।", "Navbar, text aur cards current mein hilte hain aur aapke cursor se door jhuk jaate hain."],
    ["The gauge on the right counts your dive down to the Mariana Trench.", "दाएँ किनारे का गेज मारियाना ट्रेंच तक आपका गोता गिनता है।", "Right side ka gauge Mariana Trench tak aapka dive count karta hai."],
    ["Start typing. Only the matching projects stay, and a sonar ping makes them glow.", "टाइप करना शुरू करें। सिर्फ़ मेल खाते प्रोजेक्ट बचते हैं, और सोनार पिंग उन्हें चमका देता है।", "Typing shuru karo. Sirf matching projects bachte hain, aur sonar ping unhe glow karwa deta hai."],
    ["Open any card's picture large, then flip through with the arrow keys.", "किसी भी कार्ड की तस्वीर बड़ी खोलें, फिर तीर वाली कुंजियों से पलटते जाएँ।", "Kisi bhi card ki picture badi kholo, phir arrow keys se palatte jao."],
    ["Switch the layout, sort the shelf, or filter by tag.", "लेआउट बदलें, शेल्फ़ को क्रम में लगाएँ, या टैग से छाँटें।", "Layout badlo, shelf sort karo, ya tag se filter karo."],
    ["In the festive season the sea gets lights, snow, a sunken tree, and Santa hats on divers, dolphins and fish. Tweak it in the console.", "त्योहारों में समुद्र में लाइटें, बर्फ़, डूबा हुआ पेड़, और गोताखोरों, डॉल्फ़िन व मछलियों पर सांता टोपी आ जाती है। कंसोल में बदलाव करें।", "Festive season mein sea mein lights, snow, ek doobha hua tree, aur divers, dolphins aur fish par Santa hats aa jaati hain. Console mein tweak karo."],
    ["Sorted by newest by default. Roll the dice to mix every repo into a random order.", "डिफ़ॉल्ट रूप से सबसे नया पहले। पासा फेंककर हर रिपॉज़िटरी को रैंडम क्रम में मिलाएँ।", "Default mein sabse naya pehle. Dice roll karke har repo ko random order mein mix karo."],
    ["The Visitors tile counts each browser once, then counts up.", "विज़िटर टाइल हर ब्राउज़र को एक बार गिनती है, फिर गिनती बढ़ती है।", "Visitors tile har browser ko ek baar count karti hai, phir count badhta hai."],
    ["Float the rest of the shelf into view, or tuck it back away.", "बाक़ी शेल्फ़ को तैराकर सामने लाएँ, या वापस समेट दें।", "Baaki shelf ko float karke saamne laao, ya wapas sameit do."],
    ["Click empty water. Food sinks and nearby fish swim over to eat it.", "खाली पानी पर क्लिक करें। दाना डूबता है और पास की मछलियाँ खाने आ जाती हैं।", "Khaali paani par click karo. Daana doobta hai aur paas ki machhliyan khaane aa jaati hain."],
    ["Near the surface, a dolphin chirps as it swims into view. Switch it off in the console.", "सतह के पास डॉल्फ़िन नज़र आते ही चहकती है। कंसोल में इसे बंद कर सकते हैं।", "Surface ke paas dolphin nazar aate hi chahakti hai. Console mein ise off kar sakte ho."],
    ["Sweep your cursor through the water and the school scatters.", "पानी में कर्सर घुमाएँ और मछलियों का झुंड बिखर जाता है।", "Paani mein cursor ghumao aur machhliyon ka jhund bikhar jaata hai."],
    ["Divers patch cards and scrape reef growth off the page.", "गोताखोर कार्ड ठीक करते हैं और पेज से चट्टान की काई खुरचते हैं।", "Divers cards patch karte hain aur page se reef growth khurachte hain."],
    ["Lichen, barnacles and seagrass slowly creep over the page until the cleaners scrape them off.", "काई, बार्नेकल और समुद्री घास धीरे-धीरे पेज पर फैलते हैं, जब तक सफ़ाईवाले उन्हें खुरच न दें।", "Lichen, barnacles aur seagrass dheere-dheere page par failte hain, jab tak cleaners unhe khurach na dein."],
    ["Every click or tap plays a drip. Switch it off in the music panel.", "हर क्लिक या टैप पर पानी की एक बूँद बजती है। म्यूज़िक पैनल में बंद कर सकते हैं।", "Har click ya tap par paani ki ek boond bajti hai. Music panel mein off kar sakte ho."],
    ["Seek, mute, and set separate volumes for music, whales and drips.", "आगे-पीछे करें, म्यूट करें, और संगीत, व्हेल और बूँदों की अलग-अलग आवाज़ रखें।", "Seek karo, mute karo, aur music, whales aur drips ki alag-alag volume set karo."],
    ["Tap the ship's wheel. Pick Full ocean, Calm cove or Still water, or tune every effect and sound.", "जहाज़ के पहिए को छुएँ। पूरा समुद्र, शांत खाड़ी या ठहरा पानी चुनें, या हर असर और आवाज़ ख़ुद ट्यून करें।", "Ship ke wheel ko tap karo. Full ocean, Calm cove ya Still water chuno, ya har effect aur sound khud tune karo."],
    ["The page fades away. Just the ocean and a swaying seabed, with the music still playing.", "पेज ओझल हो जाता है। बस समुद्र और झूमता तल, संगीत चलता रहता है।", "Page fade ho jaata hai. Bas ocean aur jhoomta seabed, music chalta rehta hai."],
    ["A cinema frame: a diver drops food for the school as you descend.", "सिनेमा जैसा फ़्रेम: आप नीचे उतरते हैं तो एक गोताखोर मछलियों के लिए दाना डालता है।", "Cinema jaisa frame: aap neeche utarte ho to ek diver machhliyon ke liye daana daalta hai."],
    ["In Marine Watch, cast a line and reel in whatever bites.", "समुद्र दर्शन में काँटा डालें और जो भी फँसे उसे खींच लें।", "Marine Watch mein line daalo aur jo bhi phanse use kheench lo."],
    ["Lights out. A little sub lights the way with its flashlight.", "बत्ती गुल। एक छोटी पनडुब्बी अपनी टॉर्च से रास्ता दिखाती है।", "Lights out. Ek chhoti sub apni torch se raasta dikhati hai."],
    ["In Marine Watch, the deeper you scroll the darker the water gets.", "समुद्र दर्शन में जितना नीचे स्क्रॉल करेंगे, पानी उतना गहरा काला होता जाता है।", "Marine Watch mein jitna neeche scroll karoge, paani utna gehra kaala hota jaata hai."],
    ["Dolphins, seahorses, turtles, sharks, a whale, lanternfish and an anglerfish join as you scroll.", "स्क्रॉल करते ही डॉल्फ़िन, समुद्री घोड़े, कछुए, शार्क, एक व्हेल, लैंटर्नफ़िश और एंगलरफ़िश आ जुड़ते हैं।", "Scroll karte hi dolphins, seahorses, turtles, sharks, ek whale, lanternfish aur anglerfish aa jaate hain."],
    ["Catch a fish, drop it deep, and the giants swim over to eat it.", "एक मछली पकड़ें, उसे गहराई में छोड़ें, और दानव तैरकर उसे खाने आ जाते हैं।", "Ek machhli pakdo, use gehrai mein chhodo, aur giants tairkar use khaane aa jaate hain."],
    ["Whale calls drift over the music, more often the deeper you go.", "व्हेल की पुकार संगीत के ऊपर तैरती है, जितना गहरे जाएँ उतनी बार।", "Whale ki pukaar music ke upar tairti hai, jitna gehre jaao utni baar."],
    ["Now and then a tentacle swipes a bubble away. Click its glowing eye if you dare.", "कभी-कभी एक स्पर्शक किसी बुलबुले को झपट ले जाता है। हिम्मत हो तो उसकी चमकती आँख पर क्लिक करें।", "Kabhi-kabhi ek tentacle kisi bubble ko jhapat le jaata hai. Himmat ho to uski chamakti aankh par click karo."],
    ["Shake your phone and the whole screen fills with rising bubbles.", "फ़ोन हिलाएँ और पूरी स्क्रीन ऊपर उठते बुलबुलों से भर जाती है।", "Phone hilao aur poori screen upar uthte bubbles se bhar jaati hai."],

    // ----- bottom sections and footer ----------------------------------------------
    ["That's the shelf.", "बस, यही है शेल्फ़।", "Bas, yahi hai shelf."],
    ["New builds land here whenever they're worth showing. Bugs and ideas welcome.", "नए बिल्ड तभी आते हैं जब दिखाने लायक हों। बग और आइडिया का स्वागत है।", "Naye builds tabhi aate hain jab dikhane layak hon. Bugs aur ideas ka swagat hai."],
    ["Find me on GitHub", "GitHub पर मिलें", "GitHub pe milo"],
    ["Make it your own.", "इसे अपना बनाइए।", "Isse apna banao."],
    ["Copy this shelf and list your own repos on a site of your own. Free to host, nothing to install, and it keeps itself up to date.", "इस शेल्फ़ की कॉपी बनाइए और अपने रिपॉज़िटरी अपनी ही साइट पर दिखाइए। होस्टिंग मुफ़्त, कुछ इंस्टॉल नहीं करना, और यह ख़ुद अपडेट रहती है।", "Is shelf ki copy banao aur apne repos apni hi site par dikhao. Hosting free, kuch install nahi karna, aur ye khud update rehti hai."],
    ["sites already made from this", "साइटें इससे बन चुकी हैं", "sites isse ban chuki hain"],
    ["Build yours", "अपनी बनाएँ", "Apni banao"],
    ["Sites made with this", "इससे बनी साइटें", "Isse bani sites"],
    ["Ajeet · built with plain HTML, CSS & JS", "अजीत · सादे HTML, CSS और JS से बना", "Ajeet · plain HTML, CSS & JS se bana"],
    ["Project metadata via the GitHub API", "प्रोजेक्ट डेटा GitHub API से", "Project metadata GitHub API se"],

    // ----- music player and Marine Watch ----------------------------------------------
    ["Now playing", "अभी बज रहा है", "Abhi baj raha hai"],
    ["Fishing rod", "मछली पकड़ने की छड़ी", "Fishing rod"],
    ["Fish food", "मछली का दाना", "Fish food"],
    ["Feed catch", "पकड़ी खिलाएँ", "Feed catch"],
    ["Rod", "छड़ी", "Rod"],
    ["Food", "दाना", "Food"],
    ["Exit Marine Watch", "समुद्र दर्शन से बाहर", "Marine Watch se bahar"],
    ["Click the water to cast your line.", "काँटा डालने के लिए पानी पर क्लिक करें।", "Line daalne ke liye paani par click karo."],
    ["Click empty water. Food sinks and nearby fish swim over to eat it.", "खाली पानी पर क्लिक करें। दाना डूबता है और पास की मछलियाँ खाने आ जाती हैं।", "Khaali paani par click karo. Daana doobta hai aur paas ki machhliyan khaane aa jaati hain."],

    // ----- private project gate ------------------------------------------------------------
    ["Private reef", "निजी चट्टान", "Private reef"],
    ["This project is private. Enter the password to open it.", "यह प्रोजेक्ट निजी है। खोलने के लिए पासवर्ड डालें।", "Ye project private hai. Kholne ke liye password daalo."],
    ["Password", "पासवर्ड", "Password"],
    ["That is not the password.", "यह पासवर्ड नहीं है।", "Ye password nahi hai."],
    ["Cancel", "रद्द करें", "Cancel"],
    ["Unlock", "खोलें", "Unlock karo"],

    // ----- Dive Console -----------------------------------------------------------------------
    ["Tune your ocean", "अपना समुद्र सजाएँ", "Apna ocean tune karo"],
    ["Full ocean", "पूरा समुद्र", "Full ocean"],
    ["Everything on", "सब चालू", "Sab on"],
    ["Calm cove", "शांत खाड़ी", "Calm cove"],
    ["Gentle and quiet", "हल्का और शांत", "Halka aur shaant"],
    ["Still water", "ठहरा पानी", "Still water"],
    ["Light on battery", "बैटरी की बचत", "Battery ki bachat"],
    ["Look", "रूप", "Look"],
    ["Life", "जीवन", "Life"],
    ["Sound", "आवाज़", "Sound"],
    ["Festive", "त्योहार", "Festive"],
    ["Engine", "इंजन", "Engine"],
    ["Night water", "रात का पानी", "Raat ka paani"],
    ["Deep-sea night or sunlit shallows", "गहरे समुद्र की रात या धूप वाला उथला पानी", "Deep-sea ki raat ya dhoop wala uthla paani"],
    ["Light rays", "रोशनी की किरणें", "Light rays"],
    ["Sunbeams from the surface", "सतह से आती धूप", "Surface se aati dhoop"],
    ["Water shimmer", "पानी की झिलमिल", "Water shimmer"],
    ["Dancing light near the top", "ऊपर नाचती रोशनी", "Upar naachti roshni"],
    ["Film grain", "फ़िल्म ग्रेन", "Film grain"],
    ["A fine texture over the water", "पानी पर बारीक बनावट", "Paani par baarik texture"],
    ["The gauge on the right edge", "दाएँ किनारे का गेज", "Right edge ka gauge"],
    ["Floating interface", "तैरता इंटरफ़ेस", "Tairta interface"],
    ["Text and cards bob in the current", "टेक्स्ट और कार्ड धारा में हिलते हैं", "Text aur cards current mein hilte hain"],
    ["Reef growth", "चट्टान की वृद्धि", "Reef growth"],
    ["Lichen and seagrass on the page", "पेज पर काई और समुद्री घास", "Page par lichen aur seagrass"],
    ["Cursor ripples", "कर्सर की लहरें", "Cursor ripples"],
    ["Rings where you move or click", "जहाँ चलें या क्लिक करें वहाँ छल्ले", "Jahan move ya click karo wahan rings"],
    ["Fish", "मछलियाँ", "Fish"],
    ["Schools drifting through", "झुंड तैरते हुए", "Jhund tairte hue"],
    ["Jellyfish and manta", "जेलीफ़िश और मांटा", "Jellyfish aur manta"],
    ["Slow, glowing drifters", "धीमे, चमकते बहाव", "Slow, glowing drifters"],
    ["Deep giants", "गहरे दानव", "Deep giants"],
    ["Turtles, sharks, a whale, an angler", "कछुए, शार्क, एक व्हेल, एक एंगलर", "Turtles, sharks, ek whale, ek angler"],
    ["Divers working near the top", "ऊपर काम करते गोताखोर", "Upar kaam karte divers"],
    ["Torch light", "टॉर्च की रोशनी", "Torch light"],
    ["The colour of the divers' beams (night water)", "गोताखोरों की टॉर्च का रंग (रात के पानी में)", "Divers ki torch ka colour (night water mein)"],
    ["Bubbles and plankton", "बुलबुले और प्लैंकटन", "Bubbles aur plankton"],
    ["Specks of life in the water", "पानी में जीवन के कण", "Paani mein life ke kan"],
    ["Seaweed", "समुद्री घास", "Seaweed"],
    ["Kelp swaying on the seabed", "तल पर झूमती केल्प", "Seabed par jhoomti kelp"],
    ["React to cursor", "कर्सर पर प्रतिक्रिया", "Cursor par reaction"],
    ["Creatures notice the pointer", "जीव कर्सर को देखते हैं", "Creatures pointer ko notice karte hain"],
    ["Click to feed", "क्लिक करके खिलाएँ", "Click karke khilao"],
    ["Click empty water to drop food", "खाली पानी पर क्लिक कर दाना डालें", "Khaali paani par click karke daana daalo"],
    ["Giant squid raids", "विशाल स्क्विड के हमले", "Giant squid ke hamle"],
    ["In Things to explore", "\"खोजने लायक चीज़ें\" में", "\"Explore karne layak cheezein\" mein"],
    ["Music playing", "संगीत चालू", "Music chal raha hai"],
    ["The background soundtrack", "पृष्ठभूमि का संगीत", "Background soundtrack"],
    ["Music volume", "संगीत की आवाज़", "Music volume"],
    ["Calls from the deep", "गहराई से पुकार", "Gehrai se pukaar"],
    ["Whale volume", "व्हेल की आवाज़", "Whale volume"],
    ["Click sound", "क्लिक की ध्वनि", "Click sound"],
    ["A water drip on each click", "हर क्लिक पर पानी की बूँद", "Har click par paani ki boond"],
    ["Click volume", "क्लिक की आवाज़", "Click volume"],
    ["A chirp when a dolphin swims by", "डॉल्फ़िन के पास से गुज़रने पर चहक", "Dolphin ke paas se guzarne par chahak"],
    ["Shake your phone for bubbles", "बुलबुलों के लिए फ़ोन हिलाएँ", "Bubbles ke liye phone hilao"],
    ["Quality", "गुणवत्ता", "Quality"],
    ["Auto adapts to your device", "ऑटो आपके डिवाइस के हिसाब से ढलता है", "Auto aapke device ke hisaab se adapt karta hai"],
    ["Auto", "ऑटो", "Auto"],
    ["High", "ऊँची", "High"],
    ["Low", "कम", "Low"],
    ["Animate the scene", "दृश्य को चलाएँ", "Scene ko animate karo"],
    ["Off freezes the water", "बंद करने पर पानी थम जाता है", "Off karne par paani thham jaata hai"],
    ["Keyboard shortcuts", "कीबोर्ड शॉर्टकट", "Keyboard shortcuts"],
    ["W watch, S submarine", "W दर्शन, S पनडुब्बी", "W watch, S submarine"],
    ["Sonar ping", "सोनार पिंग", "Sonar ping"],
    ["A ring when you search", "खोजते समय एक छल्ला", "Search karte waqt ek ring"],
    ["Language", "भाषा", "Language"],
    ["Hindi or Hinglish for the page text (off by default)", "पेज के टेक्स्ट के लिए हिन्दी या हिंग्लिश (शुरू में बंद)", "Page text ke liye Hindi ya Hinglish (default mein off)"],
    ["Christmas theme", "क्रिसमस थीम", "Christmas theme"],
    ["Auto shows it from Dec 1 to Jan 7", "ऑटो इसे 1 दिसंबर से 7 जनवरी तक दिखाता है", "Auto ise 1 Dec se 7 Jan tak dikhata hai"],
    ["On", "चालू", "On"],
    ["Off", "बंद", "Off"],
    ["Santa hats", "सांता टोपी", "Santa hats"],
    ["Divers, dolphins and fish wear them", "गोताखोर, डॉल्फ़िन और मछलियाँ पहनती हैं", "Divers, dolphins aur fish pehente hain"],
    ["Who wears one", "कौन पहने", "Kaun pehne"],
    ["Snowfall", "बर्फ़बारी", "Snowfall"],
    ["Flakes drifting down through the water", "पानी में गिरते बर्फ़ के फाहे", "Paani mein girte snowflakes"],
    ["Twinkle lights", "टिमटिमाती लाइटें", "Twinkle lights"],
    ["A string of lights across the top", "ऊपर लाइटों की लड़ी", "Upar lights ki ladi"],
    ["Sunken tree and gifts", "डूबा पेड़ और तोहफ़े", "Doobha tree aur gifts"],
    ["On the seabed", "समुद्र तल पर", "Seabed par"],
    ["Festive colours", "त्योहारी रंग", "Festive colours"],
    ["Red and gold accents and a greeting", "लाल-सुनहरे रंग और शुभकामना", "Red-gold colours aur ek greeting"],
    ["Reset to defaults", "डिफ़ॉल्ट पर लौटें", "Defaults par wapas"],
    ["Saved on this device", "इस डिवाइस पर सेव", "Is device par saved"],
    ["Merry Christmas", "मेरी क्रिसमस", "Merry Christmas"],
  ];

  // Strings with numbers in them. Each rule: regex plus the Hindi and Hinglish output.
  const RULES = [
    [/^(\d+) builds?$/, (m) => `${m[1]} बिल्ड्स`, (m) => `${m[1]} builds`],
    [/^(\d+) projects?$/, (m) => `${m[1]} प्रोजेक्ट`, (m) => `${m[1]} projects`],
    [/^(\d+) of (\d+) projects$/, (m) => `${m[2]} में से ${m[1]} प्रोजेक्ट`, (m) => `${m[2]} mein se ${m[1]} projects`],
    [/^Show (\d+) more$/, (m) => `${m[1]} और दिखाएँ`, (m) => `${m[1]} aur dikhao`],
    [/^Showing (\d+) of (\d+)$/, (m) => `${m[2]} में से ${m[1]} दिख रहे`, (m) => `${m[2]} mein se ${m[1]} dikh rahe`],
    [/^Showing all (\d+)$/, (m) => `सभी ${m[1]} दिख रहे`, (m) => `Sabhi ${m[1]} dikh rahe`],
    [/^Saved (\d+) · Swiped (\d+)$/, (m) => `बचाए ${m[1]} · झपटे ${m[2]}`, (m) => `Bachaye ${m[1]} · Jhapte ${m[2]}`],
  ];

  /* ----- engine --------------------------------------------------------------------- */
  const norm = (s) => String(s).replace(/\s+/g, " ").trim();
  const DICT = new Map();
  for (const [en, hi, hl] of ROWS) if (!DICT.has(norm(en))) DICT.set(norm(en), [hi, hl || en]);

  const idx = () => (S.get("lang") === "hi" ? 0 : 1);
  const active = () => S.get("lang") === "hi" || S.get("lang") === "hinglish";

  function lookup(text) {
    const n = norm(text);
    if (!n) return null;
    const hit = DICT.get(n);
    if (hit) return hit[idx()];
    for (const [re, hi, hl] of RULES) {
      const m = n.match(re);
      if (m) return (idx() === 0 ? hi : hl)(m);
    }
    return null;
  }

  const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "CODE", "TEXTAREA", "KBD"]);
  const origText = new WeakMap(); // text node -> English as the page wrote it
  const ours = new WeakMap(); // text node -> the translation we wrote
  const origAttr = new WeakMap(); // element -> { attr: [english, ours] }
  const ATTRS = ["placeholder", "aria-label", "title"];

  function textNode(node) {
    const cur = node.nodeValue;
    if (ours.get(node) === cur) return; // already ours
    origText.set(node, cur);
    ours.delete(node);
    if (!active()) return;
    const out = lookup(cur);
    if (out === null) return;
    const lead = cur.match(/^\s*/)[0];
    const trail = cur.match(/\s*$/)[0];
    const written = lead + out + trail;
    ours.set(node, written);
    node.nodeValue = written;
  }

  function attrs(el) {
    let rec = origAttr.get(el);
    for (const a of ATTRS) {
      if (!el.hasAttribute || !el.hasAttribute(a)) continue;
      const cur = el.getAttribute(a);
      if (rec && rec[a] && rec[a][1] === cur) continue;
      if (!rec) {
        rec = {};
        origAttr.set(el, rec);
      }
      rec[a] = [cur, null];
      if (!active()) continue;
      const out = lookup(cur);
      if (out !== null) {
        rec[a][1] = out;
        el.setAttribute(a, out);
      }
    }
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) {
      if (!SKIP.has(root.parentNode && root.parentNode.nodeName)) textNode(root);
      return;
    }
    if (root.nodeType !== 1 || SKIP.has(root.nodeName)) return;
    attrs(root);
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.nodeType === 1 && SKIP.has(n.nodeName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    let n = tw.nextNode();
    while (n) {
      if (n.nodeType === 3) {
        if (n.nodeValue.trim()) textNode(n);
      } else attrs(n);
      n = tw.nextNode();
    }
  }

  /** Put the page's own English text back everywhere we replaced it. */
  function restore(root) {
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    let n = tw.nextNode();
    while (n) {
      if (n.nodeType === 3) {
        if (ours.has(n) && n.nodeValue === ours.get(n)) n.nodeValue = origText.get(n);
        ours.delete(n);
      } else {
        const rec = origAttr.get(n);
        if (rec) {
          for (const a of Object.keys(rec)) if (rec[a][1] !== null && n.getAttribute(a) === rec[a][1]) n.setAttribute(a, rec[a][0]);
          origAttr.delete(n);
        }
      }
      n = tw.nextNode();
    }
  }

  /* ----- keep up with content added later ------------------------------------------------- */
  let pending = new Set();
  let queued = false;
  const flush = () => {
    queued = false;
    const batch = pending;
    pending = new Set();
    for (const n of batch) if (n.isConnected) walk(n);
  };
  const observer = new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === "childList") m.addedNodes.forEach((n) => pending.add(n));
      else if (m.type === "characterData") pending.add(m.target);
      else if (m.type === "attributes") pending.add(m.target);
    }
    if (!queued) {
      queued = true;
      requestAnimationFrame(flush);
    }
  });

  function ensureFont() {
    if (S.get("lang") !== "hi" || document.getElementById("i18n-font")) return;
    const l = document.createElement("link");
    l.id = "i18n-font";
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap";
    document.head.appendChild(l);
  }

  function apply() {
    const lang = S.get("lang");
    document.documentElement.setAttribute("lang", lang === "hi" ? "hi" : lang === "hinglish" ? "hi-Latn" : "en");
    document.documentElement.setAttribute("data-lang", lang);
    observer.disconnect();
    restore(document.body);
    if (active()) {
      ensureFont();
      walk(document.body);
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ATTRS,
      });
    }
    document.dispatchEvent(new CustomEvent("languagechange", { detail: lang }));
  }

  window.I18N = { active, lang: () => S.get("lang"), index: idx, lookup };
  S.on("lang", apply);
  if (active()) apply();
})();
