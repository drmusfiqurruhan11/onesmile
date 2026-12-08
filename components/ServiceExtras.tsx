import { Layers, Crown, Puzzle, Anchor, Link2, Smile, Gem, ShieldCheck, Droplets, Sun, Feather, Baby, HeartPulse, Sparkles, type LucideIcon } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import type { HeroCfg } from "./ImageHero";
import type { Proof } from "./ServiceProof";

/* Per-service "Which material?" cards and a short FAQ.
   No prices, no price-like tiers. The doctor chooses after a check-up.
   FAQ answers are general and safe; confirm clinic-specific timings with Dr. Ruhan. */

type Opt = { icon: LucideIcon; en: { name: string; d: string; tags: string[] }; bn: { name: string; d: string; tags: string[] } };
type Svc = {
  hero?: HeroCfg;
  motion?: boolean; // options and FAQ animate in (children first; approved pages unchanged)
  proof?: Proof;
  options?: { en: { h: string; foot: string }; bn: { h: string; foot: string }; items: Opt[] };
  faq?: { en: { h: string; qs: [string, string][] }; bn: { h: string; qs: [string, string][] } };
};

export const SERVICE_EXTRAS: Record<string, Svc> = {
  children: {
    // One real review mentions a daughter. Four reel captions are about children's teeth.
    motion: true,
    hero: {
      img: "/children/hero.jpg", pos: "72% center", posMobile: "94% center", chipsDesktopOnly: true,
      alt: { en: "Smiling mother and daughter in a bright dental clinic, the girl hugging a soft toy tooth", bn: "উজ্জ্বল ক্লিনিকে হাসিমুখে মা আর মেয়ে, মেয়ের হাতে নরম খেলনা দাঁত" },
      en: { eyebrow: "CHILDREN'S DENTISTRY", h: "Is your child's tooth hurting?", sub: "Gentle care for baby teeth, at your child's pace. We explain everything to you and to them.", chips: ["Baby teeth", "Gentle care", "Explained simply"], cta: "Ask about my child", scroll: "Scroll to see the signs" },
      bn: { eyebrow: "শিশুদের দন্ত চিকিৎসা", h: "বাচ্চার দাঁতে ব্যথা?", sub: "বাচ্চার মতো করে, আস্তে আস্তে দুধ দাঁতের যত্ন। আপনাকে আর বাচ্চাকে, দুজনকেই বুঝিয়ে বলি।", chips: ["দুধ দাঁত", "আরামে চিকিৎসা", "সহজ করে বোঝানো"], cta: "বাচ্চার দাঁত নিয়ে জানতে চাই", scroll: "স্ক্রল করে লক্ষণ দেখুন" },
    },
    proof: { reviews: ["md habib ul Alam"], reels: ["1291575303051423", "1294079259176800", "906427991829997", "4568357863380360"] },
    options: {
      en: { h: "What we do for children", foot: "Your dentist decides what your child needs after a gentle check-up." },
      bn: { h: "বাচ্চাদের জন্য আমরা যা করি", foot: "আরাম করে দেখে ডাক্তার ঠিক করবেন, বাচ্চার কী লাগবে।" },
      items: [
        { icon: Sparkles,
          en: { name: "Fillings for baby teeth", d: "Tooth-coloured fillings for small cavities, including ART and laser options where suitable.", tags: ["Class I & II", "ART", "Laser"] },
          bn: { name: "দুধ দাঁতের ফিলিং", d: "ছোট ক্যাভিটিতে দাঁতের রঙের ফিলিং। দরকার হলে ART বা laser।", tags: ["Class I & II", "ART", "Laser"] } },
        { icon: HeartPulse,
          en: { name: "Pulpotomy & Pulpectomy", d: "When decay reaches the nerve of a baby tooth, we treat it so the tooth can stay until its time.", tags: ["Baby root canal", "Saves the tooth"] },
          bn: { name: "Pulpotomy ও Pulpectomy", d: "ক্ষয় দুধ দাঁতের নার্ভে গেলে চিকিৎসা করি, যাতে দাঁতটা সময় পর্যন্ত থাকে।", tags: ["দুধ দাঁতের রুট ক্যানাল", "দাঁত বাঁচে"] } },
        { icon: ShieldCheck,
          en: { name: "Pulp Capping & MTA", d: "A protective layer over a deep cavity, so the nerve can be saved.", tags: ["Deep cavity", "Nerve protected"] },
          bn: { name: "Pulp Capping ও MTA", d: "গভীর ক্যাভিটির ওপর সুরক্ষার স্তর, যাতে নার্ভ বাঁচে।", tags: ["গভীর ক্যাভিটি", "নার্ভ সুরক্ষা"] } },
        { icon: Layers,
          en: { name: "Apexification & Apexogenesis", d: "Helps the root of a young adult tooth finish growing after an injury or deep decay.", tags: ["Young adult teeth"] },
          bn: { name: "Apexification ও Apexogenesis", d: "আঘাত বা গভীর ক্ষয়ের পর নতুন স্থায়ী দাঁতের গোড়া পুরো বাড়তে সাহায্য করে।", tags: ["নতুন স্থায়ী দাঁত"] } },
        { icon: Feather,
          en: { name: "Gentle Extraction", d: "Removing a baby tooth only when it cannot be saved.", tags: ["Only when needed"] },
          bn: { name: "আরামে দাঁত তোলা", d: "দুধ দাঁত বাঁচানো না গেলে তবেই তোলা হয়।", tags: ["শুধু দরকার হলে"] } },
        { icon: Baby,
          en: { name: "Thumb-sucking & mouth ulcers", d: "Advice for a thumb-sucking habit and common mouth ulcers.", tags: ["Free"] },
          bn: { name: "আঙুল চোষা ও মুখের ঘা", d: "আঙুল চোষার অভ্যাস আর মুখের সাধারণ ঘা নিয়ে পরামর্শ।", tags: ["ফ্রি"] } },
      ],
    },
    faq: {
      en: { h: "Parents ask us", qs: [
        ["When should my child first see a dentist?", "When the first tooth comes in, or by the first birthday. An early visit is short and friendly, and it helps your child get used to the clinic."],
        ["Baby teeth fall out anyway. Why treat them?", "They hold the space for the adult teeth and help your child chew and speak. Losing one too early can make the adult teeth come in crooked."],
        ["Will it hurt my child?", "We go slowly and explain each step in a way children understand. The area is numbed when needed, and we stop if your child needs a break."],
        ["How long does a visit take?", "A check-up is short. Treatment time depends on the tooth. Your dentist will tell you after the check-up."],
      ] },
      bn: { h: "মা-বাবারা যা জানতে চান", qs: [
        ["প্রথম কবে ডাক্তার দেখাব?", "প্রথম দাঁত উঠলে, বা এক বছর হওয়ার মধ্যে। প্রথম ভিজিট ছোট আর আরামদায়ক, বাচ্চা ক্লিনিকে অভ্যস্ত হয়।"],
        ["দুধ দাঁত তো পড়েই যাবে, চিকিৎসা কেন?", "দুধ দাঁত বড় দাঁতের জায়গা ধরে রাখে, চিবাতে আর কথা বলতে সাহায্য করে। আগে পড়ে গেলে বড় দাঁত বাঁকা উঠতে পারে।"],
        ["বাচ্চা ব্যথা পাবে?", "আমরা ধীরে কাজ করি, বাচ্চার মতো করে বুঝিয়ে বলি। দরকার হলে অবশ করা হয়, বাচ্চা থামতে চাইলে থামি।"],
        ["কতক্ষণ লাগে?", "চেক-আপে অল্প সময় লাগে। চিকিৎসার সময় দাঁতের ওপর নির্ভর করে। দেখে ডাক্তার বলে দেবেন।"],
      ] },
    },
  },
  "root-canal": {
    // Real reviews that mention root canal + reels whose real captions are about root canal.
    proof: { reviews: ["Dudu Mia", "Firoz Kabir"], reels: ["3060083477670056", "1740253403656009", "1840341053604869", "28033426899682766"] },
    hero: {
      img: "/root-canal/hero.jpg", pos: "70% center", posMobile: "72% center",
      alt: { en: "Smiling woman enjoying a hot cup of tea without tooth pain", bn: "দাঁতের ব্যথা ছাড়াই গরম চা উপভোগ করছেন হাসিমুখে একজন" },
      en: { eyebrow: "MICROSCOPE ROOT CANAL", h: "Don't lose the tooth. Save it.", sub: "We clean the infection from inside, under up to 20× magnification, so you keep your own tooth.", chips: ["Up to 20× microscope", "Usually painless", "Keep your own tooth"], cta: "Book appointment", scroll: "Scroll to see how" },
      bn: { eyebrow: "মাইক্রোস্কোপিক রুট ক্যানাল", h: "দাঁত ফেলবেন না। বাঁচিয়ে রাখুন।", sub: "২০× পর্যন্ত বড় করে দাঁতের ভেতরের সংক্রমণ পরিষ্কার করি, দাঁত আপনার মুখেই থাকে।", chips: ["২০× পর্যন্ত মাইক্রোস্কোপ", "সাধারণত ব্যথাহীন", "নিজের দাঁতই থাকে"], cta: "অ্যাপয়েন্টমেন্ট নিন", scroll: "স্ক্রল করে দেখুন" },
    },
    faq: {
      en: { h: "Root canal questions, answered", qs: [
        ["Will it hurt?", "No more than a filling. The tooth is fully numbed first, so most people feel only pressure. The pain you came in with usually goes away."],
        ["How many visits?", "Often one or two. A badly infected or redo case may need one more. Your dentist will tell you after the X-ray."],
        ["Do I need a cap (crown) after?", "Usually yes for back teeth. A root-canal-treated tooth gets weaker, and a cap protects it from breaking."],
        ["How long will the tooth last?", "With a good seal and a cap, it can last for many years, often a lifetime. Brushing and regular check-ups matter."],
        ["Isn't pulling the tooth easier?", "Pulling is quicker, but the gap causes other teeth to shift, and replacing it later costs more time. Keeping your own tooth is almost always better."],
      ] },
      bn: { h: "রুট ক্যানাল নিয়ে প্রশ্নোত্তর", qs: [
        ["ব্যথা লাগবে কি?", "ফিলিংয়ের চেয়ে বেশি না। আগে দাঁত পুরো অবশ করা হয়, তাই বেশিরভাগ মানুষ শুধু চাপ টের পান। যে ব্যথা নিয়ে আসেন, সেটাও সাধারণত চলে যায়।"],
        ["কয়বার আসতে হবে?", "প্রায়ই এক বা দুইবার। ইনফেকশন বেশি হলে বা আগের রুট ক্যানাল আবার করতে হলে আরেকবার লাগতে পারে। এক্স-রে দেখে ডাক্তার বলে দেবেন।"],
        ["পরে ক্যাপ লাগবে?", "পেছনের দাঁতে সাধারণত হ্যাঁ। রুট ক্যানাল করা দাঁত একটু দুর্বল হয়, ক্যাপ দাঁতটাকে ভাঙা থেকে বাঁচায়।"],
        ["দাঁত কতদিন টিকবে?", "ভালো সিল আর ক্যাপ থাকলে অনেক বছর, প্রায়ই সারাজীবন। ঠিকমতো ব্রাশ আর নিয়মিত চেক-আপ জরুরি।"],
        ["দাঁত তুলে ফেলাই কি সহজ না?", "তোলা দ্রুত, কিন্তু ফাঁকা জায়গায় পাশের দাঁত সরে যায়, পরে বসাতে আরও সময় লাগে। নিজের দাঁত রাখাই প্রায় সবসময় ভালো।"],
      ] },
    },
  },
  "oral-surgery": {
    // Three real Google reviews mention extraction. One reel caption is about wisdom teeth.
    proof: { reviews: ["Mehvish Aslam", "Hanan Majeed", "Ridoy Das"], reels: ["1732801591246479"] },
    hero: {
      img: "/oral-surgery/hero.jpg", pos: "76% center", posMobile: "76% center", chipsDesktopOnly: true,
      alt: { en: "Man resting calmly at home with a cold pack on his cheek", bn: "গালে ঠান্ডা সেঁক দিয়ে বাসায় আরামে বসে আছেন একজন" },
      en: { eyebrow: "ORAL SURGERY & TOOTH EXTRACTION", h: "Wisdom tooth troubling you?", sub: "If a tooth can be saved, we save it. If it cannot, we take it out gently and tell you exactly what to do after.", chips: ["Tooth Extraction", "Wisdom Teeth", "Clear aftercare"], cta: "Ask about my tooth", scroll: "Scroll to see the signs" },
      bn: { eyebrow: "ওরাল সার্জারি ও দাঁত তোলা", h: "আক্কেল দাঁত ভোগাচ্ছে?", sub: "দাঁত বাঁচানো গেলে বাঁচাই। না গেলে আরাম করে তুলি, পরে কী করবেন সব বুঝিয়ে দিই।", chips: ["Tooth Extraction", "Wisdom Teeth", "পরের যত্ন বুঝিয়ে দেওয়া"], cta: "দাঁতটা নিয়ে জানতে চাই", scroll: "স্ক্রল করে লক্ষণ দেখুন" },
    },
    options: {
      en: { h: "What we do", foot: "Your dentist decides what is right after checking the tooth and the X-ray." },
      bn: { h: "আমরা যা করি", foot: "দাঁত আর এক্স-রে দেখে ডাক্তার ঠিক করে দেবেন, আপনার কী লাগবে।" },
      items: [
        { icon: Feather,
          en: { name: "Tooth Extraction", d: "Gentle removal of a tooth that cannot be saved.", tags: ["Numbed first", "Aftercare explained"] },
          bn: { name: "Tooth Extraction", d: "যে দাঁত বাঁচানো যায় না, সেটা আরাম করে তোলা।", tags: ["আগে অবশ করা হয়", "পরের যত্ন বুঝিয়ে দেওয়া"] } },
        { icon: ShieldCheck,
          en: { name: "Wisdom Tooth Removal", d: "For a wisdom tooth that keeps causing pain or swelling.", tags: ["X-ray first", "Where needed"] },
          bn: { name: "Wisdom Tooth Removal", d: "আক্কেল দাঁত বারবার ব্যথা বা ফোলা করলে।", tags: ["আগে এক্স-রে", "দরকার হলে"] } },
      ],
    },
    faq: {
      en: { h: "Extraction questions, answered", qs: [
        ["Will it hurt?", "The area is fully numbed first, so you should feel pressure, not pain. Some soreness afterwards is normal, and your dentist will tell you what to take."],
        ["How long does it take?", "It depends on the tooth. A simple extraction is usually quick. A wisdom tooth can take longer. Your dentist will tell you after the check-up."],
        ["When can I eat normally?", "Start with soft, cool food. Your dentist will tell you when to go back to normal food, as it depends on the tooth."],
        ["Does every wisdom tooth need to come out?", "No. If it is healthy and causing no trouble, it may be left alone. An X-ray and a check-up will show."],
      ] },
      bn: { h: "দাঁত তোলা নিয়ে প্রশ্নোত্তর", qs: [
        ["ব্যথা লাগবে?", "আগে পুরো অবশ করা হয়, তাই চাপ টের পাবেন, ব্যথা না। পরে একটু ব্যথা স্বাভাবিক, কী খাবেন ডাক্তার বলে দেবেন।"],
        ["কতক্ষণ লাগে?", "দাঁতের ওপর নির্ভর করে। সাধারণ দাঁত তুলতে সাধারণত বেশি সময় লাগে না। আক্কেল দাঁতে বেশি লাগতে পারে। দেখে ডাক্তার বলে দেবেন।"],
        ["কবে থেকে স্বাভাবিক খাবার?", "শুরুতে নরম, ঠান্ডা খাবার। কবে থেকে স্বাভাবিক খাবেন, দাঁত বুঝে ডাক্তার বলে দেবেন।"],
        ["সব আক্কেল দাঁত কি তুলতে হয়?", "না। সুস্থ থাকলে, সমস্যা না করলে রেখে দেওয়া যায়। এক্স-রে আর চেক-আপে বোঝা যায়।"],
      ] },
    },
  },
  "gum-care": {
    // One reel caption is about gum bleeding. No review found that mentions gums or scaling.
    proof: { reviews: [], reels: ["2072113410090395"] },
    hero: {
      img: "/gum-care/hero.jpg", pos: "78% center", posMobile: "72% center", chipsDesktopOnly: true,
      alt: { en: "Woman laughing as she bites into a red apple in a garden", bn: "বাগানে আপেলে কামড় দিয়ে হাসছেন একজন নারী" },
      en: { eyebrow: "ORAL HYGIENE & GUM CARE", h: "Bleeding when you brush?", sub: "It is usually your gums asking for help. A proper cleaning often fixes it early.", chips: ["Scaling", "Gum Therapy", "Laser Gum Therapy"], cta: "Check my gums", scroll: "Scroll to see the signs" },
      bn: { eyebrow: "ওরাল হাইজিন ও মাড়ির যত্ন", h: "ব্রাশ করলে রক্ত পড়ে?", sub: "মাড়ি জানান দিচ্ছে। শুরুতে ঠিকমতো পরিষ্কার করালে প্রায়ই সেরে যায়।", chips: ["Scaling", "Gum Therapy", "Laser Gum Therapy"], cta: "মাড়ি দেখিয়ে নিন", scroll: "স্ক্রল করে লক্ষণ দেখুন" },
    },
    options: {
      en: { h: "Cleaning and gum treatment", foot: "Your dentist decides what you need after checking your gums and deposits." },
      bn: { h: "পরিষ্কার আর মাড়ির চিকিৎসা", foot: "মাড়ি আর পাথর দেখে ডাক্তার ঠিক করে দেবেন, আপনার কোনটা লাগবে।" },
      items: [
        { icon: Droplets,
          en: { name: "Regular Scaling", d: "Routine removal of plaque and tartar.", tags: ["Cleaning", "Routine"] },
          bn: { name: "Regular Scaling", d: "নিয়মিত প্লাক আর পাথর পরিষ্কার।", tags: ["পরিষ্কার", "নিয়মিত"] } },
        { icon: Layers,
          en: { name: "Deep Scaling", d: "More thorough cleaning for heavier deposits and inflamed gums.", tags: ["Cleaning", "Heavier deposits"] },
          bn: { name: "Deep Scaling", d: "পাথর বেশি বা মাড়ি ফোলা থাকলে আরও ভালোভাবে পরিষ্কার।", tags: ["পরিষ্কার", "বেশি পাথর"] } },
        { icon: ShieldCheck,
          en: { name: "Professional Scaling", d: "A comprehensive professional cleaning for more advanced needs.", tags: ["Cleaning", "Comprehensive"] },
          bn: { name: "Professional Scaling", d: "যাদের আরও বেশি দরকার, তাদের জন্য পুরো প্রফেশনাল ক্লিনিং।", tags: ["পরিষ্কার", "পুরো ক্লিনিং"] } },
        { icon: Gem,
          en: { name: "Regular Polishing", d: "Smooths the teeth after cleaning and lifts light stains.", tags: ["Polish", "Light stains"] },
          bn: { name: "Regular Polishing", d: "পরিষ্কারের পর দাঁত মসৃণ করে, হালকা দাগ তোলে।", tags: ["পলিশ", "হালকা দাগ"] } },
        { icon: Smile,
          en: { name: "Fluoride Polishing", d: "Polishing with fluoride to help protect the enamel.", tags: ["Polish", "Fluoride"] },
          bn: { name: "Fluoride Polishing", d: "ফ্লোরাইড দিয়ে পলিশ, এনামেল রক্ষায় সাহায্য করে।", tags: ["পলিশ", "ফ্লোরাইড"] } },
        { icon: Feather,
          en: { name: "Deep Curettage", d: "Deep cleaning of inflamed gum-pocket tissue, where needed.", tags: ["Gum treatment", "Where needed"] },
          bn: { name: "Deep Curettage", d: "দরকার হলে মাড়ির পকেটের ফোলা টিস্যু গভীরভাবে পরিষ্কার।", tags: ["মাড়ির চিকিৎসা", "দরকার হলে"] } },
        { icon: Link2,
          en: { name: "Gum Therapy", d: "Non-surgical treatment planned for your gum condition.", tags: ["Gum treatment", "Non-surgical"] },
          bn: { name: "Gum Therapy", d: "অপারেশন ছাড়া, আপনার মাড়ির অবস্থা দেখে পরিকল্পনা।", tags: ["মাড়ির চিকিৎসা", "অপারেশন ছাড়া"] } },
        { icon: Sun,
          en: { name: "Laser Gum Therapy", d: "Laser-assisted gum treatment where clinically suitable.", tags: ["Gum treatment", "Where suitable"] },
          bn: { name: "Laser Gum Therapy", d: "যেখানে মানায়, সেখানে লেজারের সাহায্যে মাড়ির চিকিৎসা।", tags: ["মাড়ির চিকিৎসা", "যেখানে মানায়"] } },
      ],
    },
    faq: {
      en: { h: "Gum care questions, answered", qs: [
        ["Does scaling loosen teeth or make gaps?", "No. Scaling removes tartar, not tooth. If a gap or looseness shows up afterwards, the gum disease was already there and the tartar was hiding it."],
        ["Does it hurt?", "Usually very little. Teeth can feel sensitive for a few days. If your teeth are very sensitive, tell your dentist first."],
        ["My gums bleed. Should I stop brushing?", "No. Keep brushing gently. Bleeding usually means inflamed gums, and stopping makes it worse. If it does not settle, get it checked."],
        ["How often do I need scaling?", "It depends on your gums and how fast tartar builds up. Your dentist will tell you after the check-up."],
      ] },
      bn: { h: "মাড়ির যত্ন নিয়ে প্রশ্নোত্তর", qs: [
        ["Scaling করলে দাঁত নড়ে বা ফাঁক হয়?", "না। Scaling পাথর তোলে, দাঁত না। পরে ফাঁক বা নড়া দেখা গেলে বুঝবেন, মাড়ির রোগ আগে থেকেই ছিল, পাথর সেটা ঢেকে রেখেছিল।"],
        ["ব্যথা লাগে?", "সাধারণত খুব কম। কয়েকদিন দাঁত শিরশির করতে পারে। দাঁত বেশি শিরশির করলে আগে ডাক্তারকে বলুন।"],
        ["মাড়ি দিয়ে রক্ত পড়ে। ব্রাশ বন্ধ রাখব?", "না। আস্তে আস্তে ব্রাশ চালিয়ে যান। রক্ত পড়া মানে সাধারণত মাড়িতে প্রদাহ, ব্রাশ বন্ধ করলে বাড়ে। না কমলে দেখিয়ে নিন।"],
        ["কতদিন পরপর Scaling করাতে হয়?", "মাড়ির অবস্থা আর কত তাড়াতাড়ি পাথর জমে, তার ওপর নির্ভর করে। চেক-আপের পর ডাক্তার বলে দেবেন।"],
      ] },
    },
  },
  whitening: {
    // Reel caption is about whether purple toothpaste whitens teeth. No review mentions whitening.
    proof: { reviews: [], reels: ["2490859921421853"] },
    hero: {
      img: "/whitening/hero.jpg", pos: "70% top", posMobile: "76% center", chipsDesktopOnly: true,
      alt: { en: "Young man laughing on a sunlit veranda", bn: "রোদেলা বারান্দায় প্রাণখোলা হাসিতে একজন" },
      en: { eyebrow: "TEETH WHITENING", h: "A brighter smile, in a single visit.", sub: "We clean first, then whiten safely in the clinic, for a shade that still looks natural.", chips: ["Single visit", "Cleaned first", "Natural shade"], cta: "Book appointment", scroll: "Scroll to see the change" },
      bn: { eyebrow: "দাঁত সাদা করা", h: "এক সেশনেই উজ্জ্বল হাসি।", sub: "আগে পরিষ্কার, তারপর চেম্বারে নিরাপদে সাদা করা। রংটা থাকবে স্বাভাবিক।", chips: ["এক সেশনে", "আগে পরিষ্কার", "স্বাভাবিক রং"], cta: "অ্যাপয়েন্টমেন্ট নিন", scroll: "স্ক্রল করে দেখুন" },
    },
    options: {
      en: { h: "What whitening includes", foot: "Your dentist checks your teeth first and tells you which steps you need." },
      bn: { h: "Whitening-এ যা যা থাকে", foot: "আগে দাঁত দেখে ডাক্তার বলে দেবেন, আপনার কোন ধাপগুলো লাগবে।" },
      items: [
        { icon: Droplets,
          en: { name: "Whitening Scaling", d: "Cleaning as part of your whitening plan.", tags: ["Cleans first"] },
          bn: { name: "Whitening Scaling", d: "Whitening-এর আগে দাঁত পরিষ্কার।", tags: ["আগে পরিষ্কার"] } },
        { icon: Gem,
          en: { name: "Whitening Polishing", d: "Polishing to prepare the teeth for whitening.", tags: ["Smooth surface"] },
          bn: { name: "Whitening Polishing", d: "Whitening-এর জন্য দাঁত পলিশ করে তৈরি করা।", tags: ["মসৃণ দাঁত"] } },
        { icon: Sun,
          en: { name: "Laser Whitening (single day)", d: "In-clinic laser whitening in one session.", tags: ["One session", "In clinic"] },
          bn: { name: "Laser Whitening (এক দিনে)", d: "চেম্বারে এক সেশনে লেজার দিয়ে সাদা করা।", tags: ["এক সেশনে", "চেম্বারে"] } },
        { icon: Smile,
          en: { name: "Professional Laser Whitening", d: "Our complete professional whitening programme.", tags: ["Complete programme"] },
          bn: { name: "Professional Laser Whitening", d: "আমাদের পুরো প্রফেশনাল Whitening প্রোগ্রাম।", tags: ["পুরো প্রোগ্রাম"] } },
        { icon: Layers,
          en: { name: "Follow-Up Whitening", d: "A top-up session to keep the shade.", tags: ["Keeps the shade"] },
          bn: { name: "Follow-Up Whitening", d: "রং ধরে রাখতে টপ-আপ সেশন।", tags: ["রং ধরে রাখে"] } },
        { icon: ShieldCheck,
          en: { name: "Whitening Check-Up", d: "A review after your whitening.", tags: ["After whitening"] },
          bn: { name: "Whitening Check-Up", d: "Whitening-এর পরে একবার দেখে নেওয়া।", tags: ["Whitening-এর পরে"] } },
      ],
    },
    faq: {
      en: { h: "Whitening questions, answered", qs: [
        ["Does it damage the teeth?", "Not when a dentist checks your teeth first and does it properly. Cavities or gum problems are treated before whitening."],
        ["Will my teeth feel sensitive?", "Some people feel mild sensitivity for a short time afterwards. It usually settles by itself. Tell your dentist if your teeth are already sensitive."],
        ["How long does it last?", "It depends on your habits. Tea, coffee, paan and smoking bring stains back sooner. A follow-up session helps keep the shade."],
        ["Will my caps and fillings turn white too?", "No. Whitening works only on natural teeth. Caps, veneers and fillings keep their colour, so your dentist will plan around them."],
      ] },
      bn: { h: "Whitening নিয়ে প্রশ্নোত্তর", qs: [
        ["দাঁতের ক্ষতি হয়?", "ডাক্তার আগে দেখে ঠিকমতো করলে না। ক্যাভিটি বা মাড়ির সমস্যা থাকলে আগে সেটা ঠিক করা হয়।"],
        ["দাঁত শিরশির করবে?", "কারও কারও পরে অল্প সময় হালকা শিরশির করে, সাধারণত নিজে থেকেই সেরে যায়। আগে থেকে শিরশির করলে ডাক্তারকে বলবেন।"],
        ["কতদিন থাকে?", "অভ্যাসের ওপর নির্ভর করে। চা, কফি, পান আর সিগারেটে দাগ তাড়াতাড়ি ফেরে। Follow-up সেশনে রং ধরে থাকে।"],
        ["ক্যাপ আর ফিলিংও কি সাদা হবে?", "না। Whitening শুধু নিজের দাঁতে কাজ করে। ক্যাপ, ভিনিয়ার আর ফিলিংয়ের রং একই থাকে, ডাক্তার সেটা মাথায় রেখেই plan করবেন।"],
      ] },
    },
  },
  "veneers-esthetic": {
    // Only reel whose real caption is about yellow or broken front teeth. No review mentions veneers.
    proof: { reviews: [], reels: ["1456602502819945"] },
    hero: {
      img: "/veneers/hero.jpg", pos: "70% center", posMobile: "76% center",
      alt: { en: "Young woman laughing with an open, confident smile", bn: "খোলা মনে হাসছেন একজন তরুণী" },
      en: { eyebrow: "VENEERS & ESTHETICS", h: "Love your smile again.", sub: "Close a gap, fix a chip or change the colour, and keep it looking like you.", chips: ["Natural look", "Gap closing", "Colour and shape"], cta: "Book appointment", scroll: "Scroll to see the difference" },
      bn: { eyebrow: "ভিনিয়ার ও এসথেটিক", h: "হাসতে আর লজ্জা না।", sub: "ফাঁক, ভাঙা বা রং, সব ঠিক হবে। দেখতে থাকবেন আপনার মতোই।", chips: ["দেখতে স্বাভাবিক", "ফাঁক বন্ধ", "রং ও আকার"], cta: "অ্যাপয়েন্টমেন্ট নিন", scroll: "স্ক্রল করে দেখুন" },
    },
    options: {
      en: { h: "Which option is right for you?", foot: "Your dentist decides after checking your teeth, your bite and what you want to change." },
      bn: { h: "আপনার জন্য কোনটা?", foot: "দাঁত, কামড় আর আপনি কী বদলাতে চান, দেখে ডাক্তার ঠিক করে দেবেন।" },
      items: [
        { icon: Layers,
          en: { name: "Composite Veneer", d: "Tooth-coloured resin, shaped directly on the tooth.", tags: ["Tooth-coloured", "Shaped on the tooth"] },
          bn: { name: "Composite Veneer", d: "দাঁতের রঙের রেজিন, সরাসরি দাঁতের ওপরেই গড়ে দেওয়া হয়।", tags: ["দাঁতের রং", "দাঁতের ওপরেই গড়া"] } },
        { icon: Gem,
          en: { name: "E.max Veneer", d: "Ceramic, for the most natural-looking front teeth.", tags: ["Ceramic", "Most natural"] },
          bn: { name: "E.max Veneer", d: "সিরামিক, সামনের দাঁত দেখতে সবচেয়ে স্বাভাবিক লাগে।", tags: ["সিরামিক", "সবচেয়ে স্বাভাবিক"] } },
        { icon: Crown,
          en: { name: "360 Veneer", d: "A full-wrap veneer, chosen case by case.", tags: ["Full wrap", "Case by case"] },
          bn: { name: "360 Veneer", d: "দাঁতের চারপাশ ঘিরে বসে। কার জন্য ঠিক, দেখে বলা হয়।", tags: ["চারপাশ ঘেরা", "দেখে ঠিক হয়"] } },
        { icon: ShieldCheck,
          en: { name: "U Veneer", d: "A veneer option finalised after your assessment.", tags: ["After assessment"] },
          bn: { name: "U Veneer", d: "দেখার পর ডাক্তার ঠিক করেন, এটা আপনার জন্য কিনা।", tags: ["দেখার পর ঠিক হয়"] } },
        { icon: Smile,
          en: { name: "Esthetic Restoration", d: "Advanced tooth-coloured restoration with a natural form.", tags: ["Tooth-coloured", "Natural form"] },
          bn: { name: "Esthetic Restoration", d: "দাঁতের রঙে, দাঁতের স্বাভাবিক আকারে গড়া।", tags: ["দাঁতের রং", "স্বাভাবিক আকার"] } },
        { icon: Sun,
          en: { name: "Laser Cosmetic Filling", d: "Tooth-coloured filling with a laser-assisted workflow where suitable.", tags: ["Tooth-coloured", "Where suitable"] },
          bn: { name: "Laser Cosmetic Filling", d: "দাঁতের রঙের ফিলিং, যেখানে মানায় সেখানে লেজারের সাহায্যে।", tags: ["দাঁতের রং", "যেখানে মানায়"] } },
      ],
    },
    faq: {
      en: { h: "Veneer questions, answered", qs: [
        ["Will my tooth be cut?", "It depends on the type. Composite often needs little or no trimming. Ceramic usually needs a thin layer removed so it sits flush. Your dentist will tell you first."],
        ["Does it hurt?", "Usually very little. If any trimming is needed, the tooth can be numbed first."],
        ["How long do veneers last?", "Many years with good care. Ceramic generally lasts longer than composite. Avoid biting hard things and keep up your check-ups."],
        ["Will the colour change?", "Ceramic holds its colour very well. Composite can pick up stains over time, and polishing helps. Tea, coffee and paan can stain composite faster."],
      ] },
      bn: { h: "ভিনিয়ার নিয়ে প্রশ্নোত্তর", qs: [
        ["দাঁত কাটতে হবে?", "ধরনের ওপর নির্ভর করে। কম্পোজিটে প্রায়ই খুব কম বা একদমই কাটতে হয় না। সিরামিকে সাধারণত পাতলা একটা স্তর কাটা লাগে। ডাক্তার আগেই বলে দেবেন।"],
        ["ব্যথা লাগবে?", "সাধারণত খুব কম। কাটতে হলে আগে অবশ করে নেওয়া যায়।"],
        ["কতদিন টেকে?", "যত্নে রাখলে অনেক বছর। সিরামিক সাধারণত কম্পোজিটের চেয়ে বেশি টেকে। শক্ত কিছু কামড়াবেন না, চেক-আপে আসবেন।"],
        ["রং কি বদলে যায়?", "সিরামিকের রং খুব ভালো থাকে। কম্পোজিটে সময়ের সাথে দাগ পড়তে পারে, পলিশ করলে ঠিক হয়। চা, কফি আর পান কম্পোজিটে তাড়াতাড়ি দাগ ফেলে।"],
      ] },
    },
  },
  dentures: {
    hero: {
      img: "/dentures/hero.jpg", pos: "70% top", posMobile: "72% center", chipsDesktopOnly: true,
      alt: { en: "Older man laughing and eating with his family after getting dentures", bn: "ডেনচার লাগানোর পর পরিবারের সাথে হাসিমুখে খাচ্ছেন একজন" },
      en: { eyebrow: "DENTURES", h: "Eat, talk and smile again.", sub: "From one missing tooth to a full row, made to fit your own mouth.", chips: ["Removable", "Flexible options", "Implant-supported"], cta: "Book appointment", scroll: "Scroll to find yours" },
      bn: { eyebrow: "ডেনচার", h: "আবার খান, কথা বলুন, হাসুন।", sub: "একটা দাঁত হোক বা পুরো পাটি, আপনার মুখের মাপেই বানানো।", chips: ["খুলে রাখা যায়", "Flexible অপশন", "ইমপ্লান্টে আটকানো"], cta: "অ্যাপয়েন্টমেন্ট নিন", scroll: "স্ক্রল করে দেখুন" },
    },
    options: {
      en: { h: "Which denture is right for you?", foot: "Your dentist decides after checking your gums, your bite and the teeth you still have." },
      bn: { h: "কোন ডেনচার আপনার জন্য?", foot: "মাড়ি, কামড় আর যে দাঁতগুলো আছে, সেগুলো দেখে ডাক্তার ঠিক করে দেবেন।" },
      items: [
        { icon: Puzzle,
          en: { name: "Single-Unit Denture", d: "A removable replacement for one missing tooth.", tags: ["One tooth", "Removable"] },
          bn: { name: "Single-Unit Denture", d: "একটা দাঁত না থাকলে, খুলে রাখা যায় এমন দাঁত।", tags: ["একটা দাঁত", "খুলে রাখা যায়"] } },
        { icon: Feather,
          en: { name: "Flexible Denture", d: "Soft and bendy, comfortable on the gums.", tags: ["Comfortable", "Removable"] },
          bn: { name: "Flexible Denture", d: "নরম, বাঁকানো যায়, মাড়িতে আরাম লাগে।", tags: ["আরামের", "খুলে রাখা যায়"] } },
        { icon: Link2,
          en: { name: "Partial Denture (4+ teeth)", d: "Several teeth on one base, held on by the teeth you still have.", tags: ["Several teeth", "Removable"] },
          bn: { name: "Partial Denture (৪+ দাঁত)", d: "এক বেসে কয়েকটা দাঁত, আপনার বাকি দাঁতে আটকে থাকে।", tags: ["কয়েকটা দাঁত", "খুলে রাখা যায়"] } },
        { icon: Smile,
          en: { name: "Full Denture", d: "A complete upper or lower set, regular or flexible.", tags: ["Upper or lower", "Regular or flexible"] },
          bn: { name: "Full Denture", d: "ওপরের বা নিচের পুরো পাটি, সাধারণ বা Flexible।", tags: ["ওপর বা নিচ", "সাধারণ বা Flexible"] } },
        { icon: Anchor,
          en: { name: "Implant-Supported Denture", d: "A full denture locked onto implants, so it does not move.", tags: ["Does not move", "Eat with confidence"] },
          bn: { name: "Implant-Supported Denture", d: "পুরো ডেনচার ইমপ্লান্টে আটকে থাকে, তাই নড়ে না।", tags: ["নড়ে না", "নিশ্চিন্তে খান"] } },
      ],
    },
    faq: {
      en: { h: "Denture questions, answered", qs: [
        ["How long until I get used to it?", "Usually a few weeks. Speech and chewing feel odd at first. Start with soft food cut small, and come back if anything rubs."],
        ["Do I wear it at night?", "Most people are told to take it out at night so the gums can rest. Your dentist will tell you what suits you."],
        ["How do I clean it?", "Take it out and brush it gently every day with a soft brush, over water. Keep it moist when it is out, and never use hot water."],
        ["How long does a denture last?", "Several years with good care. Your gums and jaw change over time, so it may need adjusting or remaking. Regular check-ups help."],
      ] },
      bn: { h: "ডেনচার নিয়ে প্রশ্নোত্তর", qs: [
        ["অভ্যাস হতে কতদিন লাগে?", "সাধারণত কয়েক সপ্তাহ। প্রথমে কথা বলতে আর চিবাতে একটু অদ্ভুত লাগে। নরম খাবার ছোট করে খাওয়া শুরু করুন। কোথাও ঘষা লাগলে চলে আসুন।"],
        ["রাতে কি পরে ঘুমাব?", "বেশিরভাগ ক্ষেত্রে রাতে খুলে রাখতে বলা হয়, এতে মাড়ি বিশ্রাম পায়। আপনার জন্য কোনটা ঠিক, ডাক্তার বলে দেবেন।"],
        ["পরিষ্কার করব কীভাবে?", "প্রতিদিন খুলে নরম ব্রাশে আস্তে পরিষ্কার করুন, নিচে পানি রেখে। খোলা থাকলে ভেজা রাখুন। গরম পানি একদম না।"],
        ["ডেনচার কতদিন টেকে?", "যত্নে রাখলে বেশ কয়েক বছর। সময়ের সাথে মাড়ি আর চোয়াল বদলায়, তাই ঠিক করা বা নতুন বানানো লাগতে পারে। নিয়মিত চেক-আপ জরুরি।"],
      ] },
    },
  },
  "crowns-bridges": {
    proof: { reviews: [], reels: ["1876227476686537"] },
    hero: {
      img: "/crowns/hero.jpg", pos: "70% center", posMobile: "72% center", chipsDesktopOnly: true,
      alt: { en: "Man confidently biting into corn on the cob after getting a dental crown", bn: "ক্যাপ লাগানোর পর নিশ্চিন্তে ভুট্টায় কামড় দিচ্ছেন একজন" },
      en: { eyebrow: "CROWNS & BRIDGES", h: "Broken or weak tooth? Cap it, keep it.", sub: "A custom cap covers and protects your tooth. A bridge fills a gap. Both look like your own teeth.", chips: ["Looks natural", "Bite with confidence", "Metal-free options"], cta: "Book appointment", scroll: "Scroll to see how" },
      bn: { eyebrow: "ক্রাউন ও ব্রিজ", h: "দাঁত ভেঙেছে? ক্যাপ দিয়ে বাঁচিয়ে নিন।", sub: "মাপমতো ক্যাপ দাঁতটা ঢেকে রক্ষা করে। ব্রিজ ফাঁকা জায়গা ভরে দেয়। দুটোই দেখতে নিজের দাঁতের মতো।", chips: ["দেখতে আসল", "নিশ্চিন্তে কামড়ান", "মেটাল-ফ্রি অপশন"], cta: "অ্যাপয়েন্টমেন্ট নিন", scroll: "স্ক্রল করে দেখুন" },
    },
    options: {
      en: { h: "Which cap is right for you?", foot: "Your dentist picks the material after checking the tooth, your bite and where it sits." },
      bn: { h: "কোন ক্যাপ আপনার জন্য?", foot: "দাঁত, কামড় আর দাঁতের জায়গা দেখে ডাক্তার উপাদান ঠিক করে দেবেন।" },
      items: [
        { icon: Gem,
          en: { name: "E.max", d: "All-ceramic, lets light through like real enamel. The most natural look.", tags: ["Most natural", "Metal-free", "Front teeth"] },
          bn: { name: "E.max", d: "পুরো সিরামিক, আসল এনামেলের মতো আলো ঢোকে। দেখতে সবচেয়ে স্বাভাবিক।", tags: ["সবচেয়ে স্বাভাবিক", "মেটাল-ফ্রি", "সামনের দাঁত"] } },
        { icon: Layers,
          en: { name: "Multilayer Zirconia", d: "Very strong, with a natural shade from neck to tip.", tags: ["Strong + natural", "Metal-free", "Front or back"] },
          bn: { name: "মাল্টিলেয়ার জিরকোনিয়া", d: "খুব মজবুত, গোড়া থেকে মাথা পর্যন্ত স্বাভাবিক রঙের ছায়া।", tags: ["মজবুত ও স্বাভাবিক", "মেটাল-ফ্রি", "সামনে বা পেছনে"] } },
        { icon: ShieldCheck,
          en: { name: "Zirconia", d: "The toughest metal-free option for heavy chewing.", tags: ["Toughest", "Metal-free", "Back teeth"] },
          bn: { name: "জিরকোনিয়া", d: "জোরে চিবানোর জন্য সবচেয়ে শক্ত মেটাল-ফ্রি অপশন।", tags: ["সবচেয়ে শক্ত", "মেটাল-ফ্রি", "পেছনের দাঁত"] } },
        { icon: Crown,
          en: { name: "Porcelain-fused-to-metal", d: "Porcelain over a metal base (Verabond or Rexillium). A proven classic.", tags: ["Proven", "Strong", "Back teeth"] },
          bn: { name: "পোর্সেলিন-ফিউজড-টু-মেটাল", d: "মেটালের ওপর পোর্সেলিন (Verabond বা Rexillium)। বহু বছরের পরীক্ষিত।", tags: ["পরীক্ষিত", "মজবুত", "পেছনের দাঁত"] } },
        { icon: Puzzle,
          en: { name: "Inlay / Onlay", d: "When a full cap is too much: a custom piece fills or covers only the damaged part.", tags: ["Saves more tooth", "Custom-made", "Back teeth"] },
          bn: { name: "ইনলে / অনলে", d: "পুরো ক্যাপ দরকার না হলে: শুধু ক্ষতিগ্রস্ত অংশে মাপমতো একটা টুকরো বসে।", tags: ["দাঁত বেশি বাঁচে", "মাপমতো তৈরি", "পেছনের দাঁত"] } },
      ],
    },
    faq: {
      en: { h: "Crown and bridge questions, answered", qs: [
        ["Will it hurt?", "No. The tooth is numbed before it is shaped. Afterwards it may feel a little sensitive for a few days."],
        ["How many visits?", "Usually two: one to shape the tooth and take the measurement, one to fit the final cap. You wear a temporary cap in between."],
        ["How long does a crown last?", "With good brushing and regular check-ups, many years. Your dentist will tell you what to expect for your tooth."],
        ["Can I do wudu and namaz with a cap?", "Yes. Watch the short video below where our dentist explains it."],
      ] },
      bn: { h: "ক্রাউন ও ব্রিজ নিয়ে প্রশ্নোত্তর", qs: [
        ["ব্যথা লাগবে কি?", "না। দাঁত shape করার আগে অবশ করা হয়। পরে কয়েকদিন একটু শিরশির করতে পারে।"],
        ["কয়বার আসতে হবে?", "সাধারণত দুইবার: একবার দাঁত shape করে মাপ নেওয়া, আরেকবার আসল ক্যাপ বসানো। মাঝের সময়টা অস্থায়ী ক্যাপ থাকে।"],
        ["ক্যাপ কতদিন টেকে?", "ঠিকমতো ব্রাশ আর নিয়মিত চেক-আপে বহু বছর। আপনার দাঁতে কেমন হবে, ডাক্তার বলে দেবেন।"],
        ["ক্যাপ থাকলে কি ওযু-নামাজ হবে?", "হ্যাঁ। নিচের ছোট ভিডিওতে আমাদের ডাক্তার বুঝিয়ে বলেছেন।"],
      ] },
    },
  },
  "dental-implants": {
    hero: {
      img: "/implants/hero.jpg", pos: "70% center", posMobile: "67% center",
      alt: { en: "Smiling woman seeing her new implant tooth in a hand mirror at the dental clinic", bn: "ক্লিনিকে আয়নায় নিজের নতুন ইমপ্লান্ট দাঁত দেখে হাসছেন একজন" },
      en: { eyebrow: "DENTAL IMPLANTS", h: "Missing a tooth? Get one that feels like your own.", sub: "A titanium root and a natural-looking cap. Fixed in place, so you can bite, chew and smile again.", chips: ["Fixed, not removable", "Looks natural", "Lasts for years"], cta: "Book appointment", scroll: "Scroll to see how" },
      bn: { eyebrow: "ডেন্টাল ইমপ্লান্ট", h: "দাঁত নেই? নিজের দাঁতের মতো নতুন দাঁত।", sub: "টাইটেনিয়াম শিকড় আর আসল দাঁতের মতো ক্যাপ। স্থায়ীভাবে বসানো, আবার কামড়ান, চিবোন, হাসুন।", chips: ["খুলতে হয় না", "দেখতে আসল", "টেকে বহু বছর"], cta: "অ্যাপয়েন্টমেন্ট নিন", scroll: "স্ক্রল করে দেখুন" },
    },
    options: {
      en: { h: "Implant, bridge or denture?", foot: "Which one suits you is decided by your dentist after checking your bone and gums." },
      bn: { h: "ইমপ্লান্ট, ব্রিজ নাকি ডেঞ্চার?", foot: "কোনটা আপনার জন্য ঠিক, হাড় আর মাড়ি দেখে ডাক্তার ঠিক করে দেবেন।" },
      items: [
        { icon: Anchor,
          en: { name: "Implant", d: "A titanium root in the bone with a cap on top. Stands on its own, so the teeth beside it stay untouched.", tags: ["Fixed", "Neighbours untouched", "Protects the bone"] },
          bn: { name: "ইমপ্লান্ট", d: "হাড়ে টাইটেনিয়াম শিকড়, ওপরে ক্যাপ। নিজেই দাঁড়িয়ে থাকে, পাশের দাঁতে হাত দিতে হয় না।", tags: ["স্থায়ী", "পাশের দাঁত অক্ষত", "হাড় রক্ষা করে"] } },
        { icon: Link2,
          en: { name: "Bridge", d: "A fixed tooth held by caps on the teeth on both sides. Quicker, but those teeth have to be trimmed.", tags: ["Fixed", "Faster", "Trims neighbours"] },
          bn: { name: "ব্রিজ", d: "দুই পাশের দাঁতে ক্যাপ দিয়ে মাঝখানে স্থায়ী দাঁত। দ্রুত হয়, কিন্তু পাশের দাঁত একটু কাটতে হয়।", tags: ["স্থায়ী", "দ্রুত", "পাশের দাঁত কাটতে হয়"] } },
        { icon: Smile,
          en: { name: "Denture", d: "Removable teeth you take out at night. The simplest option, but it can move while eating.", tags: ["Removable", "Simplest", "Can move"] },
          bn: { name: "ডেঞ্চার", d: "খুলে রাখা যায় এমন দাঁত, রাতে খুলে রাখতে হয়। সবচেয়ে সহজ, কিন্তু খাওয়ার সময় নড়তে পারে।", tags: ["খোলা যায়", "সবচেয়ে সহজ", "নড়তে পারে"] } },
      ],
    },
    faq: {
      en: { h: "Implant questions, answered", qs: [
        ["Does it hurt?", "The area is fully numbed. Most people feel pressure, not pain, and say it was easier than having a tooth pulled. Some soreness for a few days is normal."],
        ["How long does it take?", "Usually 3 to 4 months from screw to final tooth, because the bone needs time to grip it. If bone needs to be built up, it can take longer."],
        ["Am I too old for an implant?", "Age alone is not a problem. What matters is your general health and enough bone. Your dentist checks this first."],
        ["Can I get one if I have diabetes?", "Often yes, if your sugar is well controlled. Tell your dentist so healing can be planned safely."],
        ["How long does an implant last?", "With good brushing and regular check-ups, many years, often a lifetime. Smoking and gum disease are the main risks."],
      ] },
      bn: { h: "ইমপ্লান্ট নিয়ে প্রশ্নোত্তর", qs: [
        ["ব্যথা লাগে?", "জায়গাটা পুরো অবশ করা হয়। বেশিরভাগ মানুষ শুধু চাপ টের পান, বলেন দাঁত তোলার চেয়েও সহজ। কয়েক দিন একটু ব্যথা থাকা স্বাভাবিক।"],
        ["কতদিন লাগে?", "সাধারণত স্ক্রু থেকে শেষ দাঁত পর্যন্ত ৩–৪ মাস, কারণ হাড়ের স্ক্রু আঁকড়ে ধরতে সময় লাগে। হাড় বাড়াতে হলে আরও বেশি।"],
        ["বয়স বেশি হলে করা যায়?", "শুধু বয়স কোনো সমস্যা না। দরকার ভালো শরীর আর যথেষ্ট হাড়। ডাক্তার আগে এটা দেখে নেন।"],
        ["ডায়াবেটিস থাকলে করা যায়?", "সুগার নিয়ন্ত্রণে থাকলে প্রায়ই যায়। ডাক্তারকে জানান, যাতে নিরাপদে প্ল্যান করা যায়।"],
        ["ইমপ্লান্ট কতদিন টেকে?", "ঠিকমতো ব্রাশ আর নিয়মিত চেক-আপ করলে অনেক বছর, প্রায়ই সারাজীবন। ধূমপান আর মাড়ির রোগ বড় ঝুঁকি।"],
      ] },
    },
  },
  fillings: {
    // No Google review mentions fillings (checked 2026-11-06). Reels: the two about cavities without pain.
    proof: { reviews: [], reels: ["1322407359549883", "978095711886393"] },
    hero: {
      img: "/fillings/hero.jpg", pos: "72% center", posMobile: "80% center",
      alt: { en: "Smiling man enjoying an iced drink without tooth sensitivity", bn: "দাঁতে শিরশির ছাড়াই ঠান্ডা শরবত উপভোগ করছেন হাসিমুখে একজন" },
      en: { eyebrow: "COMPOSITE FILLINGS", h: "Cold drinks. No sting.", sub: "Tooth-coloured fillings that stop the cavity and blend right into your smile.", chips: ["Painless", "Usually one visit", "Matched to your shade"], cta: "Book appointment", scroll: "Scroll to see how" },
      bn: { eyebrow: "কম্পোজিট ফিলিং", h: "ঠান্ডা খান, শিরশির ছাড়াই।", sub: "দাঁতের রঙের ফিলিং, যা ক্যাভিটি থামায় আর আপনার হাসির সাথে মিশে যায়।", chips: ["ব্যথাহীন", "সাধারণত এক ভিজিটে", "দাঁতের রঙে মেলানো"], cta: "অ্যাপয়েন্টমেন্ট নিন", scroll: "স্ক্রল করে দেখুন" },
    },
    options: {
      en: { h: "Which filling material?", foot: "Which one you need is decided by your dentist after a check-up." },
      bn: { h: "কোন ধরনের ফিলিং?", foot: "কোনটা আপনার জন্য ঠিক, পরীক্ষার পর ডাক্তার ঠিক করে দেবেন।" },
      items: [
        { icon: Gem,
          en: { name: "International-grade composite", d: "Tooth-coloured composite from Japan, Korea and the USA. Matched to your shade and hardened in seconds with a curing light.", tags: ["Natural colour", "Front & back teeth"] },
          bn: { name: "আন্তর্জাতিক মানের কম্পোজিট", d: "জাপান, কোরিয়া ও USA-র দাঁতের রঙের কম্পোজিট। আপনার দাঁতের শেড মিলিয়ে, আলো দিয়ে কয়েক সেকেন্ডে শক্ত করা হয়।", tags: ["দাঁতের রঙে", "সামনে ও পেছনের দাঁত"] } },
        { icon: ShieldCheck,
          en: { name: "High-strength composite", d: "A stronger composite for back teeth that take heavy chewing forces.", tags: ["Extra strong", "Back teeth"] },
          bn: { name: "হাই-স্ট্রেংথ কম্পোজিট", d: "পেছনের যে দাঁতে চিবানোর চাপ বেশি পড়ে, তার জন্য বেশি মজবুত কম্পোজিট।", tags: ["বেশি মজবুত", "পেছনের দাঁত"] } },
        { icon: Droplets,
          en: { name: "Glass ionomer (GI)", d: "Bonds to the tooth and releases fluoride. Often used near the gumline and for children's teeth.", tags: ["Releases fluoride", "Near the gum"] },
          bn: { name: "গ্লাস আয়নোমার (GI)", d: "দাঁতের সাথে জোড়া লাগে আর ফ্লোরাইড ছাড়ে। প্রায়ই মাড়ির কাছে আর শিশুদের দাঁতে ব্যবহার হয়।", tags: ["ফ্লোরাইড ছাড়ে", "মাড়ির কাছে"] } },
        { icon: Sun,
          en: { name: "Light-cure GI", d: "Glass ionomer that is set with a curing light, so it hardens faster and is ready sooner.", tags: ["Sets fast", "Fluoride"] },
          bn: { name: "লাইট-কিওর GI", d: "আলো দিয়ে শক্ত করা গ্লাস আয়নোমার, তাই দ্রুত সেট হয়।", tags: ["দ্রুত সেট হয়", "ফ্লোরাইড"] } },
      ],
    },
    faq: {
      en: { h: "Filling questions, answered", qs: [
        ["Will it hurt?", "Most fillings are done with a local anaesthetic, so you feel pressure but not pain. Very small, shallow cavities may not need an injection at all."],
        ["How long does it take?", "Usually one visit. The time depends on the size and number of fillings; your dentist will tell you at the check-up."],
        ["When can I eat after a filling?", "A composite filling is fully hardened with light before you leave. You can eat once the numbness wears off, usually within 1–3 hours. Until then, take care not to bite your cheek or lip."],
        ["How long does a filling last?", "With good brushing, flossing and regular check-ups, a well-placed composite filling usually lasts many years. Grinding, very hard foods and new decay around it can shorten its life."],
      ] },
      bn: { h: "ফিলিং নিয়ে প্রশ্নোত্তর", qs: [
        ["ব্যথা লাগবে কি?", "বেশিরভাগ ফিলিং লোকাল অ্যানেস্থেশিয়া দিয়ে করা হয়, তাই চাপ টের পাবেন কিন্তু ব্যথা নয়। খুব ছোট ও অগভীর ক্যাভিটিতে অনেক সময় ইনজেকশনই লাগে না।"],
        ["কতক্ষণ লাগে?", "সাধারণত এক ভিজিটেই হয়ে যায়। সময় নির্ভর করে ফিলিং কত বড় আর কয়টা তার ওপর; চেক-আপের সময় ডাক্তার জানিয়ে দেবেন।"],
        ["ফিলিংয়ের পর কখন খেতে পারব?", "কম্পোজিট ফিলিং আলো দিয়ে পুরো শক্ত করেই চেম্বার থেকে ছাড়া হয়। অবশ ভাব কেটে গেলেই খেতে পারবেন, সাধারণত ১–৩ ঘণ্টার মধ্যে। ততক্ষণ গাল বা ঠোঁটে কামড় না লাগে, খেয়াল রাখবেন।"],
        ["ফিলিং কতদিন টেকে?", "ঠিকমতো ব্রাশ, ফ্লস আর নিয়মিত চেক-আপ করলে ভালোভাবে করা কম্পোজিট ফিলিং সাধারণত অনেক বছর টেকে। দাঁত কিড়মিড়, খুব শক্ত খাবার বা চারপাশে নতুন ক্ষয় হলে আয়ু কমে যেতে পারে।"],
      ] },
    },
  },
};

