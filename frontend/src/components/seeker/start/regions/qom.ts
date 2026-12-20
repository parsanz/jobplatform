// © OpenStreetMap contributors, ODbL 1.0, https://www.openstreetmap.org/copyright
import type { CityDetails } from "../start-regions"

export default {
  قم: {
    landmark: { name: "حرم حضرت معصومه", at: [50.8789, 34.6416] },
    areas: [
      { name: "صفائیه", at: [50.8721, 34.6362] },
      { name: "چهارمردان", at: [50.8885, 34.6377] },
      { name: "ارم", at: [50.8804, 34.6424] },
      { name: "سالاریه", at: [50.8471, 34.6116] },
      { name: "عشقعلی", at: [50.8814, 34.6394] },
      { name: "قم نو", at: [50.8748, 34.6446] },
      { name: "گذر قلعه", at: [50.8843, 34.6366] },
      { name: "لبچال", at: [50.8904, 34.6404] },
      { name: "خاکفرج", at: [50.8853, 34.6517] },
      { name: "جوی شور", at: [50.8768, 34.6337] },
      { name: "خندق", at: [50.8846, 34.6344] },
      { name: "میدان نو", at: [50.8795, 34.6466] },
    ],
    places: [
      { name: "موزه صنایع دستی", at: [50.8892, 34.6478], landmark: true },
      { name: "مسجد جامع الکلمة", at: [50.8835, 34.6318], landmark: true },
      { name: "بوستان دی", at: [50.8897, 34.6462], landmark: true },
      { name: "میدان سعیدی", at: [50.878, 34.65], landmark: true },
      { name: "بوستان حکیم", at: [50.8804, 34.6341], landmark: true },
      { name: "پارک بلوار بهار", at: [50.8751, 34.6409], landmark: true },
    ],
  },
} satisfies Record<string, CityDetails>
