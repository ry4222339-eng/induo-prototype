import { useState, useEffect } from "react";

/* ═══════════════════════════════════════════════════
   INDUO — Group Buying for Bharat
   Bilingual: Hindi + English
   YC Demo Prototype
═══════════════════════════════════════════════════ */

const C = {
  saffron:"#FF6B00", saffronD:"#C85200",
  green:"#1B8A4C", greenBg:"#E8F5EE",
  gold:"#F5A623", goldL:"#FFF3DC", goldD:"#C4831A",
  wheat:"#C9960A", wheatBg:"#FDF6E3",
  purple:"#6C3CE1", purpleBg:"#F0EBFF",
  red:"#E53935",
  bg:"#FDFAF6", card:"#FFFFFF",
  text:"#1C1C1E", mid:"#6B6B6B", light:"#ADADAD",
  border:"#EDE8E2",
};
const FF = "'Noto Sans Devanagari','Poppins','Segoe UI',sans-serif";

// ── STRINGS ──────────────────────────────────────────────────────
const S = {
  hi: {
    tagline:"मिलकर खरीदो, सस्ता पाओ", taglineSub:"भारत का अपना ग्रुप बाज़ार 🇮🇳",
    o1t:"मिलकर खरीदो", o1s:"जितने लोग, उतना सस्ता मिलता है",
    o2t:"अनाज से भी पेमेंट", o2s:"गेहूं, चावल से खरीदारी करो — एजेंट घर से लेगा",
    o3t:"गाँव का एजेंट", o3s:"डिलीवरी, उधार, और मदद — सब एक साथ",
    skip:"छोड़ो →", next:"आगे →", letsGo:"शुरू करते हैं 🎉",
    nameLabel:"आपका नाम *", namePH:"जैसे: रमेश कुमार",
    villageLabel:"आपका गाँव / शहर", villagePH:"जैसे: धनगांव, मंडला",
    langLabel:"भाषा चुनो", startBtn:"Induo शुरू करो 🚀",
    greeting:"नमस्ते 👋", inviteBtn:"🎁 बुलाओ", aboutBtn:"ℹ️ About",
    searchPH:"टमाटर, साबुन, दाल...", liveGroups:"ग्रुप चल रहे हैं!",
    hurry:"जल्दी करो — सस्ता मिलेगा", viewBtn:"देखो",
    coinsLabel:"Induo सिक्के", nextReward:"अगले ग्रुप पर 50 सिक्के!",
    catAll:"सब",
    groupPriceTitle:"💰 ग्रुप प्राइस", groupPriceSub:"जितने लोग, उतना सस्ता — टैप करो",
    alone:"अकेले", peopleSuffix:"+ लोग",
    activeGroupTitle:"👥 चल रहा ग्रुप", joinGroupBtn:"इस ग्रुप में जुड़ो →",
    howManyTitle:"कितना चाहिए?", total:"कुल:", savingsSuffix:"बचत!",
    startGroupBtn:"🚀 नया ग्रुप शुरू करो", buyAloneBtn:"अकेले खरीदो",
    groupSizeTitle:"ग्रुप का आकार", groupSizeSub:"जितने लोग, उतना सस्ता",
    timeLimitTitle:"समय सीमा", summaryTitle:"📊 सारांश",
    aloneLabel:"एक दाम", groupLabel:"ग्रुप दाम", savingsLabel:"हर व्यक्ति की बचत",
    createBtn:"🎉 ग्रुप बनाओ!", groupCreatedTitle:"ग्रुप बन गया!",
    inviteFriendsBtn:"📲 दोस्तों को बुलाओ", goHomeBtn:"होम पर जाओ",
    groupStatusTitle:"ग्रुप की स्थिति", hurryLabel:"बाकी — जल्दी करो!",
    alreadyJoined:"लोग पहले से जुड़े हैं",
    joinBtn:"✅ ग्रुप में जुड़ो —", congratsTitle:"बधाई हो!",
    congratsSub:"आप ग्रुप में जुड़ गए हैं", savedSuffix:"बचाए! 💰",
    moreNeeded:"और लोग चाहिए — WhatsApp पर बुलाओ!",
    inviteEarnBtn:"📲 दोस्तों को बुलाओ — 20 सिक्के!", payNowBtn:"💳 पेमेंट करो",
    payTitle:"पेमेंट चुनो", payMethodTitle:"भुगतान का तरीका",
    upiLabel:"UPI", upiSub:"PhonePe, GPay, Paytm",
    cashLabel:"कैश", cashSub:"एजेंट डिलीवरी पर लेंगे",
    commodityLabel:"अनाज में", commoditySub:"गेहूं / चावल / मक्का",
    creditLabel:"उधार", creditSub:"फसल बाद चुकाओ — 0% ब्याज",
    upiInputTitle:"📱 UPI ID डालो", upiPH:"yourname@upi", upiHint:"PhonePe, Google Pay, Paytm सब चलेगा",
    grainTitle:"🌾 अनाज चुनो", grainQty:"मात्रा:", agentCollect:"एजेंट 2-3 दिन में अनाज लेने आएंगे",
    creditTitle:"📝 उधार की शर्तें",
    creditAmt:"राशि", creditInt:"ब्याज", creditTime:"चुकाने का समय", creditGuarantee:"गारंटी",
    creditIntVal:"0% (3 महीने)", creditTimeVal:"फसल कटाई बाद", creditGuarVal:"एजेंट पुष्टि",
    payBtnLabel:"से पेमेंट —", chooseFirstLabel:"👆 तरीका चुनो",
    orderDoneTitle:"✅ ऑर्डर हो गया!", creditDoneTitle:"उधार दर्ज हो गया!",
    grainDetailTitle:"🌾 अनाज विवरण", grainLabel:"अनाज:", agentComeLabel:"एजेंट रमेश पटेल 2-3 दिन में आएंगे।",
    creditDetailTitle:"📝 उधार विवरण", cashDetailTitle:"💵 कैश ऑन डिलीवरी",
    cashAgentLabel:"एजेंट डिलीवरी पर ₹ लेंगे।",
    trackOrderBtn:"📦 ऑर्डर ट्रैक करो", goHomeBtnFull:"🏠 होम पर जाओ",
    agentDashTitle:"🤝 एजेंट डैशबोर्ड",
    statPending:"बाकी काम", statEarning:"कमाई आज", statRating:"रेटिंग",
    grainRatesTitle:"📊 आज के अनाज भाव (मंडी)",
    pendingTab:"⏳ बाकी", doneTab:"✅ पूरा",
    allDoneMsg:"सब काम पूरे!", noWorkMsg:"कोई काम नहीं",
    callBtnLabel:"📞 कॉल", markDoneLabel:"✅ पूरा हुआ", urgentLabel:"⚡ जरूरी", taskDoneLabel:"✅ पूरा हो गया",
    ordersTitle:"📦 मेरे ऑर्डर", noOrdersMsg:"अभी कोई ऑर्डर नहीं", startShoppingBtn:"खरीदारी शुरू करो",
    arrivedLabel:"✅ पहुंच गया!", nextStepDemo:"🔄 अगला स्टेप (demo)",
    inviteTitle:"🎁 दोस्तों को बुलाओ", togetherSave:"मिलकर बचाओ!", inviteTagline:"दोस्त जोड़ो — 20 सिक्ke पाओ",
    achieveTitle:"🏆 आपकी उपलब्धि", coinsStat:"सिक्के", savingsStat:"बचत", friendsStat:"दोस्त",
    referCodeTitle:"🎟️ आपका रेफरल कोड", referHint:"दोस्त यह कोड डालें — दोनों को ₹20!",
    shareLinkTitle:"📲 लिंक शेयर करो", copyBtnLabel:"कॉपी", copiedBtnLabel:"✓ हो गया!",
    shareNowBtn:"📱 WhatsApp / SMS से शेयर करो",
    demoFriendBtn:"+ एक दोस्त जोड़ो", demoTitle:"🧪 Demo", demoSubtitle:"देखो सिक्के कैसे मिलते हैं!",
    step1:"लिंक / कोड दोस्त को भेजो", step2:"वो Induo पर जुड़ें और ऑर्डर करें",
    step3:"आपको 20 सिक्के तुरंत मिलते हैं", step4:"सिक्के अगली खरीदारी में काम आते हैं",
    howTitle:"कैसे काम करता है?",
    profileTitle:"👤 मेरी प्रोफाइल",
    nextRewardTitle:"अगले पुरस्कार तक:", moreCoinsLabel:"सिक्के और",
    agentTitle:"🌾 मेरा एजेंट", agentVal:"रमेश पटेल — धनगांव",
    agentDetail:"रमेश आपके गाँव के एजेंट हैं। अनाज कलेक्शन, डिलीवरी, उधार — सब। 📞 98765XXXXX",
    payMethodsTitle:"💳 भुगतान तरीके", payMethodsVal:"UPI, अनाज, उधार, कैश",
    payMethodsDetail:"UPI (PhonePe/GPay), कैश ऑन डिलीवरी, अनाज (गेहूं/चावल), या 0% उधार।",
    addressTitle:"📍 पता", langTitle:"🌐 भाषा", langVal:"हिंदी ✓",
    langDetail:"अभी हिंदी और English। जल्द: मराठी, भोजपुरी, तेलुगू।",
    notifTitle:"🔔 सूचनाएं", notifVal:"WhatsApp + App",
    notifDetail:"ग्रुप अपडेट, ऑर्डर ट्रैक, और ऑफर — WhatsApp और App दोनों पर।",
    helpTitle:"❓ मदद", helpVal:"सहायता केंद्र",
    helpDetail:"📞 Toll Free: 1800-XXX-XXXX (9am–9pm) | induo.app/help",
    shareSheetTitle:"📲 शेयर करो", shareSheetSub:"दोस्तों को बुलाओ, सबको सस्ता मिलेगा!",
    closeBtn:"बंद करो", waBtn:"📱 WhatsApp", smsBtn:"💬 SMS",
    notif1:"आपका ग्रुप पूरा हो गया! आलू 5kg", notif2:"दोस्त जुड़ा — 20 सिक्के मिले!", notif3:"ऑर्डर #IND-2847 रास्ते में है",
    ago1:"2 मिनट पहले", ago2:"1 घंटे पहले", ago3:"3 घंटे पहले",
    soloTag:"अकेले प्राइस", groupTag:"ग्रुप प्राइस",
    reviews:"समीक्षा", byLabel:"by",
    hrs:"घं.", kgLabel:"किलो", approxLabel:"≈",
    stepOrdered:"ऑर्डर मिला", stepPacking:"पैक हो रहा", stepOnWay:"रास्ते में", stepDelivered:"पहुंच गया", stepGroup:"ग्रुप पूरा",
    t_groupCreated:"✅ ग्रुप बना! 10 सिक्के 🪙", t_joined:"✅ ग्रुप में जुड़े! 5 सिक्के 🪙",
    t_ordered:"✅ ऑर्डर! 15 सिक्के 🪙", t_copied:"📋 लिंक कॉपी हो गया!",
    t_call:"📞 कॉल जा रहा है...", t_taskDone:"✅ काम पूरा! ₹60 कमाई",
    t_friendJoined:"🎉 दोस्त जुड़ा! 20 सिक्के 🪙", t_waShare:"📱 WhatsApp! 20 सिक्के 🪙",
    t_smsShare:"💬 SMS भेजा! 10 सिक्के 🪙", t_orderUpdated:"📦 ऑर्डर अपडेट!",
    t_groupShare:"📱 WhatsApp! +5 सिक्के 🪙", t_noResults:"नहीं मिला", t_showAll:"सब देखो",
    ordersLabel:"ऑर्डर", friendsLabel:"दोस्त",
  },
  en: {
    tagline:"Buy together, pay less", taglineSub:"India's own group marketplace 🇮🇳",
    o1t:"Buy Together", o1s:"More people = cheaper price for everyone",
    o2t:"Pay with Grain", o2s:"Pay with wheat or rice — agent collects from your door",
    o3t:"Village Agent", o3s:"Delivery, crop credit, collection — all handled locally",
    skip:"Skip →", next:"Next →", letsGo:"Let's Start 🎉",
    nameLabel:"Your Name *", namePH:"e.g. Ramesh Kumar",
    villageLabel:"Your Village / Town", villagePH:"e.g. Dhangaon, Mandla",
    langLabel:"Choose Language", startBtn:"Start Induo 🚀",
    greeting:"Hello 👋", inviteBtn:"🎁 Invite", aboutBtn:"ℹ️ About",
    searchPH:"Tomato, soap, lentils...", liveGroups:"groups live now!",
    hurry:"Hurry — cheaper with more buyers", viewBtn:"View",
    coinsLabel:"Induo Coins", nextReward:"50 coins on next group!",
    catAll:"All",
    groupPriceTitle:"💰 Group Price", groupPriceSub:"More people = cheaper — tap to select",
    alone:"Alone", peopleSuffix:"+ people",
    activeGroupTitle:"👥 Active Group", joinGroupBtn:"Join This Group →",
    howManyTitle:"How many?", total:"Total:", savingsSuffix:"saved!",
    startGroupBtn:"🚀 Start New Group", buyAloneBtn:"Buy Alone",
    groupSizeTitle:"Group Size", groupSizeSub:"More people = bigger discount",
    timeLimitTitle:"Time Limit", summaryTitle:"📊 Summary",
    aloneLabel:"Alone price", groupLabel:"Group price", savingsLabel:"Savings per person",
    createBtn:"🎉 Create Group!", groupCreatedTitle:"Group Created!",
    inviteFriendsBtn:"📲 Invite Friends", goHomeBtn:"Go Home",
    groupStatusTitle:"Group Status", hurryLabel:"remaining — hurry!",
    alreadyJoined:"people already joined",
    joinBtn:"✅ Join Group —", congratsTitle:"Congratulations!",
    congratsSub:"You've joined the group", savedSuffix:"saved! 💰",
    moreNeeded:"more people needed — invite on WhatsApp!",
    inviteEarnBtn:"📲 Invite Friends — earn 20 coins!", payNowBtn:"💳 Pay Now",
    payTitle:"Choose Payment", payMethodTitle:"Payment Method",
    upiLabel:"UPI", upiSub:"PhonePe, GPay, Paytm",
    cashLabel:"Cash", cashSub:"Agent collects on delivery",
    commodityLabel:"Pay with Grain", commoditySub:"Wheat / Rice / Corn",
    creditLabel:"Crop Credit", creditSub:"Pay after harvest — 0% interest",
    upiInputTitle:"📱 Enter UPI ID", upiPH:"yourname@upi", upiHint:"PhonePe, Google Pay, Paytm — all work",
    grainTitle:"🌾 Choose Grain", grainQty:"Quantity:", agentCollect:"Agent will collect grain from your home in 2-3 days",
    creditTitle:"📝 Credit Terms",
    creditAmt:"Amount", creditInt:"Interest", creditTime:"Repayment", creditGuarantee:"Guarantee",
    creditIntVal:"0% (3 months)", creditTimeVal:"After harvest", creditGuarVal:"Agent verification",
    payBtnLabel:"Pay with —", chooseFirstLabel:"👆 Choose a method above",
    orderDoneTitle:"✅ Order Placed!", creditDoneTitle:"Credit Recorded!",
    grainDetailTitle:"🌾 Grain Payment Details", grainLabel:"Grain:", agentComeLabel:"Agent Ramesh Patel will collect in 2-3 days.",
    creditDetailTitle:"📝 Credit Details", cashDetailTitle:"💵 Cash on Delivery",
    cashAgentLabel:"Agent will collect ₹ on delivery.",
    trackOrderBtn:"📦 Track Order", goHomeBtnFull:"🏠 Go Home",
    agentDashTitle:"🤝 Agent Dashboard",
    statPending:"Pending Tasks", statEarning:"Today's Earning", statRating:"Rating",
    grainRatesTitle:"📊 Today's Grain Rates (Mandi)",
    pendingTab:"⏳ Pending", doneTab:"✅ Done",
    allDoneMsg:"All tasks complete!", noWorkMsg:"No tasks yet",
    callBtnLabel:"📞 Call", markDoneLabel:"✅ Mark Done", urgentLabel:"⚡ Urgent", taskDoneLabel:"✅ Completed",
    ordersTitle:"📦 My Orders", noOrdersMsg:"No orders yet", startShoppingBtn:"Start Shopping",
    arrivedLabel:"✅ Delivered!", nextStepDemo:"🔄 Next Step (demo)",
    inviteTitle:"🎁 Invite Friends", togetherSave:"Save Together!", inviteTagline:"Invite friends — earn 20 coins each",
    achieveTitle:"🏆 Your Achievements", coinsStat:"Coins", savingsStat:"Savings", friendsStat:"Friends",
    referCodeTitle:"🎟️ Your Referral Code", referHint:"Friends enter this code — both get ₹20!",
    shareLinkTitle:"📲 Share Link", copyBtnLabel:"Copy", copiedBtnLabel:"✓ Copied!",
    shareNowBtn:"📱 Share via WhatsApp / SMS",
    demoFriendBtn:"+ Add a Friend (demo)", demoTitle:"🧪 Try It", demoSubtitle:"See how coins are earned!",
    step1:"Send link or code to a friend", step2:"They join Induo and place first order",
    step3:"You get 20 coins instantly", step4:"Use coins for discounts on next purchase",
    howTitle:"How does it work?",
    profileTitle:"👤 My Profile",
    nextRewardTitle:"Next reward in:", moreCoinsLabel:"more coins",
    agentTitle:"🌾 My Agent", agentVal:"Ramesh Patel — Dhangaon",
    agentDetail:"Ramesh is your village agent. Grain collection, delivery, credit — all handled. 📞 98765XXXXX",
    payMethodsTitle:"💳 Payment Methods", payMethodsVal:"UPI, Grain, Credit, Cash",
    payMethodsDetail:"UPI (PhonePe/GPay), Cash on Delivery, Grain (wheat/rice), or 0% crop credit.",
    addressTitle:"📍 Address", langTitle:"🌐 Language", langVal:"English ✓",
    langDetail:"English and Hindi available now. Coming soon: Marathi, Bhojpuri, Telugu.",
    notifTitle:"🔔 Notifications", notifVal:"WhatsApp + App",
    notifDetail:"Group updates, order tracking, and offers on WhatsApp and App.",
    helpTitle:"❓ Help", helpVal:"Support Center",
    helpDetail:"📞 Toll Free: 1800-XXX-XXXX (9am–9pm) | induo.app/help",
    shareSheetTitle:"📲 Share", shareSheetSub:"Invite friends — everyone pays less!",
    closeBtn:"Close", waBtn:"📱 WhatsApp", smsBtn:"💬 SMS",
    notif1:"Your group is complete! Potato 5kg", notif2:"Friend joined — 20 coins earned!", notif3:"Order #IND-2847 is on its way",
    ago1:"2 minutes ago", ago2:"1 hour ago", ago3:"3 hours ago",
    soloTag:"Solo Price", groupTag:"Group Price",
    reviews:"reviews", byLabel:"by",
    hrs:"hrs", kgLabel:"kg", approxLabel:"≈",
    stepOrdered:"Ordered", stepPacking:"Packing", stepOnWay:"On the Way", stepDelivered:"Delivered", stepGroup:"Group Full",
    t_groupCreated:"✅ Group Created! +10 coins 🪙", t_joined:"✅ Joined Group! +5 coins 🪙",
    t_ordered:"✅ Order placed! +15 coins 🪙", t_copied:"📋 Link copied!",
    t_call:"📞 Calling...", t_taskDone:"✅ Task done! ₹60 earned",
    t_friendJoined:"🎉 Friend joined! +20 coins 🪙", t_waShare:"📱 WhatsApp! +20 coins 🪙",
    t_smsShare:"💬 SMS sent! +10 coins 🪙", t_orderUpdated:"📦 Order updated!",
    t_groupShare:"📱 WhatsApp shared! +5 coins 🪙", t_noResults:"Not found", t_showAll:"Show All",
    ordersLabel:"Orders", friendsLabel:"Friends",
  }
};

