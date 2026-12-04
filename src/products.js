// Demo catalogue for a fictional laptop brand. Prices in GBP, including 20% VAT.
export const PRODUCTS = [
  { id: "air-13", name: "Volt Air 13", category: "Ultrabook", tagline: "Featherweight all-day laptop", price: 849, ram: 16, storage: 512, screen: 13.3, weight: 1.05, battery: 17, cpu: "8-core, 4.4 GHz", colour: "#d9dbe0", featured: 1, isNew: true },
  { id: "air-15", name: "Volt Air 15", category: "Ultrabook", tagline: "Big screen, still light", price: 1049, ram: 16, storage: 1024, screen: 15.3, weight: 1.42, battery: 16, cpu: "8-core, 4.4 GHz", colour: "#2f3a4a", featured: 4 },
  { id: "pro-14", name: "Volt Pro 14", category: "Creator", tagline: "Colour-accurate OLED for makers", price: 1699, ram: 32, storage: 1024, screen: 14.5, weight: 1.55, battery: 14, cpu: "12-core, 5.0 GHz", colour: "#1b1d22", featured: 2, isNew: true },
  { id: "pro-16", name: "Volt Pro 16", category: "Creator", tagline: "Desktop power, laptop body", price: 2399, ram: 64, storage: 2048, screen: 16.2, weight: 2.1, battery: 12, cpu: "16-core, 5.2 GHz", colour: "#3b3f47", featured: 6 },
  { id: "flux-15", name: "Flux 15 Gaming", category: "Gaming", tagline: "240 Hz screen, RTX-class graphics", price: 1299, ram: 16, storage: 1024, screen: 15.6, weight: 2.3, battery: 6, cpu: "10-core, 4.9 GHz", colour: "#ff5a1f", featured: 3 },
  { id: "flux-17", name: "Flux 17 Gaming", category: "Gaming", tagline: "17-inch arena machine", price: 1899, ram: 32, storage: 2048, screen: 17.3, weight: 2.9, battery: 5, cpu: "14-core, 5.3 GHz", colour: "#c2271b", featured: 8 },
  { id: "flip-14", name: "Flip 14", category: "2-in-1", tagline: "Laptop, tablet and pen in one", price: 949, ram: 16, storage: 512, screen: 14.0, weight: 1.38, battery: 13, cpu: "8-core, 4.2 GHz", colour: "#7a8f7c", featured: 5 },
  { id: "flip-13", name: "Flip 13 Lite", category: "2-in-1", tagline: "Pocket-friendly convertible", price: 599, ram: 8, storage: 256, screen: 13.3, weight: 1.2, battery: 12, cpu: "6-core, 3.9 GHz", colour: "#e8c9a4", featured: 9 },
  { id: "work-14", name: "WorkBook 14", category: "Business", tagline: "Secure, repairable, built for teams", price: 1149, ram: 16, storage: 512, screen: 14.0, weight: 1.33, battery: 15, cpu: "10-core, 4.6 GHz", colour: "#20262e", featured: 7 },
  { id: "work-16", name: "WorkBook 16", category: "Business", tagline: "Numeric keypad, two USB-C docks", price: 1299, ram: 32, storage: 1024, screen: 16.0, weight: 1.79, battery: 14, cpu: "12-core, 4.8 GHz", colour: "#4b5563", featured: 11 },
  { id: "edu-14", name: "Volt Edu 14", category: "Student", tagline: "Everything a degree needs", price: 449, ram: 8, storage: 256, screen: 14.0, weight: 1.45, battery: 11, cpu: "4-core, 3.6 GHz", colour: "#5aa9e6", featured: 10, isNew: true },
  { id: "edu-15", name: "Volt Edu 15 Plus", category: "Student", tagline: "More memory for coding and data", price: 649, ram: 16, storage: 512, screen: 15.6, weight: 1.7, battery: 10, cpu: "8-core, 4.0 GHz", colour: "#9b8ce6", featured: 12 },
];

export const CATEGORIES = ["Ultrabook", "Creator", "Gaming", "2-in-1", "Business", "Student"];
