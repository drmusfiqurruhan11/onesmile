// All UI copy in English + Bangla. Home lines marked (sheet) come from the client-approved copy sheet.
// Treatment/brand names (E.max, Zirconia, Osstem…) stay in English inside Bangla text on purpose.
import type { Lang } from "./i18n";

const en = {
  nav: { services: "Services", about: "About", gallery: "Gallery", reviews: "Reviews", contact: "Contact", story: "Our story & Dr. Ruhan", doctors: "Our doctors", allServices: "All services →", book: "Book appointment", call: "Call", whatsapp: "WhatsApp", open: "Open menu", close: "Close menu", lang: "বাংলা" },
  wa: (topic?: string) => `Hello One Smile, I would like to book an appointment${topic ? ` for ${topic}` : ""}.`,
  hero: { eyebrow: "UTTARA'S FIRST MICROSCOPE DENTIST · SINCE 2015", l1a: "One", l1b: "smile,", l2: "one world.", sub: "Uttara's first microscope dental lounge, working toward a cavity-free Bangladesh.", cta: "Book a private consultation", call: "Call" },
  stamp: "SINCE 2015 · UTTARA'S FIRST MICROSCOPE DENTIST ·",
  doctors: { eyebrow: "OUR DENTISTS", h: "Six dentists. One smile in mind: yours.", all: "Meet all our doctors →", lead: "Lead · Microscope specialist", prev: "Previous", next: "Next" },
  lounge: { eyebrow: "THE LOUNGE", h: "Not a clinic. A lounge.", sub: "Relax first. Treatment second.", gallery: "See the gallery →", spaces: ["Reception lounge", "Microscope suite", "Treatment room", "Sterilisation zone", "Consultation room"], photo: "photo" },
  micro: {
    eyebrow: "MICROSCOPE ROOT CANAL", h1: "We see what others miss.", h2: "Up to 20×.", more: "About microscope root canal →", hintD: "Scroll to zoom in", hintM: "Scroll to zoom",
    layers: ["We save more of your tooth", "No hidden canal left behind", "So the pain doesn't come back"],
    pts: [["Small opening", "Only what's needed. More of your tooth stays."], ["Hidden canal", "Often missed without a microscope. Not here."], ["Main canal", "Found, cleaned and sealed. No infection left inside."], ["Inside the canal", "Clean to the tip, so the tooth stays healthy for years."]],
  },
  services: { title: "Our Services", more: "Learn more →", all: "See all 10 treatment areas",
    list: [
      ["Microscope root canal", "Hidden canals found and sealed under up to 20× magnification."],
      ["Midline diastema correction", "Close the front-teeth gap with a natural, lasting result."],
      ["Dental implants", "Fixed, natural-feeling replacement for missing teeth."],
      ["Laser whitening", "Brighter teeth, safely, in a single visit."],
      ["Cosmetic restoration", "Chipped or worn teeth rebuilt to look like your own."],
      ["Full mouth rehabilitation", "A complete smile, planned step by step."],
    ] },
  reviews: { eyebrow: "PATIENT STORIES", h: "Calm visits. Real results.", more: "Read more patient stories", google: (n: number) => `See all ${n} on Google`, count: (n: number) => `${n} Google reviews`, view: "View on Google →", aria: (n: string) => `Read ${n}'s review on Google`, intro: "Real reviews from our Google page, copied word for word.", allGoogle: (n: number) => `See all ${n} reviews on Google` },
  diastema: { eyebrow: "MIDLINE DIASTEMA CORRECTION", before: "Mind the gap?", beforeSub: "Grey is before. Colour is after. Same smile, gap closed.", after: "We close it, gently.", chips: ["No braces needed", "Natural shade", "Painless"], cta: "Ask about diastema", topic: "diastema correction", more: "Learn more →", hintD: "Move your mouse up & down, or scroll", hintM: "Drag the handle, or scroll", drag: "Drag to compare before and after" },
  why: { eyebrow: "WHY ONE SMILE", h: "Why Uttara chooses One Smile.", cta: "Book a private consultation", points: [["Since 2015", "Uttara's first microscope dentistry"], ["6", "Dentists under one roof"], ["20×", "Magnification for precise treatment"], ["1:1", "Private, unhurried consultations"]] },
  implant: { eyebrow: "DENTAL IMPLANTS", h: "A long-term replacement for missing teeth.", cta: "Ask about implants", topic: "dental implants", more: "Learn more →", hint: "Scroll to look inside",
    shots: [["Dental implant", "A permanent tooth, rooted like a natural one.", ""], ["Crown", "The visible tooth you bite and smile with.", "Looks and bites like a natural tooth. Colour-matched to yours."], ["Abutment", "The abutment connects the crown to the implant.", "The strong link. Keeps the crown steady when you chew."], ["Titanium fixture", "A titanium screw placed in the jawbone.", "Acts like a root. Bonds with your jaw and protects the bone."]] },
  reels: { eyebrow: "WATCH US AT WORK", h: "Straight from the chair.", sub: "Our most-watched videos, with Dr. Ruhan and the team.", all: (n: number) => `Watch all ${n} videos`, follow: "Follow on Facebook", views: (v: string) => `${v} views on Facebook`, title: "One Smile Dental Lounge reel on Facebook" },
  faq: { eyebrow: "FAQ", h: "Questions, answered.", qs: [
    ["Is microscope root canal painful?", "With modern anaesthesia it is usually comfortable. Precision often means fewer visits and less discomfort after."],
    ["Can diastema be closed without braces?", "Many front-teeth gaps can be closed with minimally invasive bonding. Your dentist will advise after examination."],
    ["How long does a dental implant take?", "It depends on bone and healing. We plan every step with you at the consultation."],
    ["Do I need an appointment?", "Yes. Book by phone or WhatsApp so a specialist can give you unhurried time."],
  ] },
  contact: { eyebrow: "VISIT THE LOUNGE", h: "Come see the lounge.", book: "Book on WhatsApp", call: "Call", details: "Directions & details →", mapTitle: "One Smile Dental Lounge on Google Maps", address: "ADDRESS", phone: "PHONE", hours: "HOURS", openMap: "Open in Google Maps →", fb: "Facebook" },
  footer: { slogan1: "One smile, one world.", slogan2: "Cavity free Bangladesh.", about: "Uttara's first microscope dental lounge, since 2015.", services: "Services", clinic: "Clinic", visit: "Visit & call", gallery: "Gallery", reviews: "Reviews", contact: "Contact" },
  page: { home: "Home", ready: "Ready when you are.", readySub: "Book online or call reception. A specialist will give you unhurried time.", bookWa: "Book appointment" },
  svcPage: { eyebrow: "OUR SERVICES", h: "Every treatment, under one roof.", intro: "Ten treatment areas, planned around you. Tap any area to see what is included.", count: (n: number) => `${n} treatments →`, treatment: "TREATMENT", offer: "What we offer", note: "The right treatment is chosen after a clinical check-up. Fees are explained at your consultation.", bookH: "Book a consultation", bookP: (s: string) => `Tell reception you are interested in ${s.toLowerCase()}.`, others: "Other treatments" },
  story: { eyebrow: "OUR STORY", h: "One smile, one world.", intro: "How a dentist in Uttara set out to build a calm, precise dental lounge, and to work toward a cavity-free Bangladesh.", crumb: "Our story", e2: "THE STORY BEHIND ONE SMILE", h2: "Uttara's first microscope dental lounge, since 2015.", placeholder: "[ The founding story goes here: why Dr. Ruhan started One Smile, the first chamber, the move to microscope dentistry, and the cavity-free Bangladesh mission. Waiting for Dr. Ruhan's own words. ]", photo: "[ Dr. Ruhan photo ]", e3: "DR. RUHAN'S JOURNEY", bio: "General dentist with professional training in orthodontics, dental implants and cosmetic dentistry, trained in Korea, India, Thailand, Singapore, Nepal and the USA.", meet: "Meet Dr. Ruhan in person.",
    training: [["Dental Implant", "AIC, Korea"], ["Digital ProTaper Root Canal", "India"], ["Advanced Orthodontic Training", "ICTTRD"], ["Damon Orthodontic System", "Singapore"], ["Dental Laser", "USA"], ["Microscopic Endodontics", "India, Thailand"], ["Minimally Invasive Cosmetic Dentistry", "Nepal"]] },
  docPage: { eyebrow: "OUR DOCTORS", crumb: "Our doctors", journey: "Read Dr. Ruhan's journey →" },
  gallery: { eyebrow: "GALLERY", h: "Inside the lounge.", photos: "Photos", photo: "[ Lounge photo ]", videos: "Videos", sub: (n: number) => `${n} reels from our Facebook page, most-watched first.`, fb: "More on Facebook" },
};