// ── DATA ─────────────────────────────────────────────────────────
const INIT_PRODUCTS = [
  { id:1,  hi:"टमाटर 5 किलो",      en:"Tomato 5 kg",        cat:"sabzi",   img:"🍅", tiers:[{q:1,p:120},{q:5,p:95},{q:10,p:78}],  group:{n:6,max:10,mins:240}, rating:4.5, reviews:128, seller:"ताज़ा फार्म / Fresh Farm" },
  { id:2,  hi:"आलू 10 किलो",       en:"Potato 10 kg",       cat:"sabzi",   img:"🥔", tiers:[{q:1,p:180},{q:5,p:145},{q:10,p:120}], group:{n:4,max:5, mins:360}, rating:4.3, reviews:96,  seller:"ताज़ा फार्म / Fresh Farm" },
  { id:3,  hi:"प्याज़ 5 किलो",      en:"Onion 5 kg",         cat:"sabzi",   img:"🧅", tiers:[{q:1,p:100},{q:5,p:82},{q:10,p:68}],  group:{n:7,max:10,mins:180}, rating:4.2, reviews:74,  seller:"किसान मार्केट / Kisan Market" },
  { id:4,  hi:"Colgate टूथपेस्ट",  en:"Colgate Toothpaste", cat:"daily",   img:"🦷", tiers:[{q:1,p:85}, {q:5,p:68},{q:10,p:58}],  group:{n:3,max:5, mins:720}, rating:4.7, reviews:203, seller:"दैनिक जरूरत / Daily Needs" },
  { id:5,  hi:"Dettol साबुन (4)",   en:"Dettol Soap (4 pcs)",cat:"daily",   img:"🧼", tiers:[{q:1,p:160},{q:5,p:128},{q:10,p:108}], group:{n:5,max:10,mins:480}, rating:4.6, reviews:156, seller:"दैनिक जरूरत / Daily Needs" },
  { id:6,  hi:"नमक 1 किलो",        en:"Salt 1 kg",          cat:"grocery", img:"🧂", tiers:[{q:1,p:25}, {q:5,p:20},{q:10,p:16}],  group:{n:8,max:10,mins:120}, rating:4.4, reviews:88,  seller:"किराना घर / Kirana Store" },
  { id:7,  hi:"Tata चाय 500g",     en:"Tata Tea 500g",      cat:"grocery", img:"🍵", tiers:[{q:1,p:220},{q:5,p:178},{q:10,p:155}], group:{n:2,max:5, mins:900}, rating:4.8, reviews:241, seller:"किराना घर / Kirana Store" },
  { id:8,  hi:"Fortune तेल 1 लीटर",en:"Fortune Oil 1 L",    cat:"grocery", img:"🫙", tiers:[{q:1,p:145},{q:5,p:118},{q:10,p:100}], group:{n:6,max:10,mins:300}, rating:4.5, reviews:167, seller:"किराना घर / Kirana Store" },
  { id:9,  hi:"बासमती चावल 5 किलो",en:"Basmati Rice 5 kg",  cat:"grocery", img:"🍚", tiers:[{q:1,p:420},{q:5,p:340},{q:10,p:295}], group:{n:4,max:5, mins:600}, rating:4.6, reviews:189, seller:"अनाज भंडार / Grain Store" },
  { id:10, hi:"Surf Excel 1 किलो", en:"Surf Excel 1 kg",    cat:"daily",   img:"🫧", tiers:[{q:1,p:195},{q:5,p:158},{q:10,p:135}], group:{n:3,max:5, mins:540}, rating:4.4, reviews:112, seller:"दैनिक जरूरत / Daily Needs" },
  { id:11, hi:"हरी मिर्च 500g",    en:"Green Chilli 500g",  cat:"sabzi",   img:"🌶️", tiers:[{q:1,p:40}, {q:5,p:32},{q:10,p:26}],  group:{n:5,max:10,mins:90},  rating:4.1, reviews:62,  seller:"ताज़ा फार्म / Fresh Farm" },
  { id:12, hi:"कपास के बीज 2 किलो",en:"Cotton Seeds 2 kg",  cat:"farm",    img:"🌱", tiers:[{q:1,p:450},{q:5,p:370},{q:10,p:310}], group:{n:2,max:5, mins:2880},rating:4.0, reviews:41,  seller:"किसान केंद्र / Kisan Kendra" },
];

const CATS = {
  hi: ["सब","सब्ज़ी","किराना","दैनिक","खेती"],
  en: ["All","Vegetables","Grocery","Daily Needs","Farming"],
};
const CAT_KEYS = ["all","sabzi","grocery","daily","farm"];

const INIT_TASKS = [
  {id:1,hi:"रमेश कुमार",en:"Ramesh Kumar",village:"धनगांव / Dhangaon",task:"15 kg wheat collect",amt:"₹330",prod:"🍅 Tomato",urgent:true,done:false},
  {id:2,hi:"सुनीता देवी",en:"Sunita Devi",village:"रामपुर / Rampur",task:"Delivery",amt:"₹160",prod:"🦷 Toothpaste",urgent:false,done:false},
  {id:3,hi:"महेश पटेल",en:"Mahesh Patel",village:"कांठा / Kantha",task:"Credit verify",amt:"₹420",prod:"🍚 Rice",urgent:true,done:false},
  {id:4,hi:"गीता बाई",en:"Geeta Bai",village:"नवगांव / Navgaon",task:"Grain collect",amt:"₹400",prod:"🧼 Soap",urgent:false,done:true},
];

const INIT_ORDERS = [
  {id:"#IND-2847",prod:"🍅 Tomato 5kg / टमाटर 5 किलो",sc:2,amt:"₹78",date:"Today/आज",pay:"UPI",stepsHi:["ऑर्डर मिला","पैक हो रहा","रास्ते में","पहुंच गया"],stepsEn:["Ordered","Packing","On the Way","Delivered"]},
  {id:"#IND-2831",prod:"🍚 Basmati Rice / बासमती चावल",sc:1,amt:"₹295",date:"Yesterday/कल",pay:"🌾 Wheat 15kg",stepsHi:["ऑर्डर मिला","ग्रुप पूरा","पैक हो रहा","पहुंच गया"],stepsEn:["Ordered","Group Full","Packing","Delivered"]},
];