/* Pure-CSS motion for pages with `motion: true`: cards and FAQ rows rise in as they scroll into view
   (scroll-driven, so no JS), icons wobble and lift on hover, an opened answer slides down. */
const MOTION_CSS = `
@supports (animation-timeline: view()){
.svc-motion .mo-card,.svc-motion details{animation:moRise linear both;animation-timeline:view();animation-range:entry 0% entry 70%}
}
@keyframes moRise{from{opacity:0;transform:translateY(36px) scale(.97)}to{opacity:1;transform:none}}
.svc-motion .mo-card{transition:transform .3s,box-shadow .3s}
.svc-motion .mo-card:hover{transform:translateY(-4px)}
.svc-motion .mo-card:hover .mo-ic{animation:moWob .6s ease}
.svc-motion .mo-ic{animation:moBreath 3.2s ease-in-out infinite}
@keyframes moBreath{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
@keyframes moWob{0%,100%{transform:rotate(0)}25%{transform:rotate(-14deg) scale(1.12)}75%{transform:rotate(10deg) scale(1.12)}}
.svc-motion details[open] p{animation:moOpen .35s ease-out}
@keyframes moOpen{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion: reduce){.svc-motion *{animation:none!important;transition:none!important}}
`;

export function ServiceOptions({ slug, lang }: { slug: string; lang: Lang }) {
  const o = SERVICE_EXTRAS[slug]?.options;
  if (!o) return null;
  const mo = SERVICE_EXTRAS[slug]?.motion;
  return (
    <div className={mo ? "svc-motion" : undefined}>
      {mo && <style>{MOTION_CSS}</style>}
      <h2 className="font-display text-3xl text-[var(--ink)] md:text-4xl">{o[lang].h}</h2>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {o.items.map((it, k) => {
          const I = it.icon;
          const c = it[lang];
          return (
            <li key={it.en.name} className={`${o.items.length % 2 && k === o.items.length - 1 ? "sm:col-span-2 " : ""}mo-card rounded-3xl border border-[var(--ink)]/10 bg-white p-6 transition-shadow hover:shadow-[0_10px_30px_rgba(0,0,0,.08)]`}>
              <span className="mo-ic grid h-11 w-11 place-items-center rounded-full bg-[var(--green-100)] text-[var(--green-700)]"><I className="h-5 w-5" strokeWidth={1.75} /></span>
              <h3 className="mt-4 text-lg font-semibold text-[var(--ink)]">{c.name}</h3>
              <p className="mt-2 text-[var(--ink-60)]">{c.d}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {c.tags.map((tg) => <span key={tg} className="rounded-full bg-[var(--green-100)] px-3 py-1 text-xs font-semibold text-[var(--green-700)]">{tg}</span>)}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-6 text-sm text-[var(--ink-60)]">{o[lang].foot}</p>
    </div>
  );
}

export function ServiceFaq({ slug, lang }: { slug: string; lang: Lang }) {
  const f = SERVICE_EXTRAS[slug]?.faq;
  if (!f) return null;
  const mo = SERVICE_EXTRAS[slug]?.motion;
  return (
    <section className={`${mo ? "svc-motion " : ""}bg-[var(--cream)] px-4 py-16 md:px-8 md:py-24`}>
      {mo && <style>{MOTION_CSS}</style>}
      <div className="mx-auto max-w-4xl">
        <h2 className="font-display text-4xl text-[var(--ink)] md:text-5xl">{f[lang].h}</h2>
        <div className="mt-10">
          {f[lang].qs.map(([q, a]) => (
            <details key={q} className="group border-t border-[var(--ink)]/15 py-5 last:border-b">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold text-[var(--ink)] md:text-xl">
                {q}<span className="text-2xl text-[var(--green-700)] transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 max-w-2xl text-[var(--ink-60)]">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