type Copy = typeof en;

const bn: Copy = {
  nav: { services: "সেবাসমূহ", about: "আমাদের সম্পর্কে", gallery: "গ্যালারি", reviews: "রিভিউ", contact: "যোগাযোগ", story: "আমাদের গল্প ও ডা. রুহান", doctors: "আমাদের ডাক্তার", allServices: "সব সেবা →", book: "অ্যাপয়েন্টমেন্ট নিন", call: "কল", whatsapp: "WhatsApp", open: "মেনু খুলুন", close: "মেনু বন্ধ করুন", lang: "English" },
  wa: (topic?: string) => `হ্যালো One Smile, আমি${topic ? ` ${topic}-এর জন্য` : ""} একটি অ্যাপয়েন্টমেন্ট নিতে চাই।`,
  hero: { eyebrow: "উত্তরার প্রথম মাইক্রোস্কোপ ডেন্টিস্ট · ২০১৫ থেকে", l1a: "একটি", l1b: "হাসি,", l2: "একটি পৃথিবী।", sub: "উত্তরার প্রথম মাইক্রোস্কোপ ডেন্টাল লাউঞ্জ, ক্যাভিটিমুক্ত বাংলাদেশের লক্ষ্যে।", cta: "প্রাইভেট কনসালটেশন বুক করুন", call: "কল করুন" },
  stamp: "২০১৫ থেকে · উত্তরার প্রথম মাইক্রোস্কোপ ডেন্টিস্ট ·",
  doctors: { eyebrow: "আমাদের ডেন্টিস্টরা", h: "ছয়জন ডেন্টিস্ট। সবার লক্ষ্য একটাই: আপনার হাসি।", all: "সব ডাক্তারকে দেখুন →", lead: "প্রধান · মাইক্রোস্কোপ বিশেষজ্ঞ", prev: "আগের", next: "পরের" },
  lounge: { eyebrow: "দ্য লাউঞ্জ", h: "ক্লিনিক নয়, লাউঞ্জ।", sub: "আগে রিল্যাক্স, তারপর চিকিৎসা।", gallery: "গ্যালারি দেখুন →", spaces: ["রিসেপশন লাউঞ্জ", "মাইক্রোস্কোপ স্যুট", "ট্রিটমেন্ট রুম", "জীবাণুমুক্তকরণ জোন", "কনসালটেশন রুম"], photo: "ছবি" },
  micro: {
    eyebrow: "মাইক্রোস্কোপিক রুট ক্যানাল", h1: "অন্যরা যা দেখে না, আমরা তা দেখি।", h2: "২০ গুণ পর্যন্ত।", more: "মাইক্রোস্কোপিক রুট ক্যানাল সম্পর্কে →", hintD: "জুম করতে স্ক্রল করুন", hintM: "জুম করতে স্ক্রল করুন",
    layers: ["দাঁতের বেশিরভাগ অংশ রক্ষা পায়", "কোনো লুকানো ক্যানাল বাদ পড়ে না", "যাতে ব্যথা আর ফিরে না আসে"],
    pts: [["ছোট্ট ওপেনিং", "যতটুকু দরকার, ততটুকুই। দাঁতের বেশিরভাগ অংশ থেকে যায়।"], ["লুকানো ক্যানাল", "মাইক্রোস্কোপ ছাড়া প্রায়ই চোখ এড়িয়ে যায়। এখানে নয়।"], ["মূল ক্যানাল", "খুঁজে বের করা, পরিষ্কার ও সিল করা। ভেতরে কোনো ইনফেকশন থাকে না।"], ["ক্যানালের ভেতরে", "একদম শেষ পর্যন্ত পরিষ্কার, তাই দাঁত বহু বছর সুস্থ থাকে।"]],
  },
  services: { title: "আমাদের সেবাসমূহ", more: "আরও জানুন →", all: "১০টি চিকিৎসা বিভাগ দেখুন",
    list: [
      ["মাইক্রোস্কোপিক রুট ক্যানাল", "২০ গুণ পর্যন্ত বড় করে দেখে লুকানো ক্যানাল খুঁজে বের করা ও সিল করা।"],
      ["দাঁতের ফাঁক বন্ধ করা", "সামনের দাঁতের ফাঁক বন্ধ, স্বাভাবিক ও দীর্ঘস্থায়ী ফলাফলে।"],
      ["ডেন্টাল ইমপ্লান্ট", "হারানো দাঁতের জায়গায় স্থায়ী, আসল দাঁতের মতো অনুভূতি।"],
      ["লেজার হোয়াইটেনিং", "নিরাপদে উজ্জ্বল দাঁত, এক সেশনেই।"],
      ["কসমেটিক রেস্টোরেশন", "ভাঙা বা ক্ষয়ে যাওয়া দাঁত আবার গড়ে তোলা, দেখতে আপনার নিজের দাঁতের মতো।"],
      ["ফুল মাউথ রিহ্যাবিলিটেশন", "পুরো হাসি নতুন করে, ধাপে ধাপে পরিকল্পনা করে।"],
    ] },
  reviews: { eyebrow: "রোগীদের অভিজ্ঞতা", h: "নিশ্চিন্ত চিকিৎসা। আসল ফলাফল।", more: "আরও রিভিউ পড়ুন", google: (n) => `Google-এ সব ${toBn(n)}টি রিভিউ দেখুন`, count: (n) => `${toBn(n)}টি Google রিভিউ`, view: "Google-এ দেখুন →", aria: (n) => `Google-এ ${n}-এর রিভিউ পড়ুন`, intro: "আমাদের Google পেজের আসল রিভিউ, হুবহু রোগীদের নিজের ভাষায়।", allGoogle: (n) => `Google-এ সব ${toBn(n)}টি রিভিউ দেখুন` },
  diastema: { eyebrow: "মিডলাইন ডায়াস্টেমা কারেকশন", before: "সামনের দাঁতে ফাঁক?", beforeSub: "ধূসর ছবি আগের, রঙিন ছবি পরের। একই হাসি, শুধু ফাঁকটা নেই।", after: "আমরা আলতো করে বন্ধ করি।", chips: ["ব্রেস লাগে না", "দাঁতের রঙের সাথে মেলানো", "ব্যথাহীন"], cta: "ডায়াস্টেমা নিয়ে জানতে চাই", topic: "ডায়াস্টেমা কারেকশন", more: "আরও জানুন →", hintD: "মাউস ওপর-নিচ করুন, বা স্ক্রল করুন", hintM: "হ্যান্ডেলটি আঙুল দিয়ে টানুন, বা স্ক্রল করুন", drag: "আগে-পরে তুলনা করতে টানুন" },
  why: { eyebrow: "কেন ওয়ান স্মাইল", h: "উত্তরা কেন ওয়ান স্মাইল বেছে নেয়।", cta: "প্রাইভেট কনসালটেশন বুক করুন", points: [["২০১৫ থেকে", "উত্তরার প্রথম মাইক্রোস্কোপ ডেন্টিস্ট্রি"], ["৬", "এক ছাদের নিচে ডেন্টিস্ট"], ["২০×", "নিখুঁত চিকিৎসার জন্য বিবর্ধন"], ["১:১", "প্রাইভেট, তাড়াহুড়োহীন কনসালটেশন"]] },
  implant: { eyebrow: "ডেন্টাল ইমপ্লান্ট", h: "হারানো দাঁতের দীর্ঘমেয়াদি ও নির্ভরযোগ্য সমাধান।", cta: "ইমপ্লান্ট নিয়ে জানতে চাই", topic: "ডেন্টাল ইমপ্লান্ট", more: "আরও জানুন →", hint: "ভেতরটা দেখতে স্ক্রল করুন",
    shots: [["ডেন্টাল ইমপ্লান্ট", "আসল দাঁতের মতোন একটি স্থায়ী দাঁত।", ""], ["ক্রাউন", "যে অংশটা দেখা যায়, যা দিয়ে কামড়ান ও হাসেন।", "দেখতে ও কামড়ে আসল দাঁতের মতো। রং মেলানো আপনার দাঁতের সাথে।"], ["অ্যাবাটমেন্ট", "ক্রাউন আর ইমপ্লান্টকে জোড়া দেয়।", "মজবুত সংযোগ। চিবানোর সময় ক্রাউন স্থির রাখে।"], ["টাইটানিয়াম ফিক্সচার", "চোয়ালের হাড়ে বসানো টাইটানিয়াম স্ক্রু।", "শিকড়ের মতো কাজ করে। চোয়ালের সাথে জুড়ে গিয়ে হাড় রক্ষা করে।"]] },
  reels: { eyebrow: "আমাদের কাজ দেখুন", h: "সরাসরি চেম্বার থেকে।", sub: "আমাদের সবচেয়ে বেশি দেখা ভিডিও, ডা. রুহান ও টিমের সাথে।", all: (n) => `সব ${toBn(n)}টি ভিডিও দেখুন`, follow: "Facebook-এ ফলো করুন", views: (v) => `Facebook-এ ${v} বার দেখা হয়েছে`, title: "Facebook-এ ওয়ান স্মাইল ডেন্টাল লাউঞ্জের রিল" },
  faq: { eyebrow: "প্রশ্নোত্তর", h: "আপনার প্রশ্ন, আমাদের উত্তর।", qs: [
    ["মাইক্রোস্কোপিক রুট ক্যানালে কি ব্যথা হয়?", "আধুনিক অ্যানেস্থেশিয়ায় সাধারণত আরামদায়কভাবেই হয়। নিখুঁত কাজের ফলে অনেক সময় ভিজিটও কম লাগে, পরের অস্বস্তিও কম থাকে।"],
    ["ব্রেস ছাড়া কি ডায়াস্টেমা বন্ধ করা যায়?", "অনেক ক্ষেত্রেই সামনের দাঁতের ফাঁক মিনিমালি ইনভেসিভ বন্ডিং দিয়ে বন্ধ করা যায়। পরীক্ষা করে ডাক্তার পরামর্শ দেবেন।"],
    ["ডেন্টাল ইমপ্লান্টে কত সময় লাগে?", "হাড়ের অবস্থা আর সেরে ওঠার ওপর নির্ভর করে। কনসালটেশনে প্রতিটা ধাপ আপনার সাথে পরিকল্পনা করা হয়।"],
    ["অ্যাপয়েন্টমেন্ট কি লাগবে?", "হ্যাঁ। ফোন বা WhatsApp-এ বুক করুন, যাতে একজন বিশেষজ্ঞ আপনাকে পর্যাপ্ত সময় দিতে পারেন।"],
  ] },
  contact: { eyebrow: "লাউঞ্জে আসুন", h: "একবার এসে লাউঞ্জটা দেখে যান।", book: "WhatsApp-এ বুক করুন", call: "কল করুন", details: "ঠিকানা ও বিস্তারিত →", mapTitle: "Google Maps-এ ওয়ান স্মাইল ডেন্টাল লাউঞ্জ", address: "ঠিকানা", phone: "ফোন", hours: "সময়সূচি", openMap: "Google Maps-এ খুলুন →", fb: "Facebook" },
  footer: { slogan1: "একটি হাসি, একটি পৃথিবী।", slogan2: "ক্যাভিটিমুক্ত বাংলাদেশ।", about: "উত্তরার প্রথম মাইক্রোস্কোপ ডেন্টাল লাউঞ্জ, ২০১৫ থেকে।", services: "সেবাসমূহ", clinic: "ক্লিনিক", visit: "আসুন ও কল করুন", gallery: "গ্যালারি", reviews: "রিভিউ", contact: "যোগাযোগ" },
  page: { home: "হোম", ready: "আপনি প্রস্তুত হলেই আমরা আছি।", readySub: "অনলাইনে বুক করুন বা রিসেপশনে কল করুন। একজন বিশেষজ্ঞ আপনাকে পর্যাপ্ত সময় দেবেন।", bookWa: "অ্যাপয়েন্টমেন্ট নিন" },
  svcPage: { eyebrow: "আমাদের সেবাসমূহ", h: "সব চিকিৎসা, এক ছাদের নিচে।", intro: "দশটি চিকিৎসা বিভাগ, আপনার প্রয়োজন অনুযায়ী পরিকল্পিত। যেকোনো বিভাগে চাপ দিয়ে দেখুন কী কী আছে।", count: (n) => `${toBn(n)}টি চিকিৎসা →`, treatment: "চিকিৎসা", offer: "আমরা যা করি", note: "ক্লিনিক্যাল পরীক্ষার পর সঠিক চিকিৎসা বেছে নেওয়া হয়। খরচ কনসালটেশনে বুঝিয়ে বলা হয়।", bookH: "কনসালটেশন বুক করুন", bookP: (s) => `রিসেপশনে বলুন আপনি ${s} নিয়ে জানতে চান।`, others: "অন্যান্য চিকিৎসা" },
  story: { eyebrow: "আমাদের গল্প", h: "একটি হাসি, একটি পৃথিবী।", intro: "উত্তরার একজন ডেন্টিস্ট কীভাবে একটি শান্ত, নিখুঁত ডেন্টাল লাউঞ্জ গড়ে তুললেন, ক্যাভিটিমুক্ত বাংলাদেশের লক্ষ্যে।", crumb: "আমাদের গল্প", e2: "ওয়ান স্মাইলের পেছনের গল্প", h2: "উত্তরার প্রথম মাইক্রোস্কোপ ডেন্টাল লাউঞ্জ, ২০১৫ থেকে।", placeholder: "[ এখানে বসবে ওয়ান স্মাইলের শুরুর গল্প: ডা. রুহান কেন শুরু করলেন, প্রথম চেম্বার, মাইক্রোস্কোপ ডেন্টিস্ট্রিতে আসা, আর ক্যাভিটিমুক্ত বাংলাদেশের মিশন। ডা. রুহানের নিজের কথার অপেক্ষায়। ]", photo: "[ ডা. রুহানের ছবি ]", e3: "ডা. রুহানের যাত্রা", bio: "অর্থোডন্টিক্স, ডেন্টাল ইমপ্লান্ট ও কসমেটিক ডেন্টিস্ট্রিতে পেশাদার প্রশিক্ষণপ্রাপ্ত জেনারেল ডেন্টিস্ট। প্রশিক্ষণ নিয়েছেন কোরিয়া, ভারত, থাইল্যান্ড, সিঙ্গাপুর, নেপাল ও যুক্তরাষ্ট্রে।", meet: "ডা. রুহানের সাথে সরাসরি দেখা করুন।",
    training: [["ডেন্টাল ইমপ্লান্ট", "AIC, কোরিয়া"], ["ডিজিটাল ProTaper রুট ক্যানাল", "ভারত"], ["অ্যাডভান্সড অর্থোডন্টিক ট্রেনিং", "ICTTRD"], ["Damon অর্থোডন্টিক সিস্টেম", "সিঙ্গাপুর"], ["ডেন্টাল লেজার", "যুক্তরাষ্ট্র"], ["মাইক্রোস্কোপিক এন্ডোডন্টিক্স", "ভারত, থাইল্যান্ড"], ["মিনিমালি ইনভেসিভ কসমেটিক ডেন্টিস্ট্রি", "নেপাল"]] },
  docPage: { eyebrow: "আমাদের ডাক্তার", crumb: "আমাদের ডাক্তার", journey: "ডা. রুহানের যাত্রা পড়ুন →" },
  gallery: { eyebrow: "গ্যালারি", h: "লাউঞ্জের ভেতরে।", photos: "ছবি", photo: "[ লাউঞ্জের ছবি ]", videos: "ভিডিও", sub: (n) => `আমাদের Facebook পেজের ${toBn(n)}টি রিল, সবচেয়ে বেশি দেখা আগে।`, fb: "Facebook-এ আরও দেখুন" },
};

