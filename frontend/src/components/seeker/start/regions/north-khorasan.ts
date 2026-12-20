// © OpenStreetMap contributors, ODbL 1.0, https://www.openstreetmap.org/copyright
import type { CityDetails } from "../start-regions"

export default {
  بجنورد: {
    landmark: { name: "ساختمان مفخم", at: [57.3337, 37.4836] },
    areas: [
      { name: "فرهنگیان", at: [57.3455, 37.4568] },
      { name: "شاهد", at: [57.3086, 37.4728] },
      { name: "ملکش", at: [57.3131, 37.4538] },
      { name: "شهرک الغدیر", at: [57.3182, 37.4479] },
      { name: "شهرک امام خمینی", at: [57.292, 37.4767] },
      { name: "جوادالائمه", at: [57.3414, 37.4897] },
      { name: "امیریه", at: [57.3263, 37.4787] },
      { name: "قیام", at: [57.326, 37.4733] },
      { name: "دوچنار", at: [57.3274, 37.4755] },
      { name: "مهندسان", at: [57.3317, 37.4656] },
      { name: "تختی", at: [57.3311, 37.4859] },
    ],
    places: [
      { name: "میدان کارگر", at: [57.3289, 37.4721], landmark: true },
      { name: "پارک شهر", at: [57.3435, 37.472], landmark: true },
      { name: "پارک آذری", at: [57.321, 37.4761], landmark: true },
      { name: "میدان فردوسی", at: [57.3235, 37.4743], landmark: true },
      { name: "پارک فردوسی", at: [57.3217, 37.4735], landmark: true },
      { name: "میدان تختی", at: [57.3324, 37.4878], landmark: true },
    ],
  },
  شیروان: {
    landmark: { name: "میدان انقلاب اسلامی", at: [57.9301, 37.3954] },
    areas: [
      { name: "زیباشهر", at: [57.9276, 37.4092] },
      { name: "سجادشهر", at: [57.9486, 37.3889] },
      { name: "فرهنگیان", at: [57.9291, 37.3988] },
      { name: "پنج‌راه", at: [57.9223, 37.4059] },
    ],
    places: [
      { name: "میدان شهدا", at: [57.9412, 37.393], landmark: true },
      { name: "پارک دانش", at: [57.9387, 37.3878], landmark: true },
      { name: "پارک شهید فهمیده", at: [57.9372, 37.3936], landmark: true },
      { name: "میدان دانش آموز", at: [57.9242, 37.3913], landmark: true },
      { name: "میدان دفاع مقدس", at: [57.9212, 37.3993], landmark: true },
      { name: "پارک جنگلی بهشتی", at: [57.9217, 37.394], landmark: true },
    ],
  },
  اسفراین: {
    landmark: { name: "مسجد جامع قدیم", at: [57.5075, 37.0775] },
    areas: [
      { name: "شهرک پارتان", at: [57.5347, 37.0628] },
      { name: "شهرک مقاومت", at: [57.5282, 37.0796] },
      { name: "شهرک بسیج", at: [57.5431, 37.0518] },
      { name: "کوی پردیس", at: [57.5089, 37.0789] },
      { name: "مسکن مهر همت دلاوران", at: [57.5294, 37.0691] },
    ],
    places: [
      { name: "پارک ملت", at: [57.513, 37.0813], landmark: true },
      { name: "بوستان کودک", at: [57.5087, 37.0809], landmark: true },
      { name: "میدان نه دی", at: [57.5003, 37.0739], landmark: true },
      { name: "میدان حافظ", at: [57.5125, 37.0853], landmark: true },
      { name: "میدان توحید", at: [57.4976, 37.0826], landmark: true },
      { name: "میدان قائم", at: [57.5, 37.0858], landmark: true },
    ],
  },
} satisfies Record<string, CityDetails>
