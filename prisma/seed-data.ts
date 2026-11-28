/**
 * Sample catalogue for development (npm run db:seed). Everything here is
 * placeholder content for a sportswear shop — replace it with the real
 * products from the admin panel. Prices are in Toman.
 *
 * `costPrice` = قیمت خرید فروشگاه, `price` = قیمت فروش فروشگاه.
 */

export const CATEGORIES = [
  {
    slug: "leggings",
    title: "لگینگ و ساپورت",
    description: "ساپورت‌های فنی برای دویدن، یوگا و باشگاه.",
    sortOrder: 1,
  },
  {
    slug: "tops",
    title: "تی‌شرت و تاپ",
    description: "تی‌شرت و تاپ‌های سبک و خنک برای تمرین.",
    sortOrder: 2,
  },
  {
    slug: "hoodies",
    title: "هودی و گرمکن",
    description: "هودی، سویشرت و گرمکن برای گرم‌کردن و روزهای سرد.",
    sortOrder: 3,
  },
  {
    slug: "shorts",
    title: "شورت ورزشی",
    description: "شورت‌های سبک برای دویدن و تمرین.",
    sortOrder: 4,
  },
];

export const SIZES = [
  { name: "S", description: "دور سینه ۸۸ · دور کمر ۷۲ · قد ۱۶۵", sortOrder: 1 },
  { name: "M", description: "دور سینه ۹۴ · دور کمر ۷۸ · قد ۱۷۰", sortOrder: 2 },
  { name: "L", description: "دور سینه ۱۰۰ · دور کمر ۸۴ · قد ۱۷۵", sortOrder: 3 },
  { name: "XL", description: "دور سینه ۱۰۶ · دور کمر ۹۰ · قد ۱۸۰", sortOrder: 4 },
  { name: "XXL", description: "دور سینه ۱۱۲ · دور کمر ۹۶ · قد ۱۸۵", sortOrder: 5 },
];

type SeedProduct = {
  slug: string;
  name: string;
  description: string;
  materialCare: string;
  /** قیمت فروش */
  price: number;
  /** قیمت خرید */
  costPrice: number;
  compareAtPrice?: number;
  categorySlug: string;
  isNew?: boolean;
  isFeatured?: boolean;
  rating: number;
  colors: { name: string; hex: string }[];
};

const CARE =
  "شست‌وشو با آب سرد و چرخه‌ی ملایم. از سفیدکننده استفاده نکنید. در سایه خشک شود. اتو نشود.";

