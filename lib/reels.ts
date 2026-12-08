// Real Facebook reels from https://www.facebook.com/OneSmileDL/reels/ (public, collected 2026-11-06).
// "views" = view count shown on Facebook that day. Sorted by views, highest first.
const RAW: [string, string][] = [
  ["1406616484921533", "1.8K"], ["1615371880217598", "1.3K"], ["914474514613821", "1.1K"], ["28033426899682766", "976"],
  ["1006734392232703", "898"], ["1294079259176800", "890"], ["1415902249969919", "787"], ["1573232600875468", "679"],
  ["978095711886393", "569"], ["1840341053604869", "536"], ["2490859921421853", "508"], ["1732801591246479", "481"],
  ["910842291578861", "475"], ["1291575303051423", "445"], ["2072113410090395", "437"], ["1593932662096839", "422"],
  ["1541367727714734", "418"], ["2697678553916110", "414"], ["1456602502819945", "407"], ["1410950440911218", "403"],
  ["1876227476686537", "377"], ["1322407359549883", "337"], ["1603903407972905", "336"], ["1740253403656009", "316"],
  ["2540601139710904", "308"], ["2038977133656710", "289"], ["3060083477670056", "251"], ["906427991829997", "228"],
  ["4568357863380360", "214"], ["2459028334510873", "202"],
];

export const REELS = RAW.map(([id, views]) => ({
  id,
  views,
  url: `https://www.facebook.com/reel/${id}`,
  embed: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(`https://www.facebook.com/reel/${id}`)}&show_text=false&width=270&height=480&t=0`,
}));

/* Topic of each reel, read from its real public Facebook caption (og:description) on 2026-11-06.
   Used to show only relevant reels on service pages. Do not guess a topic: re-read the caption. */
export const REEL_TOPICS: Record<string, { topic: string; caption: string }> = {
  "1322407359549883": { topic: "cavity-no-pain", caption: "দাঁতের ব্যাথা নাই, মানেই কি আপনার দাঁত ভালো আছে ?" },
  "978095711886393": { topic: "cavity-no-pain", caption: "দাঁতের ব্যথায় কি দাঁত খারাপের একমাত্র লক্ষণ ?" },
  "1541367727714734": { topic: "toothache", caption: "দাঁতের ব্যথায় ভুলেও কি কি কাজ করবেন না ?" },
  "3060083477670056": { topic: "root-canal", caption: "Is Root canal treatment painful?" },
  "1740253403656009": { topic: "root-canal", caption: "রুট ক্যানেল চিকিৎসা করলে কি দাঁত মরে যায় ?" },
  "1603903407972905": { topic: "root-canal", caption: "Does Root canal treatment makes the teeth dead ?" },
  "1840341053604869": { topic: "root-canal", caption: "রুট ক্যানেল করার পরেও কি আপনার দাতে ব্যথা হচ্ছে ?" },
  "28033426899682766": { topic: "root-canal", caption: "আমার দাঁতে কোনো ব্যথা নেই কিন্তু আমার রুট ক্যানেল কি লাগতে পারে ?" },
  "1876227476686537": { topic: "crowns", caption: "দাঁতে ক্যাপ থাকলে কি ওযু হবে কিংবা নামাজ হবে ?" },
  "2072113410090395": { topic: "gum", caption: "Gum bleeding ?" },
  "1732801591246479": { topic: "wisdom-tooth", caption: "Wisdom teeth pain ।" },
  "1291575303051423": { topic: "children", caption: "সময়ের আগে বাচ্চাদের দাঁত ফেলে দিলে কি হয় ?" },
  "1294079259176800": { topic: "children", caption: "বাচ্চাদের দাঁত নিয়ে আমাদের খুব কমন একটা ভুল ধারণা" },
  "906427991829997": { topic: "children", caption: "বাচ্চাদের সময়ের আগে দাঁত ফেলার সতর্কতা" },
  "4568357863380360": { topic: "children", caption: "আপনি কি আপনার সন্তানের প্রথম দাতের চেক আপ নিয়ে চিন্তিত ?" },
  "2459028334510873": { topic: "orthodontics", caption: "আপনি কি আপনার সন্তানের আঁকাবাঁকা দাঁত নিয়ে চিন্তিত?" },
  "1456602502819945": { topic: "smile-makeover", caption: "যখন হাসলে দাঁতগুলো একটু হলদে বা ভাঙা-চুরা লাগে…" },
  "2490859921421853": { topic: "whitening", caption: "পার্পল টুথপেস্ট কি আসলেই দাঁত সাদা করে।" },
};