// ── UTILS ─────────────────────────────────────────────────────────
const priceFor = (tiers, q) => { let p=tiers[0].p; for(const t of tiers) if(q>=t.q) p=t.p; return p; };
const savePct  = (tiers, i) => Math.round(((tiers[0].p - tiers[i].p)/tiers[0].p)*100);
const fmtTime  = (m, l) => {
  if(m<=0) return l==="en"?"Expired":"समाप्त";
  if(m<60)  return l==="en"?`${m}min`:`${m}मि`;
  if(m<1440)return l==="en"?`${Math.floor(m/60)}hr`:`${Math.floor(m/60)}घं`;
  return l==="en"?`${Math.floor(m/1440)}d`:`${Math.floor(m/1440)}दिन`;
};

// ── MICRO COMPONENTS ─────────────────────────────────────────────
const Screen = ({children}) => (
  <div style={{background:C.bg,minHeight:"100%",fontFamily:FF,color:C.text,paddingBottom:88}}>
    {children}
  </div>
);
const NavBar = ({title,onBack,right}) => (
  <div style={{background:C.saffron,color:"#fff",padding:"13px 16px",display:"flex",
    alignItems:"center",gap:10,position:"sticky",top:0,zIndex:100,
    boxShadow:`0 2px 12px ${C.saffron}55`}}>
    {onBack&&<button onClick={onBack} style={{background:"rgba(255,255,255,0.18)",border:"none",
      color:"#fff",fontSize:13,cursor:"pointer",padding:"5px 10px",borderRadius:8,
      fontWeight:700,fontFamily:FF}}>{onBack.label||"← Back"}</button>}
    <span style={{flex:1,fontSize:16,fontWeight:700,overflow:"hidden",
      textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{title}</span>
    {right}
  </div>
);
const BottomNav = ({tab,go,l}) => {
  const tabs=[
    {id:"home",  icon:"🏠",hi:"होम",   en:"Home"},
    {id:"groups",icon:"👥",hi:"ग्रुप",  en:"Groups"},
    {id:"orders",icon:"📦",hi:"ऑर्डर", en:"Orders"},
    {id:"agent", icon:"🤝",hi:"एजेंट", en:"Agent"},
    {id:"profile",icon:"👤",hi:"मैं",   en:"Me"},
  ];
  return (
    <div style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",
      width:"100%",maxWidth:430,background:"#fff",borderTop:`2px solid ${C.border}`,
      display:"flex",boxShadow:"0 -3px 16px rgba(0,0,0,0.09)",zIndex:200}}>
      {tabs.map(t=>(
        <button key={t.id} onClick={()=>go(t.id)} style={{flex:1,padding:"9px 0 7px",
          background:"none",border:"none",cursor:"pointer",display:"flex",
          flexDirection:"column",alignItems:"center",gap:1}}>
          <span style={{fontSize:21}}>{t.icon}</span>
          <span style={{fontSize:10,fontWeight:tab===t.id?700:400,fontFamily:FF,
            color:tab===t.id?C.saffron:C.light}}>{l==="en"?t.en:t.hi}</span>
          {tab===t.id&&<div style={{width:20,height:3,borderRadius:99,background:C.saffron,marginTop:1}}/>}
        </button>
      ))}
    </div>
  );
};
const GroupBar = ({n,max,l,t}) => {
  const pct=Math.min((n/max)*100,100);
  return (
    <div>
      <div style={{background:"#EDE8E2",borderRadius:99,height:11,overflow:"hidden"}}>
        <div style={{width:`${pct}%`,height:"100%",
          background:`linear-gradient(90deg,${C.saffron},${C.gold})`,
          borderRadius:99,transition:"width 0.6s ease"}}/>
      </div>
      <div style={{display:"flex",justifyContent:"space-between",marginTop:5,fontSize:12,color:C.mid}}>
        <span><b style={{color:C.saffron}}>{n}</b>/{max} {l==="en"?"people joined":"लोग जुड़े"}</span>
        <span style={{color:C.green,fontWeight:600}}>
          {n>=max?(l==="en"?"✅ Full!":"✅ पूरा!"):`${max-n} ${l==="en"?"more needed":"और चाहिए"}`}
        </span>
      </div>
    </div>
  );
};
const Btn = ({children,onClick,v="primary",sz="lg",disabled,style:s={}}) => {
  const V={
    primary:{background:C.saffron,color:"#fff",boxShadow:`0 4px 14px ${C.saffron}44`},
    green:  {background:C.green,  color:"#fff",boxShadow:`0 4px 14px ${C.green}44`},
    ghost:  {background:"transparent",color:C.saffron,border:`2px solid ${C.saffron}`},
    outline:{background:"transparent",color:C.green,border:`2px solid ${C.green}`},
    wheat:  {background:C.wheat,  color:"#fff"},
    purple: {background:C.purple, color:"#fff"},
  };
  const SZ={
    sm:{padding:"8px 14px",fontSize:13,borderRadius:10},
    md:{padding:"12px 18px",fontSize:15,borderRadius:12},
    lg:{padding:"15px 20px",fontSize:16,borderRadius:14,width:"100%"},
  };
  return <button onClick={disabled?null:onClick}
    style={{border:"none",cursor:disabled?"not-allowed":"pointer",fontFamily:FF,
      fontWeight:700,letterSpacing:0.2,transition:"all 0.15s",
      opacity:disabled?0.45:1,...V[v],...SZ[sz],...s}}>
    {children}
  </button>;
};
const Card = ({children,style:s={},onClick}) => (
  <div onClick={onClick} style={{background:C.card,borderRadius:18,padding:16,
    boxShadow:`0 2px 14px rgba(0,0,0,0.07)`,cursor:onClick?"pointer":"default",...s}}>
    {children}
  </div>
);
const Badge = ({children,color=C.saffron,bg}) => (
  <span style={{background:bg||color+"1E",color,borderRadius:7,padding:"2px 8px",
    fontSize:11,fontWeight:700,whiteSpace:"nowrap"}}>{children}</span>
);
const LangToggle = ({l,setLang}) => (
  <button onClick={()=>setLang(l==="en"?"hi":"en")}
    style={{background:"rgba(255,255,255,0.2)",border:"none",borderRadius:8,
      padding:"5px 10px",color:"#fff",cursor:"pointer",fontSize:12,
      fontWeight:700,fontFamily:FF,whiteSpace:"nowrap"}}>
    {l==="en"?"🇮🇳 हिं":"🇺🇸 EN"}
  </button>
);
const Toast = ({msg,onDone}) => {
  useEffect(()=>{const t=setTimeout(onDone,2300);return()=>clearTimeout(t);},[]);
  return <div style={{position:"fixed",top:76,left:"50%",transform:"translateX(-50%)",
    background:"#1C1C1E",color:"#fff",padding:"11px 22px",borderRadius:99,
    fontSize:14,fontWeight:600,zIndex:9999,whiteSpace:"nowrap",fontFamily:FF,
    boxShadow:"0 6px 24px rgba(0,0,0,0.28)",animation:"toastIn 0.3s ease"}}>{msg}</div>;
};
const CoinBurst = ({n,onDone}) => {
  useEffect(()=>{const t=setTimeout(onDone,1800);return()=>clearTimeout(t);},[]);
  return <div style={{position:"fixed",top:"38%",left:"50%",transform:"translate(-50%,-50%)",
    zIndex:9998,textAlign:"center",pointerEvents:"none",animation:"coinBurst 1.8s ease forwards"}}>
    <div style={{fontSize:58}}>🪙</div>
    <div style={{fontSize:26,fontWeight:900,color:C.gold,fontFamily:FF}}>+{n} coins!</div>
  </div>;
};
const ShareSheet = ({t,link,onClose,onWA,onSMS}) => (
  <div style={{position:"fixed",inset:0,zIndex:5000,display:"flex",flexDirection:"column",justifyContent:"flex-end"}}>
    <div onClick={onClose} style={{flex:1,background:"rgba(0,0,0,0.52)"}}/>
    <div style={{background:"#fff",borderRadius:"22px 22px 0 0",padding:"20px 20px 32px",fontFamily:FF}}>
      <div style={{width:44,height:4,borderRadius:99,background:C.border,margin:"0 auto 18px"}}/>
      <div style={{fontSize:18,fontWeight:700,marginBottom:4}}>{t.shareSheetTitle}</div>
      <div style={{fontSize:13,color:C.mid,marginBottom:14}}>{t.shareSheetSub}</div>
      <div style={{background:C.bg,borderRadius:10,padding:"10px 14px",fontSize:12,
        color:C.mid,marginBottom:16,wordBreak:"break-all",border:`1px solid ${C.border}`}}>{link}</div>
      <div style={{display:"flex",gap:10,marginBottom:12}}>
        <button onClick={onWA} style={{flex:1,padding:"14px 0",borderRadius:12,background:"#25D366",
          border:"none",color:"#fff",fontSize:15,fontWeight:700,cursor:"pointer",fontFamily:FF}}>{t.waBtn}</button>
        <button onClick={onSMS} style={{flex:1,padding:"14px 0",borderRadius:12,background:"#1565C0",
          border:"none",color:"#fff",fontSize:15,fontWeight:700,cursor:"pointer",fontFamily:FF}}>{t.smsBtn}</button>
      </div>
      <Btn v="ghost" onClick={onClose}>{t.closeBtn}</Btn>
    </div>
  </div>
);

// YC INFO PANEL
const YCPanel = ({onClose,l}) => {
  const t=S[l];
  return (
    <div style={{position:"fixed",inset:0,zIndex:8000,display:"flex",alignItems:"flex-end",
      justifyContent:"center",background:"rgba(0,0,0,0.6)"}}>
      <div style={{background:"#fff",borderRadius:"22px 22px 0 0",padding:"24px 20px 36px",
        width:"100%",maxWidth:430,fontFamily:FF,maxHeight:"90vh",overflowY:"auto"}}>
        <div style={{width:44,height:4,borderRadius:99,background:C.border,margin:"0 auto 18px"}}/>
        <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:16}}>
          <div style={{fontSize:44}}>🤝</div>
          <div>
            <div style={{fontSize:22,fontWeight:800,color:C.saffron}}>Induo</div>
            <div style={{fontSize:13,color:C.mid}}>Group Buying for Bharat</div>
          </div>
        </div>
        <div style={{background:`linear-gradient(135deg,${C.saffron}18,${C.gold}12)`,
          borderRadius:14,padding:"14px 16px",marginBottom:16,border:`1.5px solid ${C.saffron}33`}}>
          <div style={{fontSize:15,fontWeight:700,lineHeight:1.5,color:C.text}}>
            "Pinduoduo for rural India — where 500M people buy daily essentials, vegetables & farm supplies, sometimes paying with wheat instead of wallets."
          </div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:16}}>
          {[["500M+","Addressable users in Tier 3/4"],["₹0","Marketing spend — users recruit each other"],["4","Payment types: UPI, Cash, Grain, Credit"],["₹500Cr+","Addressable daily-needs market"]].map(([v,lb])=>(
            <div key={lb} style={{background:C.bg,borderRadius:12,padding:"12px",border:`1px solid ${C.border}`}}>
              <div style={{fontSize:20,fontWeight:800,color:C.saffron}}>{v}</div>
              <div style={{fontSize:11,color:C.mid,lineHeight:1.3}}>{lb}</div>
            </div>
          ))}
        </div>
        <div style={{fontSize:14,fontWeight:700,marginBottom:10}}>What makes Induo different</div>
        {[
          ["🛒","Group Pricing on Everyday Items","Tomatoes, soap, rice, salt — all get cheaper when neighbours buy together. ₹120 alone → ₹78 in a group of 10."],
          ["🌾","Commodity Payments","Farmers pay with wheat or rice. Village agent collects grain from their door and converts to cash. No smartphone payment needed."],
          ["🤝","Village Agent Network","Local agents handle last-mile delivery, cash, grain collection, and credit verification. Creates rural livelihoods."],
          ["💳","0% Crop Credit","Buy seeds or essentials now, pay after harvest. Underwritten by crop cycles — not credit scores."],
        ].map(([ic,title,desc])=>(
          <div key={title} style={{display:"flex",gap:12,marginBottom:12,alignItems:"flex-start"}}>
            <span style={{fontSize:24,flexShrink:0}}>{ic}</span>
            <div><div style={{fontWeight:700,fontSize:14}}>{title}</div>
              <div style={{fontSize:12,color:C.mid,lineHeight:1.5,marginTop:2}}>{desc}</div></div>
          </div>
        ))}
        <div style={{background:C.greenBg,borderRadius:14,padding:"14px 16px",
          marginBottom:16,border:`1.5px solid ${C.green}33`}}>
          <div style={{fontSize:14,fontWeight:700,color:C.green,marginBottom:8}}>🗺️ Demo Flow (3 min)</div>
          {["Tap any product on Home","See live group pricing tiers",
            "Tap 'Join Group' → watch progress + earn coins",
            "Try 'Pay with Grain' or 'Crop Credit' in payment",
            "Visit Agent tab → complete a task",
            "Invite tab → simulate friend joining"].map((s,i)=>(
            <div key={i} style={{display:"flex",gap:8,marginBottom:5,fontSize:12,color:C.mid}}>
              <span style={{color:C.green,fontWeight:700,flexShrink:0}}>{i+1}.</span>
              <span>{s}</span>
            </div>
          ))}
        </div>
        <Btn onClick={onClose}>🚀 Explore the Prototype</Btn>
        <div style={{textAlign:"center",fontSize:11,color:C.light,marginTop:10}}>
          Built for YC Application · Induo · 2026
        </div>
      </div>
    </div>
  );
};