export const PRODUCTS: SeedProduct[] = [
  {
    slug: "aero-run-leggings",
    name: "ساپورت دویدن ایرو",
    description:
      "ساپورت فنی با پارچه‌ی کشسان چهارطرفه و کمربند پهن که هنگام دویدن سر نمی‌خورد. جیب کوچک پشت کمر برای کلید و کارت.",
    materialCare: `۸۰٪ پلی‌آمید، ۲۰٪ الاستان. ${CARE}`,
    price: 1_450_000,
    costPrice: 890_000,
    categorySlug: "leggings",
    isNew: true,
    isFeatured: true,
    rating: 4.7,
    colors: [
      { name: "مشکی", hex: "#111111" },
      { name: "طوسی", hex: "#6b6b6b" },
    ],
  },
  {
    slug: "flex-studio-leggings",
    name: "ساپورت استودیو فلکس",
    description:
      "ساپورت کمر بلند برای یوگا و پیلاتس؛ پارچه‌ی نرم و بدون بازتاب با دوخت تخت که اذیت نمی‌کند.",
    materialCare: `۷۵٪ نایلون، ۲۵٪ الاستان. ${CARE}`,
    price: 1_280_000,
    costPrice: 780_000,
    compareAtPrice: 1_490_000,
    categorySlug: "leggings",
    isFeatured: true,
    rating: 4.6,
    colors: [
      { name: "مشکی", hex: "#111111" },
      { name: "سرمه‌ای", hex: "#1f2a44" },
    ],
  },
  {
    slug: "core-training-tee",
    name: "تی‌شرت تمرین کور",
    description:
      "تی‌شرت سبک با پارچه‌ی تنفس‌پذیر و خشک‌شونده؛ برش راحت برای حرکات پرفشار.",
    materialCare: `۹۰٪ پلی‌استر، ۱۰٪ الاستان. ${CARE}`,
    price: 690_000,
    costPrice: 410_000,
    categorySlug: "tops",
    isNew: true,
    isFeatured: true,
    rating: 4.5,
    colors: [
      { name: "سفید", hex: "#f2f2f2" },
      { name: "مشکی", hex: "#111111" },
      { name: "طوسی", hex: "#8a8a8a" },
    ],
  },
  {
    slug: "pace-run-singlet",
    name: "رکابی دویدن پیس",
    description:
      "رکابی فوق‌سبک با ساختار مشبک پشت برای تهویه‌ی بهتر در دویدن‌های طولانی.",
    materialCare: `۱۰۰٪ پلی‌استر بازیافتی. ${CARE}`,
    price: 540_000,
    costPrice: 320_000,
    categorySlug: "tops",
    rating: 4.4,
    colors: [
      { name: "مشکی", hex: "#111111" },
      { name: "سفید", hex: "#f2f2f2" },
    ],
  },
  {
    slug: "studio-seamless-top",
    name: "تاپ بدون‌درز استودیو",
    description:
      "تاپ بدون درز با حمایت متوسط و پارچه‌ی کشی نرم؛ مناسب یوگا و تمرین‌های سبک.",
    materialCare: `۸۶٪ نایلون، ۱۴٪ الاستان. ${CARE}`,
    price: 620_000,
    costPrice: 370_000,
    categorySlug: "tops",
    isNew: true,
    rating: 4.6,
    colors: [
      { name: "مشکی", hex: "#111111" },
      { name: "کرم", hex: "#d9cfc3" },
    ],
  },
  {
    slug: "base-zip-hoodie",
    name: "هودی زیپ‌دار بیس",
    description:
      "هودی زیپ‌دار با پارچه‌ی فرنچ‌تری نرم و یقه‌ی بلند؛ برای گرم‌کردن قبل از تمرین و رفت‌وآمد.",
    materialCare: `۸۰٪ پنبه، ۲۰٪ پلی‌استر. ${CARE}`,
    price: 1_690_000,
    costPrice: 1_040_000,
    categorySlug: "hoodies",
    isFeatured: true,
    rating: 4.8,
    colors: [
      { name: "مشکی", hex: "#111111" },
      { name: "طوسی ملانژ", hex: "#9a9a9a" },
    ],
  },
  {
    slug: "warmup-track-jacket",
    name: "گرمکن ورزشی وارم‌آپ",
    description:
      "ژاکت گرمکن سبک و بادگیر با جیب‌های زیپ‌دار و یقه‌ی ایستاده.",
    materialCare: `۱۰۰٪ پلی‌استر. ${CARE}`,
    price: 1_850_000,
    costPrice: 1_150_000,
    compareAtPrice: 2_090_000,
    categorySlug: "hoodies",
    rating: 4.5,
    colors: [
      { name: "مشکی", hex: "#111111" },
      { name: "سرمه‌ای", hex: "#1f2a44" },
    ],
  },
  {
    slug: "crew-sweatshirt",
    name: "سویشرت یقه‌گرد کرو",
    description:
      "سویشرت ساده و راحت با آستر نرم؛ انتخابی همه‌روزه برای بعد از تمرین.",
    materialCare: `۸۰٪ پنبه، ۲۰٪ پلی‌استر. ${CARE}`,
    price: 1_390_000,
    costPrice: 850_000,
    categorySlug: "hoodies",
    isNew: true,
    rating: 4.4,
    colors: [
      { name: "طوسی ملانژ", hex: "#9a9a9a" },
      { name: "مشکی", hex: "#111111" },
    ],
  },
  {
    slug: "sprint-5-shorts",
    name: "شورت دویدن اسپرینت",
    description:
      "شورت سبک با زیرپوش داخلی و جیب کوچک زیپ‌دار؛ طول ۵ اینچ برای حرکت آزاد.",
    materialCare: `۱۰۰٪ پلی‌استر. ${CARE}`,
    price: 580_000,
    costPrice: 340_000,
    categorySlug: "shorts",
    isNew: true,
    isFeatured: true,
    rating: 4.5,
    colors: [
      { name: "مشکی", hex: "#111111" },
      { name: "سرمه‌ای", hex: "#1f2a44" },
    ],
  },
  {
    slug: "gym-7-shorts",
    name: "شورت باشگاه جیم",
    description:
      "شورت گشاد و راحت برای تمرین قدرتی؛ پارچه‌ی چهارطرفه و کمر کش‌دار با بند.",
    materialCare: `۹۲٪ پلی‌استر، ۸٪ الاستان. ${CARE}`,
    price: 640_000,
    costPrice: 390_000,
    compareAtPrice: 760_000,
    categorySlug: "shorts",
    rating: 4.3,
    colors: [
      { name: "مشکی", hex: "#111111" },
      { name: "طوسی", hex: "#6b6b6b" },
    ],
  },
];

export const DEMO_REVIEWERS = [
  "علی رضایی",
  "سارا محمدی",
  "مهدی احمدی",
  "نیلوفر کریمی",
  "امیر حسینی",
];

export const DEMO_COMMENTS = [
  "کیفیت پارچه عالیه و سایزبندی دقیقه.",
  "برای دویدن خیلی راحته و بعد از چند بار شست‌وشو هم شکلش حفظ شد.",
  "دوخت تمیز و پارچه‌ی خنک؛ راضی‌ام.",
  "ارسال سریع بود و بسته‌بندی مرتب.",
  "نسبت به قیمتش واقعاً ارزش داره.",
];
