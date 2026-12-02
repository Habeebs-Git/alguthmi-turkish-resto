/* =========================================================
   ALGUTHMI TURKISH RESTO — CENTRAL CONFIGURATION
   Edit business details and the menu here. The page reads
   everything below at load time.
   ========================================================= */
window.SITE = {
  name: "AlGuthmi Turkish Resto",
  tagline: "Turkish Resto · Kababs · Grill · Arabian",
  phoneDisplay: "+91 86867 87814",
  phoneTel: "+918686787814",
  // Confirm with the owner that this number is registered on WhatsApp before production launch.
  whatsappEnabled: true,
  whatsappNumber: "918686787814",
  whatsappMessage: "Hello AlGuthmi Turkish Resto! I visited your website and would like to know more about your menu and place an order.",
  address: ["Errakunta, RGI Airport Road", "Hyderabad, Telangana 500005", "India"],
  mapsQuery: "AlGuthmi Turkish Resto, Errakunta, RGI Airport Road, Hyderabad 500005",
  // Opening hours — verify with the owner before launch.
  hours: [
    { label: "Closing time", value: "1:00 AM (as listed on Google)" },
    { label: "Opening time", value: "Please call to confirm" }
  ],
  google: { rating: 3.8, reviews: 9 },
  priceRange: "₹1 – ₹800 per person",
  social: { instagram: "", facebook: "" }, // add URLs when provided

  /* MENU — from the restaurant's current printed menu.
     Each item: { name, price (INR number), desc (optional) } */
  menu: [
    {
      category: "Shawarma", items: [
        { name: "Chicken Shawarma", price: 80 },
        { name: "Mutton Shawarma", price: 80 },
        { name: "Zinger Roll", price: 80 },
        { name: "Nuggets Shawarma", price: 80 }
      ]
    },
    {
      category: "Special", items: [
        { name: "Special Chicken Shawarma", price: 100 },
        { name: "Special Mutton Shawarma", price: 100 },
        { name: "Special Zinger Burger", price: 100 },
        { name: "Special Nuggets Shawarma", price: 100 }
      ]
    },
    {
      category: "Burgers", items: [
        { name: "Zinger Burger", price: 80 },
        { name: "Chicken Burger", price: 100 },
        { name: "Nuggets Burger", price: 100 },
        { name: "Veg Burger", price: 50 }
      ]
    },
    {
      category: "Singles", items: [
        { name: "Nuggets", price: 100 },
        { name: "Fries", price: 80 }
      ]
    },
    {
      category: "Shakes & Mocktails", items: [
        { name: "Chocolate Milkshake", price: 80 },
        { name: "Black Current Mocktail", price: 80 },
        { name: "Pineapple Mocktail", price: 80 },
        { name: "Plain Mocktail", price: 60 }
      ]
    }
  ]
};