// ── ONBOARDING ────────────────────────────────────────────────────
const Onboarding = ({onDone}) => {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [village, setVillage] = useState("");
  const [lang, setLang] = useState("hi");
  const t = S[lang];

  const slides = [
    {icon:"🛒", title:t.o1t, sub:t.o1s},
    {icon:"🌾", title:t.o2t, sub:t.o2s},
    {icon:"🤝", title:t.o3t, sub:t.o3s},
  ];

  if(step < 3) return (
    <div style={{background:`linear-gradient(160deg,${C.saffron},${C.saffronD})`,
      height:"100vh",display:"flex",flexDirection:"column",fontFamily:FF}}>
      <div style={{display:"flex",justifyContent:"space-between",padding:"16px 20px 0",alignItems:"center"}}>
        <button onClick={()=>setLang(prev=>prev==="en"?"hi":"en")}
          style={{background:"rgba(255,255,255,0.2)",border:"none",borderRadius:8,
            padding:"6px 12px",color:"#fff",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:FF}}>
          {lang==="en"?"🇮🇳 हिं":"🇺🇸 EN"}
        </button>
        <button onClick={()=>setStep(3)}
          style={{background:"rgba(255,255,255,0.2)",border:"none",color:"#fff",
            fontSize:13,padding:"6px 14px",borderRadius:99,cursor:"pointer",fontFamily:FF,fontWeight:600}}>
          {t.skip}
        </button>
      </div>
      <div style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",
        justifyContent:"center",padding:"0 32px",textAlign:"center"}}>
        <div style={{fontSize:96,marginBottom:24,animation:"bounceIn 0.5s ease"}}>{slides[step].icon}</div>
        <div style={{fontSize:28,fontWeight:900,color:"#fff",marginBottom:10,lineHeight:1.2}}>
          {slides[step].title}
        </div>
        <div style={{fontSize:16,color:"rgba(255,255,255,0.85)"}}>{slides[step].sub}</div>
      </div>
      <div style={{padding:"0 24px 48px",display:"flex",flexDirection:"column",alignItems:"center",gap:20}}>
        <div style={{display:"flex",gap:8}}>
          {slides.map((_,i)=>(
            <div key={i} style={{width:i===step?24:8,height:8,borderRadius:99,
              background:i===step?"#fff":"rgba(255,255,255,0.35)",transition:"all 0.3s"}}/>
          ))}
        </div>
        <button onClick={()=>setStep(s=>s+1)}
          style={{background:"#fff",border:"none",borderRadius:16,padding:"16px 0",
            width:"100%",fontSize:17,fontWeight:700,color:C.saffron,cursor:"pointer",
            fontFamily:FF,boxShadow:"0 6px 24px rgba(0,0,0,0.2)"}}>
          {step===2?t.letsGo:t.next}
        </button>
      </div>
    </div>
  );

  return (
    <div style={{background:`linear-gradient(160deg,${C.saffron},${C.saffronD})`,
      minHeight:"100vh",display:"flex",flexDirection:"column",justifyContent:"center",
      padding:24,fontFamily:FF}}>
      <div style={{display:"flex",justifyContent:"flex-end",marginBottom:16}}>
        <button onClick={()=>setLang(prev=>prev==="en"?"hi":"en")}
          style={{background:"rgba(255,255,255,0.2)",border:"none",borderRadius:8,
            padding:"6px 12px",color:"#fff",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:FF}}>
          {lang==="en"?"🇮🇳 हिं":"🇺🇸 EN"}
        </button>
      </div>
      <div style={{textAlign:"center",marginBottom:28}}>
        <div style={{fontSize:56,marginBottom:8}}>👤</div>
        <div style={{fontSize:26,fontWeight:900,color:"#fff"}}>{lang==="en"?"Your Name":"आपका नाम"}</div>
        <div style={{fontSize:14,color:"rgba(255,255,255,0.7)",marginTop:4}}>{t.tagline}</div>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:14}}>
        <div>
          <label style={{color:"rgba(255,255,255,0.8)",fontSize:13,marginBottom:6,display:"block",fontWeight:600}}>
            {t.nameLabel}
          </label>
          <input value={name} onChange={e=>setName(e.target.value)} placeholder={t.namePH}
            style={{width:"100%",padding:"14px 16px",borderRadius:12,border:"none",fontSize:16,
              fontFamily:FF,outline:"none",boxSizing:"border-box",background:"rgba(255,255,255,0.92)"}}/>
        </div>
        <div>
          <label style={{color:"rgba(255,255,255,0.8)",fontSize:13,marginBottom:6,display:"block",fontWeight:600}}>
            {t.villageLabel}
          </label>
          <input value={village} onChange={e=>setVillage(e.target.value)} placeholder={t.villagePH}
            style={{width:"100%",padding:"14px 16px",borderRadius:12,border:"none",fontSize:16,
              fontFamily:FF,outline:"none",boxSizing:"border-box",background:"rgba(255,255,255,0.92)"}}/>
        </div>
        <div>
          <label style={{color:"rgba(255,255,255,0.8)",fontSize:13,marginBottom:8,display:"block",fontWeight:600}}>
            {t.langLabel}
          </label>
          <div style={{display:"flex",gap:8}}>
            {[["hi","हिंदी"],["en","English"]].map(([lk,lb])=>(
              <button key={lk} onClick={()=>setLang(lk)}
                style={{flex:1,padding:"11px 0",borderRadius:10,fontFamily:FF,fontWeight:700,
                  fontSize:14,cursor:"pointer",border:"none",transition:"all 0.2s",
                  background:lang===lk?"#fff":"rgba(255,255,255,0.2)",
                  color:lang===lk?C.saffron:"#fff"}}>{lb}</button>
            ))}
          </div>
        </div>
        <button onClick={()=>name.trim()&&onDone(name.trim(),village.trim()||"Village",lang)}
          disabled={!name.trim()}
          style={{marginTop:8,padding:"17px 0",borderRadius:14,border:"none",fontFamily:FF,
            fontSize:17,fontWeight:700,transition:"all 0.2s",
            background:name.trim()?"#fff":"rgba(255,255,255,0.4)",
            color:name.trim()?C.saffron:"rgba(255,255,255,0.5)",
            cursor:name.trim()?"pointer":"not-allowed",
            boxShadow:name.trim()?"0 6px 24px rgba(0,0,0,0.2)":"none"}}>
          {t.startBtn}
        </button>
      </div>
    </div>
  );
};