const DIGITS = "০১২৩৪৫৬৭৮৯";
export function toBn(x: number | string) { return String(x).replace(/\d/g, (d) => DIGITS[+d]); }

export const COPY: Record<Lang, Copy> = { en, bn };
export const tr = (lang: Lang) => COPY[lang];

// Bangla for the 10 service categories (names, short line, intro, group titles, treatment descriptions).
// Treatment names stay English; descriptions are Bangla.
export const SERVICES_BN: Record<string, { name: string; short: string; intro: string; groups: (string | undefined)[]; d: string[][] }> = {
  "gum-care": { name: "ওরাল হাইজিন ও মাড়ির যত্ন", short: "প্রফেশনাল পরিষ্কার ও মাড়ির চিকিৎসা।", intro: "প্রফেশনাল ক্লিনিং ও মাড়ির যত্ন। আপনার মাড়ি, জমে থাকা পাথর ও পরীক্ষার ফল দেখে সঠিক ধাপটি বেছে নেওয়া হয়।", groups: [undefined],
    d: [["রুটিন প্রফেশনাল পরিষ্কার: প্লাক, পাথর ও দাগ তুলে ফেলা।", "বেশি পাথর ও মাড়ির প্রদাহের জন্য গভীর স্কেলিং।", "উন্নত প্রয়োজনের জন্য সম্পূর্ণ প্রফেশনাল ক্লিনিং।", "প্রয়োজনে প্রদাহযুক্ত মাড়ির পকেট গভীরভাবে পরিষ্কার।", "পরিষ্কারের পর দাঁত মসৃণ করা ও হালকা দাগ তোলা।", "এনামেল রক্ষায় ফ্লোরাইডসহ পলিশিং।", "মাড়ির অবস্থা অনুযায়ী সার্জারি ছাড়া চিকিৎসা।", "উপযুক্ত ক্ষেত্রে লেজারের সাহায্যে মাড়ির চিকিৎসা।"]] },
  "veneers-esthetic": { name: "ভিনিয়ার ও এসথেটিক রেস্টোরেশন", short: "দাঁতের রং, আকার ও হাসি সুন্দর করা, ডায়াস্টেমা বন্ধসহ।", intro: "হাসি সুন্দর করার রেস্টোরেশন: দাঁতের রং, আকার ও গঠন ঠিক করা, সামনের দাঁতের ফাঁক (ডায়াস্টেমা) বন্ধ করা, কামড় ঠিক রেখে।", groups: [undefined],
    d: [["দাঁতের ওপর সরাসরি গড়ে তোলা দাঁতের রঙের রেজিন ভিনিয়ার।", "সবচেয়ে স্বাভাবিক দেখতে সামনের দাঁতের জন্য সিরামিক ভিনিয়ার।", "পুরো দাঁত ঘিরে থাকা ভিনিয়ার, কেস অনুযায়ী বেছে নেওয়া।", "পরীক্ষার পর চূড়ান্ত করা একটি ভিনিয়ার অপশন।", "স্বাভাবিক গঠনে দাঁতের রঙের উন্নত রেস্টোরেশন।", "উপযুক্ত ক্ষেত্রে লেজারের সাহায্যে দাঁতের রঙের ফিলিং।", "ভিনিয়ার বা কম্পোজিট দিয়ে সামনের দুই দাঁতের ফাঁক বন্ধ করা।"]] },
  fillings: { name: "কম্পোজিট ফিলিং ও রেস্টোরেশন", short: "সব ধরনের ক্যাভিটির জন্য দাঁতের রঙের ফিলিং।", intro: "ক্যাভিটি কোথায় আর কোন উপাদান আপনার জন্য ভালো, তা দেখে দাঁতের রঙের ফিলিং: জাপানি, কোরিয়ান বা USA কম্পোজিট, গ্লাস আয়নোমার ও লাইট-কিওর।", groups: ["ক্যাভিটির ধরন অনুযায়ী কম্পোজিট ফিলিং", "অন্যান্য ফিলিং"],
    d: [["চিবানোর দিকের খাঁজ, সাধারণত পেছনের দাঁতে।", "পেছনের দুই দাঁতের মাঝের অংশ।", "সামনের দাঁতের পাশের অংশ, কামড়ের কিনারা বাদে।", "সামনের দাঁতের কামড়ের কিনারা বা কোণা।", "মাড়ির কাছাকাছি অংশ।", "বেশি চাপ পড়া জায়গার জন্য অতিরিক্ত মজবুত কম্পোজিট।"], ["নির্দিষ্ট ক্ষেত্রে গ্লাস আয়নোমার ফিলিং।", "লাইট-কিওর গ্লাস আয়নোমার রেস্টোরেশন।", "আলো দিয়ে শক্ত করা দাঁতের রঙের রেজিন।"]] },
  "root-canal": { name: "রুট ক্যানাল ও মাইক্রোস্কোপিক এন্ডোডন্টিক্স", short: "দাঁত বাঁচান, ২০ গুণ পর্যন্ত বড় করে দেখে।", intro: "রুট ক্যানাল চিকিৎসায় দাঁতের ভেতরের ইনফেকশন দূর করে, ক্যানাল পরিষ্কার ও সিল করা হয়, যাতে নিজের দাঁতটি রাখতে পারেন। জটিল কেস করা হয় ডেন্টাল মাইক্রোস্কোপের নিচে।", groups: ["রুট ক্যানাল চিকিৎসা", "অ্যাডভান্সড ও মাইক্রোস্কোপিক এন্ডোডন্টিক্স"],
    d: [["দাঁতের ক্যানাল সংখ্যা অনুযায়ী পরিকল্পিত চিকিৎসা।", "অতিরিক্ত বা অস্বাভাবিক ক্যানালের দাঁতের জন্য।"], ["বিবর্ধনের নিচে করা জটিল রুট ক্যানাল।", "আগে করা ব্যর্থ রুট ক্যানাল আবার করা।", "বন্ধ ক্যানাল বা ভাঙা যন্ত্রাংশ সামলানো।", "প্রয়োজনে রুটের মাথায় সার্জারি, অ্যাডভান্সড এন্ডোসহ।"]] },
  "crowns-bridges": { name: "ক্রাউন, ব্রিজ ও ইনলে", short: "দাঁত রক্ষা ও পুনর্গঠনের ক্যাপ ও ব্রিজ।", intro: "ক্রাউন, ব্রিজ, ইনলে ও অনলে ক্ষতিগ্রস্ত দাঁত রক্ষা, পুনর্গঠন বা প্রতিস্থাপন করে। শক্তি, সৌন্দর্য ও কামড় দেখে উপাদান বেছে নেওয়া হয়।", groups: ["পোর্সেলিন-ফিউজড-টু-মেটাল ক্রাউন", "মেটাল-ফ্রি ক্রাউন", "ব্রিজ, ইনলে ও অনলে"],
    d: [["মেটালের ওপর পোর্সেলিন ক্রাউন।", "Verabond অ্যালয়ের PFM ক্রাউন।", "Rexillium অ্যালয়ের PFM ক্রাউন।"], ["সবচেয়ে স্বাভাবিক দেখতে অল-সিরামিক ক্রাউন।", "স্বাভাবিক রঙের ছায়াসহ মজবুত জিরকোনিয়া।", "মজবুত, মেটাল-ফ্রি ক্রাউন।", "চূড়ান্ত ক্রাউন তৈরি হওয়া পর্যন্ত অস্থায়ী ক্রাউন।"], ["পাশের দাঁতে ক্রাউন জুড়ে হারানো দাঁত প্রতিস্থাপন।", "দাঁতের ভেতরে বসানো কাস্টম ফিলিং।", "চিবানোর অংশ ঢেকে রাখা কাস্টম রেস্টোরেশন।"]] },
  children: { name: "শিশুদের দন্ত চিকিৎসা", short: "দুধ দাঁত ও বেড়ে ওঠা হাসির কোমল যত্ন।", intro: "শিশুদের জন্য কোমল দন্ত চিকিৎসা: দুধ দাঁত রক্ষা, নতুন স্থায়ী দাঁত সুরক্ষা আর শৈশবের সাধারণ সমস্যার চিকিৎসা।", groups: [undefined],
    d: [["দুধ দাঁতের পূর্ণ ক্যানাল চিকিৎসা।", "ওপরের প্রদাহযুক্ত পাল্প সরিয়ে সুস্থ রুট পাল্প রাখা।", "নির্দিষ্ট পাল্প ও মেরামতে ব্যবহৃত বায়ো-ম্যাটেরিয়াল।", "অল্পবয়সী স্থায়ী দাঁতের রুট সম্পূর্ণ গড়ে উঠতে সাহায্য।", "গভীর ক্যাভিটিতে নার্ভ বাঁচাতে সুরক্ষা।", "উপযুক্ত ক্ষেত্রে শিশুবান্ধব লেজার ফিলিং।", "পেছনের দাঁতের সাধারণ ক্যাভিটিতে দাঁতের রঙের ফিলিং।", "খুব কম বা কোনো ড্রিলিং ছাড়া ফিলিং।", "চূড়ান্ত চিকিৎসার আগে অস্থায়ী সিল।", "প্রয়োজনে কোমলভাবে দুধ দাঁত তোলা।", "আঙুল চোষার অভ্যাসের পরীক্ষা ও পরামর্শ। ফ্রি।", "মুখের সাধারণ ঘায়ের পরীক্ষা ও পরামর্শ। ফ্রি।"]] },
  whitening: { name: "দাঁত সাদা করা", short: "নিরাপদে উজ্জ্বল দাঁত, এক সেশনেই।", intro: "চেম্বারে প্রফেশনাল হোয়াইটেনিং, স্বাভাবিক দেখতে উজ্জ্বল হাসির জন্য। সেরা ফলের জন্য আগে ক্লিনিং ও পলিশিং।", groups: [undefined],
    d: [["হোয়াইটেনিং পরিকল্পনার অংশ হিসেবে ক্লিনিং।", "হোয়াইটেনিংয়ের আগে দাঁত প্রস্তুত করতে পলিশিং।", "এক সেশনে চেম্বারে লেজার হোয়াইটেনিং।", "আমাদের সম্পূর্ণ প্রফেশনাল হোয়াইটেনিং প্রোগ্রাম।", "রং ধরে রাখতে টপ-আপ সেশন।", "হোয়াইটেনিংয়ের পর চেক-আপ। ফ্রি।"]] },
  dentures: { name: "ডেনচার", short: "খোলা-লাগানো যায় এমন দাঁত, একটি থেকে পুরো পাটি।", intro: "হারানো দাঁতের খোলা-লাগানো যায় এমন প্রতিস্থাপন, একটি দাঁত থেকে পুরো ওপর বা নিচের পাটি পর্যন্ত, ফ্লেক্সিবল ও ইমপ্লান্ট-সাপোর্টেডসহ।", groups: [undefined],
    d: [["একটি হারানো দাঁতের খোলা-লাগানো প্রতিস্থাপন।", "আরামদায়ক, নমনীয় ডেনচার।", "চারটির বেশি হারানো দাঁতের প্রতিস্থাপন।", "পুরো ওপর বা নিচের ডেনচার, সাধারণ বা ফ্লেক্সিবল।", "ইমপ্লান্টের সাথে আটকানো পুরো ডেনচার, নড়াচড়া করে না।"]] },
  "dental-implants": { name: "ডেন্টাল ইমপ্লান্ট", short: "হারানো দাঁতের স্থায়ী, আসল দাঁতের মতো প্রতিস্থাপন।", intro: "ইমপ্লান্ট হারানো দাঁত শিকড় থেকে ফিরিয়ে আনে: চোয়ালে টাইটানিয়াম ইমপ্লান্ট, একটি অ্যাবাটমেন্ট, আর ওপরে আসল দাঁতের মতো ক্রাউন।", groups: [undefined],
    d: [["ফাইনাল ক্রাউনসহ সম্পূর্ণ ইমপ্লান্ট।", "সেরে ওঠার সময়ের জন্য অস্থায়ী দাঁতসহ।", "প্রিমিয়াম সুইডিশ ইমপ্লান্ট সিস্টেম।", "ইমপ্লান্ট, অ্যাবাটমেন্ট, হিলিং স্ক্রু, বোন গ্রাফট ও ক্রাউন।"]] },
  "oral-surgery": { name: "ওরাল সার্জারি ও দাঁত তোলা", short: "নিরাপদ ও কোমলভাবে দাঁত তোলা।", intro: "যে দাঁত বাঁচানো সম্ভব নয়, তা নিরাপদ ও কোমলভাবে তোলা, সাথে পরবর্তী যত্নের পরিষ্কার নির্দেশনা।", groups: [undefined],
    d: [["বাঁচানো সম্ভব নয় এমন দাঁত কোমলভাবে তোলা।"]] },
};

// Bangla roles for doctors (names and degrees stay as they are).
export const DOCTOR_ROLES_BN = ["প্রধান ডেন্টিস্ট · মাইক্রোস্কোপিক এন্ডোডন্টিক্স", "ইমপ্লান্ট ও শিশু দন্ত চিকিৎসা", "কনজারভেটিভ ও অর্থোডন্টিক্স", "এন্ডোডন্টিক্স ও ওরাল সার্জারি", "জেনারেল ডেন্টিস্ট্রি", "এন্ডোডন্টিক্স ও এস্থেটিক ডেন্টিস্ট্রি"];
