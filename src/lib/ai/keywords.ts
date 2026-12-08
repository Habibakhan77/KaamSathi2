/**
 * Trade keywords (English, Urdu, Pashto, Roman Urdu) used by the rule-based
 * parser. Kept in its own module, free of server-only code, so client
 * components (the navbar search) can use it too.
 */
export const CATEGORY_KEYWORDS: Record<string, string[]> = {
  "ac-technician": [
    "ac", "air conditioner", "inverter", "cooling", "thand", "gas", "chilling", "compressor", "leakage",
    "outdoor unit", "indoor", "trip", "r410", "r32",
    "اے سی", "ٹھنڈک", "کولنگ", "گیس", "کمپریسر", "انورٹر", "ټرپ",
    "د اے سي", "یخوالی", "ګیس"
  ],
  "electrician": [
    "electric", "bijli", "wiring", "short circuit", "breaker", "switch", "socket", "light", "fan", "pankha",
    "ups", "spark", "smell", "fuse", "3 phase", "voltage",
    "بجلی", "وائرنگ", "شارٹ سرکٹ", "بریکر", "سوئچ", "پنکھا", "تاریں", "جھٹکا",
    "برېښنا", "تارونه", "سویچ", "شارټ"
  ],
  "plumber": [
    "plumber", "pipe", "paani", "leak", "tap", "mixer", "tanki", "drain", "toilet", "washroom", "flush",
    "commode", "geyser", "water motor", "pump",
    "پلمبر", "پانی", "پائپ", "لیکج", "نل", "ٹوٹی", "گیزر", "ٹینک", "موٹر",
    "نل ساز", "اوبه", "لیکیدل", "ټانکي"
  ],
  "carpenter": [
    "carpenter", "wood", "lakri", "door", "darwaza", "lock", "taala", "kundi", "cupboard", "almari",
    "kitchen", "cabinet", "polish", "furniture", "sofa",
    "کارپینٹر", "بڑھئی", "لکڑی", "دروازہ", "تالا", "الماری", "فرنیچر", "پالش",
    "ترکاڼ", "لرګی", "دروازه", "قلف"
  ],
  "solar": [
    "solar", "plate", "panel", "hybrid inverter", "battery", "net metering", "solar angle", "watt",
    "سولر", "پلیٹ", "انورٹر", "بیٹری", "نیٹ میٹرنگ",
    "لمریز", "سولر پلیټ", "بیټرۍ"
  ],
  "painter": [
    "paint", "color", "rang", "seelan", "putty", "distemper", "weather sheet", "emulsion", "wall",
    "پینٹ", "رنگ", "سیلن", "پٹین", "دیواریں",
    "رنګمال", "رنګ", "دیوالونه"
  ],
  "nanny": [
    // Phrases only: the parser matches substrings, so short words such as
    // "aya" would also hit "gaya" / "aaya".
    "nanny", "babysitter", "baby sitter", "child care", "childcare", "bachon ki dekh bhal",
    "bachon ki dekhbhal", "home care", "elderly care", "caregiver",
    "نینی", "بے بی سٹر", "بچوں کی دیکھ بھال", "گھریلو دیکھ بھال",
    "د ماشومانو ساتنه", "ماشومان ساتل"
  ],
  "appliance": [
    "fridge", "refrigerator", "washing machine", "microwave", "oven", "dispenser",
    "فریج", "واشنگ مشین", "مائیکرو ویو", "اوون", "ڈسپنسر",
    "یخچال", "د جامو مینځلو مشین"
  ],
};