// ── HOME ──────────────────────────────────────────────────────────
const Home = ({products,coins,userName,village,l,setS,setProd,search,setSearch,showYC,setLang}) => {
  const t = S[l];
  const [catIdx, setCatIdx] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const catKey = CAT_KEYS[catIdx];
  const filtered = products.filter(p=>
    (catKey==="all" || p.cat===catKey) &&
    (!search || p.hi.toLowerCase().includes(search.toLowerCase()) || p.en.toLowerCase().includes(search.toLowerCase()))
  );
  return (
    <Screen>
      <div style={{background:`linear-gradient(135deg,${C.saffron},${C.saffronD})`,
        padding:"15px 16px 26px",color:"#fff"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:13}}>
          <div>
            <div style={{fontSize:12,opacity:0.75}}>{t.greeting}</div>
            <div style={{fontSize:21,fontWeight:800}}>{userName} {l==="hi"?"जी":""}</div>
            <div style={{fontSize:11,opacity:0.65}}>📍 {village}</div>
          </div>
          <div style={{display:"flex",gap:7,alignItems:"center"}}>
            <LangToggle l={l} setLang={setLang}/>
            <button onClick={showYC} style={{background:"rgba(255,255,255,0.18)",border:"1.5px solid rgba(255,255,255,0.4)",
              borderRadius:10,padding:"7px 10px",color:"#fff",cursor:"pointer",fontSize:12,fontWeight:700,fontFamily:FF}}>
              {t.aboutBtn}
            </button>
            <button onClick={()=>setS("invite")} style={{background:"rgba(255,255,255,0.18)",border:"none",
              borderRadius:10,padding:"8px 11px",color:"#fff",cursor:"pointer",fontSize:13,fontWeight:600,fontFamily:FF}}>
              {t.inviteBtn}
            </button>
            <button onClick={()=>setNotifOpen(v=>!v)} style={{position:"relative",background:"rgba(255,255,255,0.18)",
              border:"none",borderRadius:10,padding:"8px 9px",color:"#fff",cursor:"pointer",fontSize:18}}>
              🔔<span style={{position:"absolute",top:5,right:5,width:7,height:7,
                borderRadius:"50%",background:C.red,border:"1.5px solid transparent"}}/>
            </button>
          </div>
        </div>
        <div style={{background:"#fff",borderRadius:12,padding:"11px 14px",display:"flex",alignItems:"center",gap:9}}>
          <span style={{fontSize:17}}>🔍</span>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder={t.searchPH}
            style={{border:"none",outline:"none",fontSize:15,flex:1,fontFamily:FF,color:C.text,background:"transparent"}}/>
          {search&&<button onClick={()=>setSearch("")} style={{background:"none",border:"none",fontSize:17,cursor:"pointer",color:C.light}}>✕</button>}
        </div>
      </div>

      {notifOpen&&(
        <div style={{background:"#fff",borderBottom:`2px solid ${C.border}`,boxShadow:"0 4px 12px rgba(0,0,0,0.08)"}}>
          {[[t.notif1,t.ago1,"👥"],[t.notif2,t.ago2,"🪙"],[t.notif3,t.ago3,"📦"]].map(([m,time,icon],i)=>(
            <div key={i} style={{padding:"11px 16px",borderBottom:i<2?`1px solid ${C.border}`:"none",
              display:"flex",gap:10,alignItems:"flex-start"}}>
              <span style={{fontSize:20}}>{icon}</span>
              <div style={{flex:1}}><div style={{fontSize:13,fontWeight:600}}>{m}</div>
                <div style={{fontSize:11,color:C.light}}>{time}</div></div>
            </div>
          ))}
        </div>
      )}

      <div style={{padding:"0 16px",marginTop:-14}}>
        <Card onClick={()=>setS("profile")} style={{display:"flex",alignItems:"center",
          gap:10,background:C.goldL,border:`1.5px solid ${C.gold}`,cursor:"pointer"}}>
          <span style={{fontSize:26}}>🪙</span>
          <div style={{flex:1}}>
            <div style={{fontSize:13,fontWeight:700,color:C.goldD}}>{coins} {t.coinsLabel}</div>
            <div style={{fontSize:11,color:C.mid}}>{t.nextReward}</div>
          </div>
          <span style={{fontSize:13,color:C.goldD,fontWeight:700}}>{l==="en"?"View →":"देखो →"}</span>
        </Card>
      </div>

      <div style={{padding:"10px 16px 0"}}>
        <Card style={{display:"flex",alignItems:"center",gap:10,background:C.greenBg,border:`1.5px solid ${C.green}33`}}>
          <span style={{fontSize:22}}>⏱️</span>
          <div style={{flex:1}}>
            <div style={{fontSize:13,fontWeight:700,color:C.green}}>
              {products.filter(p=>p.group.n>0).length} {t.liveGroups}
            </div>
            <div style={{fontSize:11,color:C.mid}}>{t.hurry}</div>
          </div>
          <button onClick={()=>setS("groups")} style={{background:C.green,color:"#fff",border:"none",
            borderRadius:8,padding:"6px 12px",fontSize:12,cursor:"pointer",fontWeight:700,fontFamily:FF}}>
            {t.viewBtn}
          </button>
        </Card>
      </div>

      <div style={{padding:"14px 0 8px"}}>
        <div style={{overflowX:"auto",display:"flex",gap:8,padding:"0 16px",scrollbarWidth:"none"}}>
          {(l==="en"?CATS.en:CATS.hi).map((c,i)=>(
            <button key={i} onClick={()=>setCatIdx(i)}
              style={{whiteSpace:"nowrap",padding:"8px 17px",borderRadius:99,border:"none",
                cursor:"pointer",fontSize:14,fontWeight:600,fontFamily:FF,transition:"all 0.2s",
                background:catIdx===i?C.saffron:"#fff",color:catIdx===i?"#fff":C.mid,
                boxShadow:catIdx===i?`0 2px 10px ${C.saffron}44`:"0 1px 5px rgba(0,0,0,0.07)"}}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {filtered.length===0?(
        <div style={{textAlign:"center",padding:"44px 24px",color:C.light}}>
          <div style={{fontSize:52}}>🔍</div>
          <div style={{fontSize:16,marginTop:10,color:C.mid}}>"{search}" {t.t_noResults}</div>
          <div style={{marginTop:16}}><Btn v="ghost" sz="md" onClick={()=>setSearch("")} style={{width:"auto"}}>{t.t_showAll}</Btn></div>
        </div>
      ):(
        <div style={{padding:"4px 16px 0",display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          {filtered.map(p=>(
            <div key={p.id} onClick={()=>{setProd(p);setS("product");}}
              style={{background:"#fff",borderRadius:18,overflow:"hidden",
                boxShadow:"0 2px 14px rgba(0,0,0,0.07)",cursor:"pointer",transition:"transform 0.12s"}}
              onTouchStart={e=>e.currentTarget.style.transform="scale(0.97)"}
              onTouchEnd={e=>e.currentTarget.style.transform="scale(1)"}>
              <div style={{background:`linear-gradient(135deg,${C.goldL},#fff)`,
                fontSize:52,textAlign:"center",padding:"20px 0"}}>{p.img}</div>
              <div style={{padding:"10px 11px 13px"}}>
                <div style={{fontSize:13,fontWeight:700,lineHeight:1.3,marginBottom:2}}>
                  {l==="en"?p.en:p.hi}
                </div>
                <div style={{fontSize:10,color:C.light,marginBottom:6}}>
                  {l==="en"?p.en:p.hi} {l==="en"&&p.hi!==p.en?`/ ${p.hi}`:""}
                </div>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                  <div>
                    <span style={{fontSize:16,fontWeight:800,color:C.saffron}}>₹{p.tiers[2].p}</span>
                    <span style={{fontSize:11,color:C.light,textDecoration:"line-through",marginLeft:4}}>₹{p.tiers[0].p}</span>
                  </div>
                  <Badge color={C.green}>{savePct(p.tiers,2)}% {l==="en"?"off":"छूट"}</Badge>
                </div>
                <div style={{background:"#EDE8E2",borderRadius:99,height:7,overflow:"hidden",marginBottom:4}}>
                  <div style={{width:`${Math.min((p.group.n/p.group.max)*100,100)}%`,height:"100%",
                    background:`linear-gradient(90deg,${C.saffron},${C.gold})`,borderRadius:99}}/>
                </div>
                <div style={{fontSize:10,color:C.mid}}>⏰ {fmtTime(p.group.mins,l)} · {p.group.n}/{p.group.max} {l==="en"?"joined":"जुड़े"}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Screen>
  );
};

// ── PRODUCT DETAIL ────────────────────────────────────────────────
const ProductDetail = ({p,l,setS,setCtx,setLang}) => {
  const t=S[l];
  const [qty,setQty]=useState(1);
  if(!p) return null;
  let ti=0; for(let i=p.tiers.length-1;i>=0;i--) if(qty>=p.tiers[i].q){ti=i;break;}
  const cur=priceFor(p.tiers,qty), saved=p.tiers[0].p-cur;
  return (
    <Screen>
      <NavBar title={l==="en"?p.en:p.hi}
        onBack={Object.assign(()=>setS("home"),{label:l==="en"?"← Back":"← वापस"})}
        right={<LangToggle l={l} setLang={setLang}/>}/>
      <div style={{background:`linear-gradient(160deg,${C.goldL} 55%,${C.saffron}18)`,fontSize:88,textAlign:"center",padding:"28px 0 18px"}}>{p.img}</div>
      <div style={{padding:"0 16px"}}>
        <div style={{marginTop:14,marginBottom:4}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
            <div style={{flex:1,paddingRight:12}}>
              <h2 style={{margin:0,fontSize:19,fontWeight:800,lineHeight:1.2}}>{l==="en"?p.en:p.hi}</h2>
              <div style={{fontSize:12,color:C.light,marginTop:2}}>{l==="en"?p.hi:p.en}</div>
              <div style={{fontSize:12,color:C.mid,marginTop:2}}>{t.byLabel} {p.seller}</div>
            </div>
            <div style={{textAlign:"right",flexShrink:0}}>
              <div style={{fontSize:26,fontWeight:900,color:C.saffron}}>₹{cur*qty}</div>
              {saved>0&&<div style={{fontSize:12,color:C.green,fontWeight:600}}>₹{saved*qty} {t.savingsSuffix}</div>}
            </div>
          </div>
          <div style={{display:"flex",gap:6,marginTop:9,flexWrap:"wrap"}}>
            <span style={{fontSize:12}}>⭐ {p.rating}</span>
            <span style={{fontSize:12,color:C.light}}>({p.reviews} {t.reviews})</span>
          </div>
        </div>

        <Card style={{margin:"14px 0"}}>
          <div style={{fontSize:14,fontWeight:700,marginBottom:4}}>{t.groupPriceTitle}</div>
          <div style={{fontSize:11,color:C.mid,marginBottom:10}}>{t.groupPriceSub}</div>
          <div style={{display:"flex",gap:7}}>
            {p.tiers.map((tr,i)=>(
              <div key={i} onClick={()=>setQty(tr.q)}
                style={{flex:1,padding:"11px 5px",borderRadius:13,textAlign:"center",cursor:"pointer",
                  background:ti===i?C.saffron:i===0?"#fff":C.greenBg,
                  border:`2px solid ${ti===i?C.saffron:i===0?C.border:C.green}`,
                  transform:ti===i?"scale(1.05)":"scale(1)",transition:"all 0.2s",
                  boxShadow:ti===i?`0 4px 12px ${C.saffron}44`:"none"}}>
                <div style={{fontSize:10,color:ti===i?"rgba(255,255,255,0.8)":C.light,marginBottom:2}}>
                  {tr.q===1?t.alone:`${tr.q}${t.peopleSuffix}`}
                </div>
                <div style={{fontSize:16,fontWeight:800,color:ti===i?"#fff":i===0?C.text:C.green}}>₹{tr.p}</div>
                {i>0&&<div style={{fontSize:9,color:ti===i?"#FFE0B2":C.green,marginTop:2}}>
                  {savePct(p.tiers,i)}% {l==="en"?"off":"छूट"}
                </div>}
              </div>
            ))}
          </div>
        </Card>

        <Card style={{marginBottom:14,border:`2px solid ${C.saffron}55`}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
            <div style={{fontSize:14,fontWeight:700}}>{t.activeGroupTitle}</div>
            <div style={{background:"#FFF3E0",color:C.saffron,borderRadius:8,padding:"3px 9px",fontSize:12,fontWeight:600}}>
              ⏰ {fmtTime(p.group.mins,l)}
            </div>
          </div>
          <GroupBar n={p.group.n} max={p.group.max} l={l} t={t}/>
          <div style={{marginTop:12}}>
            <Btn sz="md" onClick={()=>{setCtx({p});setS("joinGroup");}}>{t.joinGroupBtn}</Btn>
          </div>
        </Card>

        <Card style={{marginBottom:14}}>
          <div style={{fontSize:14,fontWeight:700,marginBottom:10}}>{t.howManyTitle}</div>
          <div style={{display:"flex",alignItems:"center",gap:18,justifyContent:"center"}}>
            <button onClick={()=>setQty(q=>Math.max(1,q-1))} style={{width:46,height:46,borderRadius:12,background:C.border,border:"none",fontSize:22,cursor:"pointer",fontWeight:700}}>−</button>
            <span style={{fontSize:26,fontWeight:900,minWidth:40,textAlign:"center"}}>{qty}</span>
            <button onClick={()=>setQty(q=>q+1)} style={{width:46,height:46,borderRadius:12,background:C.saffron,border:"none",fontSize:22,color:"#fff",cursor:"pointer",fontWeight:700}}>+</button>
          </div>
          <div style={{textAlign:"center",marginTop:9,fontSize:13,color:C.mid}}>
            {t.total} <b style={{color:C.saffron}}>₹{cur*qty}</b>
            {saved>0&&<span style={{color:C.green,marginLeft:8}}>• ₹{saved*qty} {t.savingsSuffix}</span>}
          </div>
        </Card>

        <div style={{display:"flex",flexDirection:"column",gap:10,paddingBottom:20}}>
          <Btn onClick={()=>{setCtx({p});setS("startGroup");}}>{t.startGroupBtn}</Btn>
          <Btn v="ghost" onClick={()=>{setCtx({p,solo:true});setS("payment");}}>
            {t.buyAloneBtn} ₹{p.tiers[0].p}
          </Btn>
        </div>
      </div>
    </Screen>
  );
};

// ── START GROUP ───────────────────────────────────────────────────
const StartGroup = ({ctx,l,setS,addCoins,toast,setProducts,setLang}) => {
  const t=S[l]; const p=ctx?.p;
  const [size,setSize]=useState(5);
  const [hrs,setHrs]=useState(24);
  const [done,setDone]=useState(false);
  const [share,setShare]=useState(false);
  if(!p) return null;
  const gp=priceFor(p.tiers,size), save=p.tiers[0].p-gp;
  const link=`induo.app/g/${p.id}-${Date.now().toString(36).slice(-4)}`;
  const create=()=>{setProducts(ps=>ps.map(pr=>pr.id===p.id?{...pr,group:{...pr.group,max:size,mins:hrs*60}}:pr));addCoins(10);toast(t.t_groupCreated);setDone(true);};
  if(done) return (
    <Screen>
      <NavBar title={t.groupCreatedTitle} right={<LangToggle l={l} setLang={setLang}/>}/>
      <div style={{padding:20,textAlign:"center"}}>
        <div style={{fontSize:76,marginBottom:8}}>🎉</div>
        <div style={{fontSize:22,fontWeight:900,color:C.green,marginBottom:6}}>{t.groupCreatedTitle}</div>
        <div style={{fontSize:15,color:C.mid,marginBottom:20}}>{size} {l==="en"?"people → ₹":"लोग → ₹"}{save} {l==="en"?"savings each!":"बचत!"}</div>
        <Card style={{marginBottom:20,textAlign:"left"}}>
          {[[t.aloneLabel,`₹${p.tiers[0].p}`],[`${t.groupLabel} (${size})`,`₹${gp}`],[t.savingsLabel,`₹${save} 🎉`]].map(([k,v])=>(
            <div key={k} style={{display:"flex",justifyContent:"space-between",marginBottom:9,fontSize:14}}>
              <span style={{color:C.mid}}>{k}</span><span style={{fontWeight:700}}>{v}</span>
            </div>
          ))}
        </Card>
        <Btn onClick={()=>setShare(true)}>{t.inviteFriendsBtn}</Btn>
        <div style={{marginTop:10}}><Btn v="ghost" onClick={()=>setS("home")}>{t.goHomeBtn}</Btn></div>
      </div>
      {share&&<ShareSheet t={t} link={link} onClose={()=>setShare(false)}
        onWA={()=>{toast(t.t_groupShare);addCoins(5);setShare(false);}}
        onSMS={()=>{toast(t.t_smsShare);setShare(false);}}/>}
    </Screen>
  );
  return (
    <Screen>
      <NavBar title={l==="en"?"Start New Group":"नया ग्रुप बनाओ"} onBack={Object.assign(()=>setS("product"),{label:l==="en"?"← Back":"← वापस"})} right={<LangToggle l={l} setLang={setLang}/>}/>
      <div style={{padding:16}}>
        <Card style={{display:"flex",gap:13,alignItems:"center",marginBottom:14}}>
          <span style={{fontSize:42}}>{p.img}</span>
          <div><div style={{fontWeight:700,fontSize:15}}>{l==="en"?p.en:p.hi}</div>
            <div style={{fontSize:12,color:C.light}}>{p.seller}</div></div>
        </Card>
        <Card style={{marginBottom:12}}>
          <div style={{fontSize:15,fontWeight:700,marginBottom:3}}>{t.groupSizeTitle}</div>
          <div style={{fontSize:11,color:C.mid,marginBottom:11}}>{t.groupSizeSub}</div>
          <div style={{display:"flex",gap:8}}>
            {[3,5,10,20].map(s=>(
              <button key={s} onClick={()=>setSize(s)}
                style={{flex:1,padding:"14px 0",borderRadius:12,fontFamily:FF,fontWeight:700,fontSize:18,
                  cursor:"pointer",border:`2px solid ${size===s?C.saffron:C.border}`,
                  background:size===s?"#FFF3E0":"#fff",color:size===s?C.saffron:C.mid,transition:"all 0.2s"}}>{s}</button>
            ))}
          </div>
        </Card>
        <Card style={{marginBottom:12}}>
          <div style={{fontSize:15,fontWeight:700,marginBottom:11}}>{t.timeLimitTitle}</div>
          <div style={{display:"flex",gap:8}}>
            {[12,24,48,72].map(h=>(
              <button key={h} onClick={()=>setHrs(h)}
                style={{flex:1,padding:"12px 0",borderRadius:12,fontFamily:FF,fontWeight:600,fontSize:14,
                  cursor:"pointer",border:`2px solid ${hrs===h?C.green:C.border}`,
                  background:hrs===h?C.greenBg:"#fff",color:hrs===h?C.green:C.mid,transition:"all 0.2s"}}>
                {h}{t.hrs}
              </button>
            ))}
          </div>
        </Card>
        <div style={{background:`linear-gradient(135deg,${C.saffron}10,${C.gold}08)`,
          border:`1.5px solid ${C.saffron}30`,borderRadius:16,padding:16,marginBottom:18}}>
          <div style={{fontSize:14,fontWeight:700,marginBottom:9}}>{t.summaryTitle}</div>
          {[[t.aloneLabel,`₹${p.tiers[0].p}`],[`${t.groupLabel} (${size})`,`₹${gp}`],[t.savingsLabel,`₹${save} 🎉`]].map(([k,v])=>(
            <div key={k} style={{display:"flex",justifyContent:"space-between",marginBottom:7}}>
              <span style={{fontSize:14,color:C.mid}}>{k}</span>
              <span style={{fontSize:14,fontWeight:700,color:k===t.savingsLabel?C.green:C.text}}>{v}</span>
            </div>
          ))}
        </div>
        <Btn onClick={create}>{t.createBtn}</Btn>
      </div>
    </Screen>
  );
};

// ── JOIN GROUP ────────────────────────────────────────────────────
const JoinGroup = ({ctx,l,setS,setCtx,addCoins,updateGroup,toast,userName,setLang}) => {
  const t=S[l]; const p=ctx?.p;
  const [joined,setJoined]=useState(false);
  const [share,setShare]=useState(false);
  if(!p) return null;
  const {n,max,mins}=p.group;
  const gp=priceFor(p.tiers,max), newN=Math.min(n+1,max), save=p.tiers[0].p-gp;
  const link=`induo.app/join/${p.id}`;
  const doJoin=()=>{updateGroup(p.id,newN);addCoins(5);toast(t.t_joined);setJoined(true);setCtx({...ctx,p:{...p,group:{...p.group,n:newN}}});};
  if(joined) return (
    <Screen>
      <NavBar title={t.congratsTitle} right={<LangToggle l={l} setLang={setLang}/>}/>
      <div style={{padding:20,textAlign:"center"}}>
        <div style={{fontSize:80,marginBottom:10}}>🎊</div>
        <div style={{fontSize:23,fontWeight:900,color:C.green,marginBottom:5}}>{t.congratsTitle} {userName}!</div>
        <div style={{fontSize:15,color:C.mid,marginBottom:4}}>{t.congratsSub}</div>
        <div style={{fontSize:28,fontWeight:900,color:C.saffron,marginBottom:18}}>₹{save} {t.savedSuffix}</div>
        <Card style={{marginBottom:16}}><GroupBar n={newN} max={max} l={l} t={t}/>{newN<max&&<div style={{marginTop:10,fontSize:13,color:C.mid}}>{max-newN} {t.moreNeeded}</div>}</Card>
        <Btn onClick={()=>setShare(true)}>{t.inviteEarnBtn}</Btn>
        <div style={{marginTop:10}}><Btn v="outline" onClick={()=>setS("payment")}>{t.payNowBtn}</Btn></div>
        <div style={{marginTop:10}}><Btn v="ghost" onClick={()=>setS("home")}>{l==="en"?"🏠 Home":"🏠 होम"}</Btn></div>
      </div>
      {share&&<ShareSheet t={t} link={link} onClose={()=>setShare(false)}
        onWA={()=>{addCoins(20);toast(t.t_waShare);setShare(false);}}
        onSMS={()=>{addCoins(10);toast(t.t_smsShare);setShare(false);}}/>}
    </Screen>
  );
  return (
    <Screen>
      <NavBar title={l==="en"?"Join Group":"ग्रुप में जुड़ो"} onBack={Object.assign(()=>setS("product"),{label:l==="en"?"← Back":"← वापस"})} right={<LangToggle l={l} setLang={setLang}/>}/>
      <div style={{padding:16}}>
        <div style={{background:`linear-gradient(135deg,${C.saffron},${C.saffronD})`,borderRadius:20,padding:24,color:"#fff",textAlign:"center",marginBottom:16}}>
          <div style={{fontSize:64,marginBottom:8}}>{p.img}</div>
          <div style={{fontSize:17,fontWeight:800,marginBottom:4}}>{l==="en"?p.en:p.hi}</div>
          <div style={{fontSize:30,fontWeight:900,marginBottom:4}}>₹{gp}</div>
          <div style={{fontSize:14,opacity:0.75,textDecoration:"line-through"}}>₹{p.tiers[0].p} ({t.alone})</div>
          <div style={{fontSize:16,fontWeight:700,marginTop:6,color:C.goldL}}>💰 ₹{save} {l==="en"?"saved!":"बचत!"}</div>
        </div>
        <Card style={{marginBottom:14}}>
          <div style={{fontSize:15,fontWeight:700,marginBottom:11}}>{t.groupStatusTitle}</div>
          <GroupBar n={n} max={max} l={l} t={t}/>
          <div style={{background:"#FFF3E0",borderRadius:10,padding:"10px 12px",marginTop:12,fontSize:13,color:C.saffronD,fontWeight:600}}>
            ⏰ {fmtTime(mins,l)} {t.hurryLabel}
          </div>
        </Card>
        <Card style={{marginBottom:16}}>
          <div style={{fontSize:14,fontWeight:700,marginBottom:9}}>{n} {t.alreadyJoined}</div>
          <div style={{display:"flex"}}>
            {Array.from({length:Math.min(n,7)}).map((_,i)=>(
              <div key={i} style={{width:34,height:34,borderRadius:"50%",background:`hsl(${i*42+15},62%,58%)`,border:"2.5px solid #fff",marginLeft:i>0?-9:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13}}>👤</div>
            ))}
            {n>7&&<div style={{width:34,height:34,borderRadius:"50%",background:C.border,border:"2.5px solid #fff",marginLeft:-9,display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:700,color:C.mid}}>+{n-7}</div>}
          </div>
        </Card>
        <Btn onClick={doJoin}>{t.joinBtn} ₹{gp}</Btn>
      </div>
    </Screen>
  );
};

// ── PAYMENT ───────────────────────────────────────────────────────
const Payment = ({ctx,l,setS,addOrder,addCoins,toast,setLang}) => {
  const t=S[l]; const p=ctx?.p;
  const [method,setMethod]=useState(null);
  const [done,setDone]=useState(false);
  const [commodity,setCommodity]=useState(l==="en"?"Wheat":"गेहूं");
  const [kg,setKg]=useState(5);
  const [upi,setUpi]=useState("");
  const grains = l==="en"?["Wheat","Rice","Corn","Jowar"]:["गेहूं","चावल","मक्का","ज्वार"];
  const grainRates = {Wheat:22,Rice:40,Corn:18,Jowar:25,गेहूं:22,चावल:40,मक्का:18,ज्वार:25};
  const gp=p?(ctx.solo?p.tiers[0].p:priceFor(p.tiers,p.group.max)):0;
  const PAY=[
    {id:"upi",   icon:"📱",label:t.upiLabel,     sub:t.upiSub,     color:C.green},
    {id:"cash",  icon:"💵",label:t.cashLabel,    sub:t.cashSub,    color:C.saffron},
    {id:"commodity",icon:"🌾",label:t.commodityLabel,sub:t.commoditySub,color:C.wheat},
    {id:"credit",icon:"🤝",label:t.creditLabel,  sub:t.creditSub,  color:C.purple},
  ];
  const pay=()=>{
    if(method==="upi"&&!upi.trim()){toast(l==="en"?"⚠️ Enter UPI ID":"⚠️ UPI ID डालो");return;}
    addCoins(15);
    if(p) addOrder({id:`#IND-${Math.floor(Math.random()*9000+1000)}`,prod:`${p.img} ${l==="en"?p.en:p.hi}`,sc:1,amt:`₹${gp}`,date:l==="en"?"Today":"आज",pay:method==="commodity"?`🌾 ${commodity} ${kg}kg`:method==="credit"?(l==="en"?"Crop Credit":"उधार"):method==="cash"?(l==="en"?"Cash":"कैश"):"UPI",stepsHi:["ऑर्डर मिला","पैक हो रहा","रास्ते में","पहुंच गया"],stepsEn:["Ordered","Packing","On the Way","Delivered"]});
    toast(t.t_ordered);setDone(true);
  };
  if(done) return (
    <Screen>
      <NavBar title={method==="credit"?t.creditDoneTitle:t.orderDoneTitle} right={<LangToggle l={l} setLang={setLang}/>}/>
      <div style={{padding:20,textAlign:"center"}}>
        <div style={{fontSize:80,marginBottom:12}}>{method==="upi"?"✅":method==="cash"?"🤝":method==="commodity"?"🌾":"📝"}</div>
        <div style={{fontSize:22,fontWeight:900,color:C.green,marginBottom:6}}>{method==="credit"?t.creditDoneTitle:t.orderDoneTitle}</div>
        <div style={{fontSize:15,color:C.mid,marginBottom:20}}>₹{gp}</div>
        {method==="commodity"&&<Card style={{marginBottom:16,textAlign:"left",background:C.wheatBg,border:`1.5px solid ${C.wheat}`}}>
          <div style={{fontWeight:700,marginBottom:8}}>{t.grainDetailTitle}</div>
          <div style={{fontSize:14,color:C.mid}}>{t.grainLabel} <b>{commodity}</b> · {kg} {t.kgLabel}</div>
          <div style={{fontSize:14,color:C.mid,marginTop:6}}>{t.agentComeLabel}</div>
        </Card>}
        {method==="credit"&&<Card style={{marginBottom:16,textAlign:"left",background:C.purpleBg,border:`1.5px solid ${C.purple}`}}>
          <div style={{fontWeight:700,marginBottom:8,color:C.purple}}>{t.creditDetailTitle}</div>
          <div style={{fontSize:14}}>₹{gp} · {t.creditIntVal} · {t.creditTimeVal}</div>
        </Card>}
        {method==="cash"&&<Card style={{marginBottom:16,textAlign:"left",background:C.greenBg,border:`1.5px solid ${C.green}44`}}>
          <div style={{fontWeight:700,marginBottom:6,color:C.green}}>{t.cashDetailTitle}</div>
          <div style={{fontSize:14}}>{l==="en"?`Agent will collect ₹${gp} on delivery.`:`एजेंट डिलीवरी पर ₹${gp} लेंगे।`}</div>
        </Card>}
        <Btn onClick={()=>setS("orders")}>{t.trackOrderBtn}</Btn>
        <div style={{marginTop:10}}><Btn v="ghost" onClick={()=>setS("home")}>{t.goHomeBtnFull}</Btn></div>
      </div>
    </Screen>
  );
  return (
    <Screen>
      <NavBar title={t.payTitle} onBack={Object.assign(()=>setS(ctx?.solo?"product":"joinGroup"),{label:l==="en"?"← Back":"← वापस"})} right={<LangToggle l={l} setLang={setLang}/>}/>
      <div style={{padding:16}}>
        {p&&<Card style={{display:"flex",gap:12,alignItems:"center",marginBottom:16}}>
          <span style={{fontSize:36}}>{p.img}</span>
          <div style={{flex:1}}><div style={{fontWeight:700,fontSize:15}}>{l==="en"?p.en:p.hi}</div>
            <div style={{fontSize:12,color:C.light}}>{p.seller}</div></div>
          <div style={{textAlign:"right"}}><div style={{fontSize:22,fontWeight:900,color:C.saffron}}>₹{gp}</div>
            <div style={{fontSize:11,color:C.light}}>{ctx?.solo?t.soloTag:t.groupTag}</div></div>
        </Card>}
        <div style={{fontSize:15,fontWeight:700,marginBottom:11}}>{t.payMethodTitle}</div>
        <div style={{display:"flex",flexDirection:"column",gap:9}}>
          {PAY.map(m=>(
            <div key={m.id} onClick={()=>setMethod(m.id)}
              style={{background:method===m.id?m.color+"14":"#fff",border:`2px solid ${method===m.id?m.color:C.border}`,borderRadius:14,padding:"14px 15px",display:"flex",alignItems:"center",gap:13,cursor:"pointer",transition:"all 0.18s"}}>
              <span style={{fontSize:26}}>{m.icon}</span>
              <div style={{flex:1}}><div style={{fontWeight:700,fontSize:15}}>{m.label}</div><div style={{fontSize:12,color:C.light}}>{m.sub}</div></div>
              <div style={{width:22,height:22,borderRadius:"50%",flexShrink:0,border:`2.5px solid ${method===m.id?m.color:C.border}`,background:method===m.id?m.color:"transparent",display:"flex",alignItems:"center",justifyContent:"center"}}>
                {method===m.id&&<span style={{color:"#fff",fontSize:13,fontWeight:900}}>✓</span>}
              </div>
            </div>
          ))}
        </div>
        {method==="upi"&&<Card style={{marginTop:13,border:`1.5px solid ${C.green}`}}>
          <div style={{fontSize:14,fontWeight:700,marginBottom:9}}>{t.upiInputTitle}</div>
          <input value={upi} onChange={e=>setUpi(e.target.value)} placeholder={t.upiPH}
            style={{width:"100%",padding:"13px 14px",borderRadius:10,border:`1.5px solid ${C.border}`,fontSize:15,fontFamily:FF,outline:"none",boxSizing:"border-box"}}/>
          <div style={{fontSize:11,color:C.light,marginTop:6}}>{t.upiHint}</div>
        </Card>}
        {method==="commodity"&&<Card style={{marginTop:13,border:`1.5px solid ${C.wheat}`}}>
          <div style={{fontSize:14,fontWeight:700,marginBottom:10}}>{t.grainTitle}</div>
          <div style={{display:"flex",gap:7,marginBottom:13}}>
            {grains.map(g=>(
              <button key={g} onClick={()=>setCommodity(g)}
                style={{flex:1,padding:"10px 0",borderRadius:9,border:"none",fontFamily:FF,background:commodity===g?C.wheat:C.border,fontWeight:600,fontSize:12,color:commodity===g?"#fff":C.mid,cursor:"pointer",transition:"all 0.2s"}}>{g}</button>
            ))}
          </div>
          <div style={{fontSize:14,fontWeight:700,marginBottom:8}}>
            {t.grainQty} <span style={{color:C.wheat}}>{kg} {t.kgLabel}</span>
            <span style={{fontSize:12,color:C.light,marginLeft:8}}>{t.approxLabel}₹{Math.round(kg*(grainRates[commodity]||22))}</span>
          </div>
          <input type="range" min={1} max={50} value={kg} onChange={e=>setKg(Number(e.target.value))} style={{width:"100%",accentColor:C.wheat}}/>
          <div style={{fontSize:11,color:C.mid,marginTop:7}}>{t.agentCollect}</div>
        </Card>}
        {method==="credit"&&<Card style={{marginTop:13,border:`1.5px solid ${C.purple}`}}>
          <div style={{fontSize:14,fontWeight:700,marginBottom:9,color:C.purple}}>{t.creditTitle}</div>
          {[[t.creditAmt,`₹${gp}`],[t.creditInt,t.creditIntVal],[t.creditTime,t.creditTimeVal],[t.creditGuarantee,t.creditGuarVal]].map(([k,v])=>(
            <div key={k} style={{display:"flex",justifyContent:"space-between",marginBottom:7,fontSize:14}}><span style={{color:C.mid}}>{k}</span><span style={{fontWeight:700}}>{v}</span></div>
          ))}
        </Card>}
        <div style={{marginTop:18}}>
          <Btn onClick={pay} disabled={!method}
            style={{background:!method?C.light:method==="commodity"?C.wheat:method==="credit"?C.purple:method==="cash"?C.saffron:C.green}}>
            {method?`✅ ${PAY.find(m=>m.id===method)?.label} ${t.payBtnLabel} ₹${gp}`:t.chooseFirstLabel}
          </Btn>
        </div>
      </div>
    </Screen>
  );
};

// ── AGENT DASHBOARD ───────────────────────────────────────────────
const Agent = ({tasks,setTasks,l,toast,setLang}) => {
  const t=S[l];
  const [tab,setTab]=useState("pending");
  const pending=tasks.filter(x=>!x.done), done=tasks.filter(x=>x.done);
  const shown=tab==="pending"?pending:done;
  const earnings=done.length*60;
  return (
    <Screen>
      <NavBar title={t.agentDashTitle} right={<div style={{display:"flex",gap:6,alignItems:"center"}}><Badge color="#fff" bg="rgba(255,255,255,0.2)">Ramesh ⭐4.8</Badge><LangToggle l={l} setLang={setLang}/></div>}/>
      <div style={{padding:"16px 16px 0"}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:14}}>
          {[[`${pending.length}`,t.statPending,"📋",C.saffron],[`₹${earnings}`,t.statEarning,"💰",C.green],["4.8⭐",t.statRating,"🏆",C.gold]].map(([v,lb,ic,c])=>(
            <Card key={lb} style={{textAlign:"center",padding:"12px 6px"}}>
              <div style={{fontSize:22}}>{ic}</div><div style={{fontSize:18,fontWeight:800,color:c}}>{v}</div>
              <div style={{fontSize:10,color:C.light}}>{lb}</div>
            </Card>
          ))}
        </div>
        <Card style={{marginBottom:14,background:C.wheatBg,border:`1.5px solid ${C.wheat}55`}}>
          <div style={{fontSize:13,fontWeight:700,marginBottom:8}}>{t.grainRatesTitle}</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:7}}>
            {[["🌾",l==="en"?"Wheat":"गेहूं","₹22/kg","▲"],["🍚",l==="en"?"Rice":"चावल","₹40/kg","▲"],["🌽",l==="en"?"Corn":"मक्का","₹18/kg","▼"],["🌻",l==="en"?"Jowar":"ज्वार","₹25/kg","━"]].map(([em,n,v,tr])=>(
              <div key={n} style={{display:"flex",justifyContent:"space-between",fontSize:13}}>
                <span>{em} {n}</span><span style={{fontWeight:700}}>{v}<span style={{fontSize:10,marginLeft:3,color:tr==="▲"?C.green:tr==="▼"?C.red:C.light}}>{tr}</span></span>
              </div>
            ))}
          </div>
        </Card>
        <div style={{display:"flex",gap:8,marginBottom:13}}>
          {["pending","done"].map(tb=>(
            <button key={tb} onClick={()=>setTab(tb)}
              style={{flex:1,padding:"10px 0",borderRadius:10,border:"none",fontFamily:FF,
                background:tab===tb?C.saffron:C.border,color:tab===tb?"#fff":C.mid,fontWeight:700,fontSize:14,cursor:"pointer"}}>
              {tb==="pending"?`${t.pendingTab} (${pending.length})`:`${t.doneTab} (${done.length})`}
            </button>
          ))}
        </div>
        {shown.length===0&&<div style={{textAlign:"center",padding:"32px 0",color:C.light}}>
          <div style={{fontSize:44}}>{tab==="pending"?"🎉":"📋"}</div>
          <div style={{marginTop:8,fontSize:14}}>{tab==="pending"?t.allDoneMsg:t.noWorkMsg}</div>
        </div>}
        {shown.map(task=>(
          <Card key={task.id} style={{marginBottom:10}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
              <div><div style={{fontWeight:700,fontSize:15}}>{l==="en"?task.en:task.hi}</div>
                <div style={{fontSize:12,color:C.light}}>📍 {task.village}</div></div>
              <div style={{textAlign:"right"}}><div style={{fontWeight:800,color:C.green,fontSize:15}}>{task.amt}</div>
                {task.urgent&&<Badge color={C.red}>{t.urgentLabel}</Badge>}</div>
            </div>
            <div style={{fontSize:13,color:C.mid,marginBottom:task.done?0:10}}>{task.prod} · {task.task}</div>
            {!task.done&&<div style={{display:"flex",gap:8}}>
              <button onClick={()=>toast(t.t_call)}
                style={{flex:1,padding:"10px 0",borderRadius:10,fontFamily:FF,fontWeight:700,fontSize:13,cursor:"pointer",background:C.greenBg,border:`1.5px solid ${C.green}`,color:C.green}}>{t.callBtnLabel}</button>
              <button onClick={()=>{setTasks(ts=>ts.map(x=>x.id===task.id?{...x,done:true}:x));toast(t.t_taskDone);}}
                style={{flex:1,padding:"10px 0",borderRadius:10,fontFamily:FF,fontWeight:700,fontSize:13,cursor:"pointer",background:C.saffron,border:"none",color:"#fff"}}>{t.markDoneLabel}</button>
            </div>}
            {task.done&&<div style={{background:C.greenBg,borderRadius:8,padding:"6px 10px",fontSize:13,color:C.green,fontWeight:600,textAlign:"center"}}>{t.taskDoneLabel}</div>}
          </Card>
        ))}
      </div>
    </Screen>
  );
};

// ── ORDERS ────────────────────────────────────────────────────────
const OrdersScreen = ({orders,setOrders,l,setS,toast,setLang}) => {
  const t=S[l];
  return (
    <Screen>
      <NavBar title={t.ordersTitle} right={<LangToggle l={l} setLang={setLang}/>}/>
      <div style={{padding:16}}>
        {orders.length===0&&<div style={{textAlign:"center",padding:"50px 20px",color:C.light}}>
          <div style={{fontSize:56}}>📦</div>
          <div style={{fontSize:16,marginTop:10,color:C.mid}}>{t.noOrdersMsg}</div>
          <div style={{marginTop:16}}><Btn onClick={()=>setS("home")}>{t.startShoppingBtn}</Btn></div>
        </div>}
        {orders.map(o=>{
          const steps=l==="en"?o.stepsEn:o.stepsHi;
          return (
            <Card key={o.id} style={{marginBottom:15}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:11}}>
                <div style={{flex:1,paddingRight:8}}><div style={{fontSize:15,fontWeight:700}}>{o.prod}</div>
                  <div style={{fontSize:12,color:C.light,marginTop:2}}>{o.id} · {o.date}</div></div>
                <div style={{textAlign:"right",flexShrink:0}}><div style={{fontWeight:800,fontSize:16}}>{o.amt}</div>
                  <div style={{fontSize:11,color:C.light}}>{o.pay}</div></div>
              </div>
              <div style={{display:"flex",alignItems:"flex-start",marginBottom:11}}>
                {steps.map((s,i)=>(
                  <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center"}}>
                    <div style={{display:"flex",alignItems:"center",width:"100%"}}>
                      {i>0&&<div style={{flex:1,height:3,background:i<=o.sc?C.saffron:C.border,transition:"background 0.4s"}}/>}
                      <div style={{width:24,height:24,borderRadius:"50%",flexShrink:0,
                        background:i<o.sc?C.green:i===o.sc?C.saffron:C.border,
                        display:"flex",alignItems:"center",justifyContent:"center",
                        fontSize:12,color:i<=o.sc?"#fff":C.light,fontWeight:700,transition:"all 0.4s"}}>
                        {i<o.sc?"✓":i===o.sc?"●":""}
                      </div>
                      {i<steps.length-1&&<div style={{flex:1,height:3,background:i<o.sc?C.saffron:C.border,transition:"background 0.4s"}}/>}
                    </div>
                    <div style={{fontSize:9,color:i<=o.sc?C.saffron:C.light,marginTop:4,textAlign:"center",lineHeight:1.3,padding:"0 1px"}}>{s}</div>
                  </div>
                ))}
              </div>
              <div style={{background:o.sc===3?C.greenBg:"#FFF3E0",borderRadius:9,padding:"7px 12px",fontSize:13,fontWeight:600,color:o.sc===3?C.green:C.saffronD,marginBottom:o.sc<3?9:0}}>
                {o.sc===3?t.arrivedLabel:"📍 "+steps[o.sc]}
              </div>
              {o.sc<3&&<button onClick={()=>{setOrders(os=>os.map(x=>x.id===o.id&&x.sc<3?{...x,sc:x.sc+1}:x));toast(t.t_orderUpdated);}}
                style={{width:"100%",padding:"8px 0",background:"transparent",border:`1.5px dashed ${C.border}`,borderRadius:8,fontSize:12,color:C.light,cursor:"pointer",fontFamily:FF,marginTop:2}}>
                {t.nextStepDemo}
              </button>}
            </Card>
          );
        })}
      </div>
    </Screen>
  );
};

// ── INVITE ────────────────────────────────────────────────────────
const Invite = ({l,setS,coins,friends,addCoins,addFriend,toast,userName,setLang}) => {
  const t=S[l];
  const [copied,setCopied]=useState(false);
  const [share,setShare]=useState(false);
  const code=userName.slice(0,3).toUpperCase()+"123";
  const link=`induo.app/ref/${code}`;
  return (
    <Screen>
      <NavBar title={t.inviteTitle} onBack={Object.assign(()=>setS("home"),{label:l==="en"?"← Back":"← वापस"})} right={<LangToggle l={l} setLang={setLang}/>}/>
      <div style={{padding:16}}>
        <div style={{background:`linear-gradient(135deg,${C.saffron},${C.gold})`,borderRadius:20,padding:24,color:"#fff",textAlign:"center",marginBottom:16}}>
          <div style={{fontSize:60,marginBottom:8}}>🎊</div>
          <div style={{fontSize:22,fontWeight:900,marginBottom:4}}>{t.togetherSave}</div>
          <div style={{fontSize:14,opacity:0.9}}>{t.inviteTagline}</div>
        </div>
        <Card style={{marginBottom:14}}>
          <div style={{fontSize:15,fontWeight:700,marginBottom:12}}>{t.achieveTitle}</div>
          <div style={{display:"flex",gap:10}}>
            {[[`${coins}🪙`,t.coinsStat],[`₹${Math.floor(coins/2)}`,t.savingsStat],[`${friends}`,t.friendsStat]].map(([v,lb])=>(
              <div key={lb} style={{flex:1,textAlign:"center",background:C.goldL,borderRadius:12,padding:"12px 6px"}}>
                <div style={{fontSize:20,fontWeight:900,color:C.goldD}}>{v}</div>
                <div style={{fontSize:11,color:C.mid}}>{lb}</div>
              </div>
            ))}
          </div>
        </Card>
        <Card style={{marginBottom:12,textAlign:"center"}}>
          <div style={{fontSize:13,fontWeight:700,marginBottom:6}}>{t.referCodeTitle}</div>
          <div style={{fontSize:32,fontWeight:900,letterSpacing:5,color:C.saffron,padding:"6px 0"}}>{code}</div>
          <div style={{fontSize:11,color:C.mid}}>{t.referHint}</div>
        </Card>
        <Card style={{marginBottom:12}}>
          <div style={{fontSize:13,fontWeight:700,marginBottom:9}}>{t.shareLinkTitle}</div>
          <div style={{background:C.bg,borderRadius:10,padding:"10px 12px",display:"flex",justifyContent:"space-between",alignItems:"center",border:`1.5px dashed ${C.saffron}`,marginBottom:11}}>
            <span style={{fontSize:12,color:C.mid,flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{link}</span>
            <button onClick={()=>{setCopied(true);toast(t.t_copied);setTimeout(()=>setCopied(false),2200);}}
              style={{background:copied?C.green:C.saffron,color:"#fff",border:"none",borderRadius:8,padding:"6px 12px",fontSize:12,cursor:"pointer",fontWeight:600,fontFamily:FF,marginLeft:8,flexShrink:0}}>
              {copied?t.copiedBtnLabel:t.copyBtnLabel}
            </button>
          </div>
          <Btn onClick={()=>setShare(true)}>{t.shareNowBtn}</Btn>
        </Card>
        <Card style={{marginBottom:16,border:`1.5px dashed ${C.green}`,background:C.greenBg}}>
          <div style={{fontSize:13,fontWeight:700,marginBottom:4,color:C.green}}>{t.demoTitle}</div>
          <div style={{fontSize:12,color:C.mid,marginBottom:10}}>{t.demoSubtitle}</div>
          <Btn v="outline" onClick={()=>{addFriend();addCoins(20);toast(t.t_friendJoined);}}>{t.demoFriendBtn}</Btn>
        </Card>
        <div style={{fontSize:14,fontWeight:700,marginBottom:10}}>{t.howTitle}</div>
        {[t.step1,t.step2,t.step3,t.step4].map((s,i)=>(
          <div key={i} style={{display:"flex",gap:12,marginBottom:10,alignItems:"center"}}>
            <span style={{fontSize:22}}>{["1️⃣","2️⃣","3️⃣","4️⃣"][i]}</span>
            <span style={{fontSize:14,color:C.mid}}>{s}</span>
          </div>
        ))}
      </div>
      {share&&<ShareSheet t={t} link={link} onClose={()=>setShare(false)}
        onWA={()=>{addCoins(20);addFriend();toast(t.t_waShare);setShare(false);}}
        onSMS={()=>{addCoins(10);toast(t.t_smsShare);setShare(false);}}/>}
    </Screen>
  );
};

// ── GROUPS LIST ───────────────────────────────────────────────────
const GroupsList = ({products,l,setS,setProd,setCtx,setLang}) => {
  const t=S[l];
  return (
    <Screen>
      <NavBar title={l==="en"?"👥 Live Groups":"👥 चल रहे ग्रुप"} right={<LangToggle l={l} setLang={setLang}/>}/>
      <div style={{padding:16}}>
        <div style={{fontSize:13,color:C.mid,marginBottom:12}}>
          {l==="en"?"Join a group — buy together, save together!":"जुड़ो और बचाओ — ग्रुप में ताकत है!"}
        </div>
        {products.map(p=>{
          const gp=priceFor(p.tiers,p.group.max), save=p.tiers[0].p-gp;
          return (
            <Card key={p.id} style={{marginBottom:12}}>
              <div style={{display:"flex",gap:12,marginBottom:10}}>
                <span style={{fontSize:40,flexShrink:0}}>{p.img}</span>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontWeight:700,fontSize:14,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{l==="en"?p.en:p.hi}</div>
                  <div style={{fontSize:11,color:C.light}}>{p.seller}</div>
                  <div style={{marginTop:4,display:"flex",alignItems:"center",gap:7}}>
                    <span style={{fontSize:19,fontWeight:900,color:C.green}}>₹{gp}</span>
                    <span style={{fontSize:11,textDecoration:"line-through",color:C.light}}>₹{p.tiers[0].p}</span>
                    <Badge color={C.green}>₹{save} {l==="en"?"off":"बचत"}</Badge>
                  </div>
                </div>
                <div style={{background:"#FFF3E0",color:C.saffron,borderRadius:8,padding:"4px 8px",fontSize:11,fontWeight:600,height:"fit-content",flexShrink:0}}>
                  ⏰ {fmtTime(p.group.mins,l)}
                </div>
              </div>
              <GroupBar n={p.group.n} max={p.group.max} l={l} t={t}/>
              <div style={{marginTop:10}}>
                <Btn sz="md" onClick={()=>{setProd(p);setCtx({p});setS("joinGroup");}}>
                  {t.joinGroupBtn}
                </Btn>
              </div>
            </Card>
          );
        })}
      </div>
    </Screen>
  );
};

// ── PROFILE ───────────────────────────────────────────────────────
const ProfileScreen = ({coins,orders,friends,userName,village,l,setLang}) => {
  const t=S[l];
  const [open,setOpen]=useState(null);
  const items=[
    {i:"🌾",title:t.agentTitle,sub:t.agentVal,detail:t.agentDetail},
    {i:"💳",title:t.payMethodsTitle,sub:t.payMethodsVal,detail:t.payMethodsDetail},
    {i:"📍",title:t.addressTitle,sub:village,detail:village},
    {i:"🌐",title:t.langTitle,sub:t.langVal,detail:t.langDetail},
    {i:"🔔",title:t.notifTitle,sub:t.notifVal,detail:t.notifDetail},
    {i:"❓",title:t.helpTitle,sub:t.helpVal,detail:t.helpDetail},
  ];
  return (
    <Screen>
      <NavBar title={t.profileTitle} right={<LangToggle l={l} setLang={setLang}/>}/>
      <div style={{padding:16}}>
        <Card style={{textAlign:"center",marginBottom:16,background:`linear-gradient(160deg,${C.goldL},#fff)`}}>
          <div style={{width:82,height:82,borderRadius:"50%",background:`linear-gradient(135deg,${C.saffron},${C.gold})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:36,margin:"0 auto 12px",boxShadow:`0 6px 20px ${C.saffron}44`}}>👤</div>
          <div style={{fontSize:21,fontWeight:800}}>{userName}</div>
          <div style={{fontSize:13,color:C.mid}}>📍 {village}</div>
          <div style={{display:"flex",justifyContent:"center",gap:22,marginTop:14}}>
            {[[`${orders.length+2}`,t.ordersLabel],[`${friends}`,t.friendsLabel],[`${coins}🪙`,t.coinsStat]].map(([v,lb])=>(
              <div key={lb} style={{textAlign:"center"}}>
                <div style={{fontSize:19,fontWeight:800,color:C.saffron}}>{v}</div>
                <div style={{fontSize:11,color:C.light}}>{lb}</div>
              </div>
            ))}
          </div>
          <div style={{marginTop:14,background:"rgba(255,107,0,0.08)",borderRadius:10,padding:"10px 12px"}}>
            <div style={{fontSize:12,color:C.saffronD,marginBottom:5,fontWeight:600}}>
              {t.nextRewardTitle} {Math.max(0,200-coins)} {t.moreCoinsLabel}
            </div>
            <div style={{background:"#EDE8E2",borderRadius:99,height:8,overflow:"hidden"}}>
              <div style={{width:`${Math.min((coins/200)*100,100)}%`,height:"100%",background:`linear-gradient(90deg,${C.saffron},${C.gold})`,borderRadius:99}}/>
            </div>
          </div>
        </Card>
        {items.map((item,i)=>(
          <div key={item.title}>
            <Card onClick={()=>setOpen(open===i?null:i)} style={{marginBottom:open===i?0:10,borderRadius:open===i?"16px 16px 0 0":16,cursor:"pointer"}}>
              <div style={{display:"flex",alignItems:"center",gap:14}}>
                <span style={{fontSize:24}}>{item.i}</span>
                <div style={{flex:1}}><div style={{fontWeight:600}}>{item.title}</div><div style={{fontSize:12,color:C.light}}>{item.sub}</div></div>
                <span style={{color:C.light,fontSize:17,transition:"transform 0.2s",transform:open===i?"rotate(90deg)":"none"}}>›</span>
              </div>
            </Card>
            {open===i&&<div style={{background:"#F6F0E8",borderRadius:"0 0 16px 16px",padding:"12px 16px",marginBottom:10,fontSize:13,color:C.mid,lineHeight:1.6,border:`1px solid ${C.border}`,borderTop:"none"}}>{item.detail}</div>}
          </div>
        ))}
      </div>
    </Screen>
  );
};

// ── MAIN APP ──────────────────────────────────────────────────────
export default function InduoApp() {
  const [screen,   setScreen]  = useState("onboarding");
  const [lang,     setLang]    = useState("hi");
  const [prod,     setProd]    = useState(null);
  const [ctx,      setCtx]     = useState(null);
  const [search,   setSearch]  = useState("");
  const [coins,    setCoins]   = useState(120);
  const [friends,  setFriends] = useState(6);
  const [products, setProducts]= useState(INIT_PRODUCTS);
  const [tasks,    setTasks]   = useState(INIT_TASKS);
  const [orders,   setOrders]  = useState(INIT_ORDERS);
  const [userName, setUserName]= useState("Ramesh");
  const [village,  setVillage] = useState("Dhangaon");
  const [toast,    setToast]   = useState(null);
  const [coinPop,  setCoinPop] = useState(null);
  const [showYC,   setShowYC]  = useState(false);

  const addCoins  = n => { setCoins(c=>c+n); setCoinPop(n); };
  const showToast = m => setToast(m);
  const addOrder  = o => setOrders(os=>[o,...os]);
  const addFriend = ()=> setFriends(f=>f+1);
  const updateGroup=(id,n)=>setProducts(ps=>ps.map(p=>p.id===id?{...p,group:{...p.group,n}}:p));

  useEffect(()=>{
    if(ctx?.p){const up=products.find(p=>p.id===ctx.p.id);if(up)setCtx(c=>({...c,p:up}));}
  },[products]);

  const NAV_TAB={home:"home",product:"home",startGroup:"groups",joinGroup:"groups",groups:"groups",payment:"orders",orders:"orders",agent:"agent",invite:"home",profile:"profile"};
  const go = s => { setSearch(""); setScreen(s); };

  if(screen==="onboarding") return (
    <>
      <style>{CSS}</style>
      <div style={{display:"flex",justifyContent:"center",background:"#C9B89A",minHeight:"100vh"}}>
        <div style={{width:"100%",maxWidth:430,background:C.bg,minHeight:"100vh",boxShadow:"0 0 50px rgba(0,0,0,0.25)",overflow:"hidden"}}>
          <Onboarding onDone={(n,v,l)=>{setUserName(n);setVillage(v);setLang(l);setScreen("home");setShowYC(true);}}/>
        </div>
      </div>
    </>
  );

  const SCREENS = {
    home:       <Home products={products} coins={coins} userName={userName} village={village} l={lang} setS={setScreen} setProd={setProd} search={search} setSearch={setSearch} showYC={()=>setShowYC(true)} setLang={setLang}/>,
    product:    <ProductDetail p={prod} l={lang} setS={setScreen} setCtx={setCtx} setLang={setLang}/>,
    startGroup: <StartGroup ctx={ctx} l={lang} setS={setScreen} addCoins={addCoins} toast={showToast} setProducts={setProducts} setLang={setLang}/>,
    joinGroup:  <JoinGroup ctx={ctx} l={lang} setS={setScreen} setCtx={setCtx} addCoins={addCoins} updateGroup={updateGroup} toast={showToast} userName={userName} setLang={setLang}/>,
    payment:    <Payment ctx={ctx} l={lang} setS={setScreen} addOrder={addOrder} addCoins={addCoins} toast={showToast} setLang={setLang}/>,
    agent:      <Agent tasks={tasks} setTasks={setTasks} l={lang} toast={showToast} setLang={setLang}/>,
    orders:     <OrdersScreen orders={orders} setOrders={setOrders} l={lang} setS={setScreen} toast={showToast} setLang={setLang}/>,
    invite:     <Invite l={lang} setS={setScreen} coins={coins} friends={friends} addCoins={addCoins} addFriend={addFriend} toast={showToast} userName={userName} setLang={setLang}/>,
    groups:     <GroupsList products={products} l={lang} setS={setScreen} setProd={setProd} setCtx={setCtx} setLang={setLang}/>,
    profile:    <ProfileScreen coins={coins} orders={orders} friends={friends} userName={userName} village={village} l={lang} setLang={setLang}/>,
  };

  return (
    <>
      <style>{CSS}</style>
      {toast   && <Toast msg={toast} onDone={()=>setToast(null)}/>}
      {coinPop && <CoinBurst n={coinPop} onDone={()=>setCoinPop(null)}/>}
      {showYC  && <YCPanel onClose={()=>setShowYC(false)} l={lang}/>}
      <div style={{display:"flex",justifyContent:"center",background:"#C9B89A",minHeight:"100vh"}}>
        <div style={{width:"100%",maxWidth:430,background:C.bg,minHeight:"100vh",position:"relative",boxShadow:"0 0 50px rgba(0,0,0,0.25)"}}>
          <div style={{height:"100vh",overflowY:"auto",overflowX:"hidden"}}>
            {SCREENS[screen]||SCREENS["home"]}
          </div>
          <BottomNav tab={NAV_TAB[screen]||"home"} go={go} l={lang}/>
        </div>
      </div>
    </>
  );
}

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700;900&family=Poppins:wght@400;600;700;800&display=swap');
  *{box-sizing:border-box;} ::-webkit-scrollbar{display:none;}
  @keyframes bounceIn{0%{transform:scale(0.5);opacity:0}70%{transform:scale(1.1)}100%{transform:scale(1);opacity:1}}
  @keyframes toastIn{from{opacity:0;transform:translateX(-50%) translateY(-8px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}
  @keyframes coinBurst{0%{opacity:0;transform:translate(-50%,-50%) scale(0.4)}30%{opacity:1;transform:translate(-50%,-50%) scale(1.2)}70%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(-50%,-70%) scale(0.7)}}
  input,button{font-family:'Noto Sans Devanagari','Poppins','Segoe UI',sans-serif;}
  button:active{opacity:0.82;}
`;
