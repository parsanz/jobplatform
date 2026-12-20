// © OpenStreetMap contributors, ODbL 1.0, https://www.openstreetmap.org/copyright
import type { CityDetails } from "../start-regions"

export default {
  یاسوج: {
    landmark: { name: "پل سوم بشار", at: [51.5811, 30.646] },
    areas: [
      { name: "امامت", at: [51.5834, 30.6634] },
      { name: "شاهد", at: [51.586, 30.6718] },
      { name: "تختی", at: [51.5799, 30.676] },
      { name: "معلم", at: [51.5929, 30.6696] },
      { name: "شهرک جهاد", at: [51.5703, 30.6699] },
      { name: "شهدا", at: [51.5923, 30.6747] },
      { name: "زیرتل", at: [51.5856, 30.6568] },
      { name: "بازار", at: [51.5974, 30.6672] },
      { name: "کیان شهر", at: [51.5745, 30.6567] },
      { name: "دولت آباد", at: [51.5693, 30.6765] },
      { name: "ارم", at: [51.5963, 30.6756] },
      { name: "گلستان", at: [51.5958, 30.6593] },
    ],
    places: [
      { name: "موزه یاسوج", at: [51.5929, 30.6636], landmark: true },
      { name: "مسجد جامع صاحب‌الزمان", at: [51.5999, 30.6644], landmark: true },
      { name: "میدان انقلاب", at: [51.5797, 30.6673], landmark: true },
      { name: "پارک کودکان", at: [51.5885, 30.6688], landmark: true },
      { name: "میدان اول شهرک", at: [51.5769, 30.6635], landmark: true },
      { name: "میدان دوم شهرک", at: [51.5747, 30.6638], landmark: true },
    ],
  },
  دوگنبدان: {
    landmark: { name: "پارک قوری", at: [50.7924, 30.3619] },
    areas: [
      { name: "رادک", at: [50.8016, 30.3497] },
      { name: "شهرک غدیر", at: [50.7963, 30.3685] },
      { name: "شهرک نفت", at: [50.8229, 30.3659] },
      { name: "رزمندگان", at: [50.7878, 30.374] },
      { name: "مسکن ملی آپادانا", at: [50.8094, 30.3732] },
    ],
    places: [
      { name: "میدان شفا", at: [50.7978, 30.3517], landmark: true },
      { name: "میدان امام", at: [50.7861, 30.3563], landmark: true },
      { name: "پارک شهید رجایی", at: [50.7948, 30.3535], landmark: true },
      { name: "میدان الله", at: [50.8026, 30.3601], landmark: true },
      { name: "میدان آزادگان", at: [50.7951, 30.3629], landmark: true },
      { name: "پارک آزادی", at: [50.8006, 30.3632], landmark: true },
    ],
  },
  دهدشت: {
    landmark: { name: "کاروانسرای دهدشت", at: [50.5613, 30.7882] },
    areas: [
      { name: "شاهد", at: [50.5554, 30.7973] },
      { name: "زیرتل", at: [50.5648, 30.7885] },
      { name: "امامزاده جابر", at: [50.5629, 30.7905] },
      { name: "کارگر", at: [50.5583, 30.7931] },
      { name: "مفتح شمالی", at: [50.5608, 30.7919] },
    ],
    places: [
      { name: "میدان سپاه", at: [50.5641, 30.7929], landmark: true },
      { name: "میدان جهاد", at: [50.5693, 30.7957], landmark: true },
      { name: "میدان بسیج", at: [50.5669, 30.7865], landmark: true },
      { name: "پارک آزادگان", at: [50.5564, 30.7978], landmark: true },
      { name: "پارک شهید دستغیب", at: [50.5571, 30.7882], landmark: true },
      { name: "میدان شهید شیرودی", at: [50.5619, 30.8025], landmark: true },
    ],
  },
} satisfies Record<string, CityDetails>
