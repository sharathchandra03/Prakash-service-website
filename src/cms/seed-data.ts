/**
 * Content migrated verbatim from the original static site (index/services/how-it-works/why-us/blog/contact.html).
 * Phone, email and hours inside copy use {{tokens}} so editing Settings updates every mention.
 * Nothing here is newly invented business information.
 */
import type { SectionType } from "./sections";

export interface SeedSection {
  type: SectionType;
  label: string;
  content: Record<string, unknown>;
}
export interface SeedPage {
  slug: string;
  path: string;
  legacy: string | null;
  title: string;
  seo: { title: string; description: string };
  sections: SeedSection[];
}

const L = (label: string, href: string) => ({ label, href });
const NONE = L("", "");

const bookCta = L("Book My Repair", "/contact");
const callCta = L("Call {{phone}}", "tel:{{phone_tel}}");
const waCta = L("WhatsApp Us", "https://wa.me/{{whatsapp}}");

const testimonialItems = (arunArea: string) => [
  { text: "My iPhone screen was completely shattered. They replaced it within an hour using genuine parts. The display looks brand new. Amazing service and very reasonable pricing!", name: "Rahul M.", location: "Kalyan Nagar, Bangalore", rating: 5 },
  { text: "Brought my MacBook that wouldn't start. They diagnosed the issue for free, gave me a transparent quote, and had it fixed the same day. Highly recommend {{company}}!", name: "Priya S.", location: "Indiranagar, Bangalore", rating: 5 },
  { text: "Got my Samsung Galaxy screen replaced here. Price was fair, work was clean, and they even gave a warranty. No hidden charges - exactly what was quoted. Will definitely come back.", name: "Arun K.", location: arunArea, rating: 5 },
];

export const PAGES: SeedPage[] = [
  {
    slug: "home",
    path: "/",
    legacy: "/index.html",
    title: "Home Page",
    seo: {
      title: "Mobile & Laptop Repair in Bangalore | Prakash Service Center",
      description: "Expert mobile & laptop repair in Bangalore. Screen replacement from ₹2,500. Free diagnosis. 10 yrs experience. 4.8★ rated. Book your repair today!",
    },
    sections: [
      {
        type: "hero",
        label: "Hero Section",
        content: {
          eyebrow: "Bangalore's Most Trusted Repair Center",
          headline: "Your Device,\n*Fixed* Today.",
          sub: "Screen cracked? Battery dead? Laptop won't start? We diagnose for free and fix 75% of repairs the same day - with a warranty on every job.",
          primaryCta: L("Book My Repair", "#contact"),
          secondaryCta: waCta,
          trust: ["Free Diagnosis", "Same-Day Repairs", "Warranty Included"],
          badges: [
            { value: "4.8★", label: "10,000+ Reviews" },
            { value: "75%", label: "Same-Day Fixed" },
            { value: "Free", label: "Diagnosis" },
          ],
          diagTitle: "Repair Diagnostics",
          diagChecks: [
            { label: "Screen Replaced", state: "done" },
            { label: "Battery Restored", state: "done" },
            { label: "Software Update", state: "active" },
            { label: "Final QA Test", state: "todo" },
          ],
          diagEta: "Ready: Today 4 PM",
        },
      },
      {
        type: "stats",
        label: "Statistics",
        content: {
          eyebrow: "",
          heading: "",
          items: [
            { end: 1, prefix: "", suffix: "M+", decimals: 0, label: "Gadgets Repaired" },
            { end: 500, prefix: "", suffix: "K+", decimals: 0, label: "Happy Customers" },
            { end: 4.8, prefix: "", suffix: "★", decimals: 1, label: "Google Rating" },
            { end: 60, prefix: "", suffix: "+", decimals: 0, label: "Certified Technicians" },
          ],
        },
      },
      {
        type: "services_grid",
        label: "Services Section",
        content: {
          eyebrow: "What We Fix",
          heading: "For All the Gadgets You Own,\nWe Have a Solution",
          intro: "Expert care delivered with precision - screen to motherboard, iPhone to Dell laptop.",
          items: [
            { title: "iPhone Repair", icon: "smartphone", issues: ["Battery Issues", "Screen Replacement", "Liquid Damage", "Camera Issues", "Software Glitches", "Charging Port Fix"], price: "₹2,500", cta: L("Book Repair", "#contact"), featured: true },
            { title: "Android Repair", icon: "smartphone", issues: ["Screen Issues", "Battery Issues", "Liquid Damage", "Camera Problems", "Software & OS Issues", "Charging Port Fix"], price: "₹799", cta: L("Book Repair", "#contact"), featured: false },
            { title: "MacBook Repair", icon: "laptop", issues: ["Battery Issues", "Display Issues", "Overheating", "Startup Problems", "Keyboard Replacement", "Data Recovery"], price: "₹1,499", cta: L("Book Repair", "#contact"), featured: false },
            { title: "Laptop Repair", icon: "laptop", issues: ["Blue Screen (BSOD)", "Screen Issues", "Audio Problems", "Battery & Overheating", "Keyboard Issues", "Virus Removal"], price: "₹499", cta: L("Book Repair", "#contact"), featured: false },
            { title: "iPad Repair", icon: "tablet", issues: ["Battery Issues", "Screen Replacement", "Liquid Damage", "Camera Issues", "Software Issues"], price: "₹2,500", cta: L("Book Repair", "#contact"), featured: false },
            { title: "iWatch Repair", icon: "watch", issues: ["Battery Life Issues", "Pairing Problems", "Screen Responsiveness", "Charging Problems"], price: "₹1,999", cta: L("Book Repair", "#contact"), featured: false },
          ],
        },
      },
      {
        type: "steps",
        label: "How It Works",
        content: {
          eyebrow: "Simple Process",
          heading: "Repair in 3 Easy Steps",
          intro: "From booking to having your device back - fast, transparent, zero-hassle.",
          items: [
            { title: "Book Your Repair", icon: "calendar-check", text: "Fill our quick form online, call us, or just walk in - 7 days a week, 10 AM to 8 PM.", bullets: [] },
            { title: "Free Diagnosis", icon: "scan-search", text: "Our certified technician inspects your device and gives you a transparent quote - no hidden charges, ever.", bullets: [] },
            { title: "Repair & Return", icon: "package-check", text: "Genuine parts, expert hands. Device returned same day with a warranty on every repair.", bullets: [] },
          ],
        },
      },
      {
        type: "feature_cards",
        label: "Why Choose Us",
        content: {
          eyebrow: "Why Choose Us",
          heading: "Bangalore's Most Trusted\nRepair Experts Since 2015",
          intro: "",
          items: [
            { title: "Same-Day Repair", icon: "zap", text: "75% of repairs completed the same day. We value your time as much as your device." },
            { title: "Genuine Parts", icon: "badge-check", text: "We stock one of Bangalore's largest repair inventories - original and premium-grade parts only." },
            { title: "Free Diagnosis", icon: "scan-search", text: "Every device gets a thorough free inspection. Know exactly what's wrong before spending a rupee." },
            { title: "Warranty on Every Repair", icon: "shield-check", text: "Every repair comes with a warranty. If something's not right, we make it right - at no extra cost." },
            { title: "10 Years Experience", icon: "users", text: "Serving Bangalore since 2015. 60+ certified technicians with deep Apple and Android expertise." },
            { title: "Transparent Pricing", icon: "wallet", text: "What we quote is what you pay. No hidden charges, no last-minute surprises - ever." },
          ],
        },
      },
      {
        type: "service_modes",
        label: "Service Options",
        content: {
          eyebrow: "How To Reach Us",
          heading: "Choose the Easiest Way\nto Get Your Repair Done",
          intro: "",
          items: [
            { title: "On-Site Repair", icon: "house", badge: "", text: "Our technician comes to your home or office. No travel needed - expert repair at your doorstep.", bullets: [], cta: L("Schedule On-Site", "#contact") },
            { title: "Pick & Drop", icon: "truck", badge: "Most Popular", text: "We pick up your device, repair it at our center, and return it to you. Completely hassle-free.", bullets: [], cta: L("Book Pick & Drop", "#contact") },
            { title: "Walk-In Store", icon: "store", badge: "", text: "Visit us directly at our Kalyan Nagar store. Get expert advice and same-day repair - no appointment needed.", bullets: [], cta: L("Get Directions", "{{map_url}}") },
          ],
        },
      },
      {
        type: "brands",
        label: "Brands",
        content: {
          eyebrow: "Brands We Service",
          heading: "We Repair All Major Brands",
          items: ["Apple", "Samsung", "OnePlus", "Oppo", "Vivo", "Realme", "Nokia", "Xiaomi", "ASUS", "Acer", "Lenovo", "Dell", "HP", "Sony", "iQOO"],
        },
      },
      {
        type: "testimonials",
        label: "Testimonials",
        content: { eyebrow: "Customer Reviews", heading: "What Bangalore Says\nAbout Us", intro: "", items: testimonialItems("Koramangala, Bangalore") },
      },
      {
        type: "faq",
        label: "FAQ Section",
        content: {
          eyebrow: "FAQ",
          heading: "Got Questions?\nWe've Got Answers.",
          intro: "Everything you need to know about our repair services in Bangalore.",
          cta: L("Book My Repair", "#contact"),
          items: [
            { q: "How long does a screen replacement take?", a: "Most screen replacements are completed within 1–2 hours for smartphones and 2–4 hours for laptops. Over 75% of all repairs at {{company}} are completed the same day you bring in your device." },
            { q: "Do you use genuine parts for repairs?", a: "Yes. We use genuine or premium-grade OEM-equivalent parts for all repairs. We stock one of Bangalore's largest repair part inventories, ensuring quality and minimal wait time." },
            { q: "Is there a warranty on repairs?", a: "Yes. Every repair comes with a warranty covering manufacturing defects in parts and workmanship. Our team will clearly explain the warranty terms before you leave." },
            { q: "Do you offer on-site or home repair service?", a: "Yes. We offer three service modes: walk-in at our Kalyan Nagar store, pick-up and drop-off from your location, and on-site repairs at your home or office. Call {{phone}} to schedule." },
            { q: "What is the starting price for a screen replacement?", a: "Mobile screen replacements start from ₹2,500. Laptop screen replacements start from ₹3,500. The exact price depends on your device model. Diagnosis is always free before any repair." },
            { q: "Which phone and laptop brands do you repair?", a: "We repair all major brands including Apple (iPhone, MacBook, iPad, iWatch), Samsung, OnePlus, Oppo, Vivo, Realme, Nokia, Xiaomi, ASUS, Acer, Lenovo, Dell, HP, and Sony. Call us if your brand isn't listed." },
            { q: "Is the initial diagnosis free?", a: "Yes. Diagnosis is completely free. We inspect your device, identify the issue, and give you a transparent quote before any work begins. You are under no obligation to proceed." },
            { q: "How do I book a repair?", a: "You can book by filling out the form on this page, calling {{phone}}, WhatsApping us at the same number, or walking into our Kalyan Nagar store. We are open every day from 10 AM to 8 PM." },
            { q: "What payment methods do you accept?", a: "We accept cash, UPI payments (GPay, PhonePe, Paytm), and bank transfers. Payment is collected only after your repair is complete and you're satisfied." },
            { q: "What should I do if my phone has water damage?", a: "Turn off your device immediately and do not charge it. Bring it to us as soon as possible. Our technicians will clean the board, dry all components, and repair or replace what's affected. Water damage repair starts from ₹1,999." },
          ],
        },
      },
      {
        type: "contact_form",
        label: "Contact Section",
        content: {
          eyebrow: "Book a Repair",
          heading: "Tell Us About\nYour Device",
          intro: "Fill in the details below and we'll confirm your slot within 30 minutes.",
          formTitle: "Repair Booking Form",
          deviceOptions: ["iPhone", "Android Phone", "MacBook", "Laptop (Windows)", "iPad", "Apple Watch", "Other"],
          modeOptions: ["Walk-In at Store", "Pick & Drop", "On-Site Repair"],
          submitLabel: "Book My Repair",
          successMessage: "Booking request sent! We'll confirm within 30 minutes.",
          showDetails: true,
          detailsHeading: "Contact Details",
        },
      },
    ],
  },
  {
    slug: "services",
    path: "/services",
    legacy: "/services.html",
    title: "Services Page",
    seo: {
      title: "Repair Services - Mobile & Laptop | Prakash Service Center",
      description: "Full range of mobile and laptop repair services in Bangalore - screen replacement, battery, water damage, software, and more. Starting from ₹499.",
    },
    sections: [
      {
        type: "page_hero",
        label: "Page Header",
        content: {
          visual: "orbit",
          visualItems: [],
          eyebrow: "What We Fix",
          headline: "All Devices.\nAll Brands.\n*One Expert.*",
          sub: "From cracked screens to dead motherboards - we repair everything. Genuine parts, same-day fix, free diagnosis.",
          primaryCta: L("Book a Repair", "/contact"),
          secondaryCta: L("Call Us Now", "tel:{{phone_tel}}"),
          highlights: [
            { value: "15+", label: "Services" },
            { value: "₹499", label: "Starting From" },
            { value: "Same Day", label: "Turnaround" },
            { value: "Free", label: "Diagnosis" },
          ],
        },
      },
      {
        type: "service_groups",
        label: "Service Lists",
        content: {
          groups: [
            {
              id: "mobile-repair", icon: "smartphone", heading: "Mobile Phone Repair",
              intro: "We repair all major smartphone brands - Apple, Samsung, OnePlus, Oppo, Vivo, Realme, Xiaomi, and more. Genuine parts, transparent pricing.",
              items: [
                { title: "Screen & Display", text: "Cracked glass, broken LCD, touch not responding, display discolouration - full screen assembly replacement.", price: "From ₹2,500" },
                { title: "Battery Replacement", text: "Phone drains fast, shuts down randomly, or won't charge? We replace with genuine-grade batteries.", price: "From ₹799" },
                { title: "Water Damage Repair", text: "Dropped in water? Bring it in immediately. Ultrasonic cleaning and component-level drying restore most devices.", price: "From ₹1,999" },
                { title: "Charging Port Fix", text: "Phone won't charge or charges intermittently? Port cleaning or full replacement available.", price: "From ₹599" },
                { title: "Camera Repair", text: "Blurry photos, camera not opening, front/rear camera failed. Lens replacement and module swap.", price: "From ₹999" },
                { title: "Software & OS Issues", text: "Stuck in boot loop, virus infection, data loss, software crash - full OS diagnosis and restoration.", price: "From ₹499" },
              ],
            },
            {
              id: "laptop-repair", icon: "laptop", heading: "Laptop Repair",
              intro: "Windows laptops and MacBooks repaired by certified technicians. Dell, HP, Lenovo, Asus, Acer, Apple, and more.",
              items: [
                { title: "Screen / Display Issues", text: "Cracked screen, backlight failure, flickering display, dead pixels - all resolved with quality panels.", price: "From ₹3,500" },
                { title: "Battery & Overheating", text: "Laptop dies quickly or gets too hot. Battery replacement and thermal paste renewal available.", price: "From ₹1,499" },
                { title: "Blue Screen (BSOD)", text: "Windows crash, BSOD on startup, system won't boot - hardware and software diagnosis included.", price: "From ₹999" },
                { title: "Keyboard Replacement", text: "Keys not working, liquid spill on keyboard, broken hinges - full keyboard and trackpad replacement.", price: "From ₹2,000" },
                { title: "Audio Problems", text: "No sound, distorted audio, microphone not working. Speaker and audio jack repair.", price: "From ₹799" },
                { title: "Slow Performance & Virus", text: "Laptop running slow, malware removal, RAM/SSD upgrades to boost speed significantly.", price: "From ₹499" },
              ],
            },
            {
              id: "apple-repair", icon: "tablet", heading: "Apple Device Repair",
              intro: "Certified specialists for iPhone, MacBook, iPad, and Apple Watch. Genuine-quality parts, warranty included.",
              items: [
                { title: "iPhone Repair", text: "Screen, battery, Face ID, charging port, camera, water damage - all iPhone models supported.", price: "From ₹1,299" },
                { title: "MacBook Repair", text: "Battery, display, keyboard, overheating, startup failure - all MacBook Air and Pro models.", price: "From ₹2,500" },
                { title: "iPad Repair", text: "Broken screen, battery drain, charging issues, software problems - all iPad models.", price: "From ₹2,999" },
                { title: "Apple Watch Repair", text: "Screen crack, battery life, pairing issues, charging port - all Apple Watch series.", price: "From ₹1,999" },
                { title: "Data Recovery", text: "Lost photos, deleted files, device not booting? Our data recovery specialists recover data from iPhones, Androids, and hard drives with high success rates.", price: "From ₹2,999" },
              ],
            },
          ],
        },
      },
      {
        type: "price_table",
        label: "Price Table",
        content: {
          eyebrow: "Transparent Pricing",
          heading: "Starting-From Prices",
          intro: "All prices are starting-from estimates. Final quote given after free diagnosis. No hidden charges - ever.",
          rows: [
            { service: "Screen Replacement", device: "Mobile", price: "₹2,500", time: "1–3 hrs", popular: true },
            { service: "Screen Replacement", device: "Laptop", price: "₹3,500", time: "2–4 hrs", popular: false },
            { service: "Battery Replacement", device: "Mobile", price: "₹799", time: "30–60 min", popular: false },
            { service: "Battery Replacement", device: "Laptop", price: "₹1,499", time: "1–2 hrs", popular: false },
            { service: "Water Damage Repair", device: "Mobile / Laptop", price: "₹1,999", time: "4–24 hrs", popular: false },
            { service: "Charging Port Fix", device: "Mobile", price: "₹599", time: "1–2 hrs", popular: false },
            { service: "Software / Virus Removal", device: "Laptop", price: "₹499", time: "2–4 hrs", popular: false },
            { service: "Data Recovery", device: "Any Device", price: "₹2,999", time: "24–72 hrs", popular: false },
          ],
          note: "All repairs include a free diagnosis. Warranty provided on every service. Payment: Cash, UPI (GPay / PhonePe / Paytm).",
        },
      },
      {
        type: "cta_banner",
        label: "Closing Banner",
        content: {
          eyebrow: "Ready to Fix?",
          heading: "Book Your Repair Today",
          text: "Drop by our Kalyan Nagar store, book online, or call us. Most repairs done same day - no appointment needed.",
          primaryCta: bookCta,
          secondaryCta: callCta,
        },
      },
    ],
  },
  {
    slug: "how-it-works",
    path: "/how-it-works",
    legacy: "/how-it-works.html",
    title: "How It Works Page",
    seo: {
      title: "How It Works - Repair Process | Prakash Service Center",
      description: "Simple 4-step repair process at Prakash Service Center Bangalore. Book, diagnose, repair, collect - most repairs done same day.",
    },
    sections: [
      {
        type: "page_hero",
        label: "Page Header",
        content: {
          visual: "path",
          visualItems: ["Book or walk in","Free diagnosis","Repair & quality check","Pick up & pay"],
          eyebrow: "Simple Process",
          headline: "Repair Done in\n*4 Easy Steps*",
          sub: "We've made getting your device repaired as simple as possible. No technical knowledge needed - just bring it in and we'll take care of everything.",
          primaryCta: L("Start My Repair", "/contact"),
          secondaryCta: L("View All Services", "/services"),
          highlights: [],
        },
      },
      {
        type: "steps",
        label: "Repair Steps",
        content: {
          eyebrow: "The Process",
          heading: "How We Fix Your Device",
          intro: "From the moment you contact us to the moment you get your device back - here's exactly what happens.",
          items: [
            { title: "Book or Walk In", icon: "calendar-check", text: "No appointment needed for walk-ins. You can also book online via our contact form, WhatsApp, or phone call. Tell us your device model and the issue you're facing.", bullets: ["Walk in directly at our Kalyan Nagar store - Mon to Sun, 10 AM–8 PM", "Book via WhatsApp: {{phone}}", "Use our online booking form for a confirmed slot", "Pick-up & Drop service available for Bangalore locations"] },
            { title: "Free Diagnosis", icon: "scan-search", text: "Our technicians run a thorough free diagnostic on your device. We check every component - hardware and software - to identify the root cause, not just the symptom.", bullets: ["Diagnosis is completely free, with no obligation to proceed", "Takes 20–30 minutes for most devices", "We explain exactly what's wrong in plain language", "Complex issues (water damage, motherboard) may take up to 2 hours"] },
            { title: "Transparent Quote - You Decide", icon: "file-text", text: "After diagnosis, we give you a fixed-price quote before any work begins. No hidden charges, no surprises. You decide whether to proceed - zero pressure.", bullets: ["Written quote provided - price is locked before work starts", "We explain what parts are needed and why", "Choose original or high-quality compatible parts based on your budget", "If you decline, we return the device as-is - no charge"] },
            { title: "Repair & Quality Check", icon: "wrench", text: "Once approved, our certified technicians get to work. After repair, every device undergoes a full quality check - we test all functions before returning it to you.", bullets: ["Most repairs completed within 1–4 hours same day", "Complex repairs (motherboard, data recovery) may take 24–48 hours", "Post-repair quality test: touch, display, cameras, speakers, charging", "Repair warranty included on every service"] },
            { title: "Pick Up & Pay", icon: "package-check", text: "Your device is returned to you clean, tested, and working. You pay only after you're satisfied with the repair - we accept all payment methods.", bullets: ["Pay by Cash, UPI (GPay / PhonePe / Paytm), or Bank Transfer", "Repair warranty certificate provided with every repair", "30-day warranty on all parts and labour", "We notify you via WhatsApp when your device is ready"] },
          ],
        },
      },
      {
        type: "service_modes",
        label: "Service Options",
        content: {
          eyebrow: "Service Options",
          heading: "Choose How You Want Service",
          intro: "We come to you, pick up your device, or you visit us - whatever works best for your schedule.",
          items: [
            { title: "Walk-In", icon: "store", badge: "", text: "Visit our store directly. No appointment needed - just walk in and we'll serve you.", bullets: ["Mon–Sun, 10 AM–8 PM", "Same-day service on most repairs", "Free diagnosis while you wait", "Comfortable waiting area"], cta: L("", "") },
            { title: "Pick-Up & Drop", icon: "truck", badge: "", text: "We come to your home or office, pick up your device, repair it, and drop it back.", bullets: ["Available across Bangalore", "Scheduled pickup slots", "Real-time repair updates", "Doorstep delivery after repair"], cta: L("", "") },
            { title: "On-Site Repair", icon: "house", badge: "", text: "Our technician visits your location and repairs the device on the spot when possible.", bullets: ["Ideal for laptops & large devices", "No need to transport equipment", "Available for corporate clients", "Call to check availability"], cta: L("", "") },
          ],
        },
      },
      {
        type: "faq",
        label: "Quick Answers",
        content: {
          eyebrow: "Common Questions",
          heading: "Quick Answers",
          intro: "",
          cta: L("View All FAQs", "/#faq"),
          items: [
            { q: "How long does a typical repair take?", a: "Most mobile repairs (screen, battery, charging port) are completed within 1–3 hours. Laptop repairs take 2–4 hours. Complex repairs like water damage or data recovery can take 24–48 hours. We'll give you a realistic time estimate after diagnosis." },
            { q: "Do you use genuine parts?", a: "We use OEM (genuine-quality) parts for all repairs. For iPhone and premium Android devices, we offer a choice between original manufacturer parts and high-quality OEM alternatives, both of which come with our full repair warranty." },
            { q: "Is the diagnosis really free?", a: "Yes - completely free. We diagnose your device at no charge. If you decide not to proceed with the repair after seeing the quote, we return your device to you. No fees, no pressure." },
            { q: "What warranty do you offer on repairs?", a: "Every repair comes with a 30-day warranty on parts and labour. If the same issue reoccurs within the warranty period, we fix it at no charge. The warranty covers manufacturing defects and workmanship - not accidental damage after repair." },
          ],
        },
      },
      {
        type: "cta_banner",
        label: "Closing Banner",
        content: {
          eyebrow: "",
          heading: "Ready to Get Started?",
          text: "Book your repair in 2 minutes - online, WhatsApp, or walk in. Most repairs done same day.",
          primaryCta: bookCta,
          secondaryCta: waCta,
        },
      },
    ],
  },
  {
    slug: "why-us",
    path: "/why-us",
    legacy: "/why-us.html",
    title: "Why Us Page",
    seo: {
      title: "Why Choose Us - 10 Years of Trusted Repairs | Prakash Service Center",
      description: "Bangalore's most trusted mobile and laptop repair center since 2015. 4.8★ rating, 10,000+ reviews, certified technicians, 30-day warranty on every repair.",
    },
    sections: [
      {
        type: "page_hero",
        label: "Page Header",
        content: {
          visual: "stack",
          visualItems: [],
          eyebrow: "Bangalore's Most Trusted",
          headline: "Why *Prakash*\n*Service Center*?",
          sub: "10 years of repairs, 500,000+ happy customers, and a 4.8-star Google rating. Here's what sets us apart from every other repair shop in Bangalore.",
          primaryCta: bookCta,
          secondaryCta: L("Read Reviews", "#testimonials"),
          highlights: [
            { value: "Genuine Parts", label: "100% Original" },
            { value: "Expert Technicians", label: "Certified Professionals" },
            { value: "Warranty On Repairs", label: "Peace of Mind" },
            { value: "Same-Day Service", label: "Fast & Reliable" },
            { value: "500,000+ Happy Customers", label: "4.8★ Google Rating" },
          ],
        },
      },
      {
        type: "stats",
        label: "Statistics",
        content: {
          eyebrow: "By The Numbers",
          heading: "Our Track Record Speaks for Itself",
          items: [
            { end: 10, prefix: "", suffix: "+", decimals: 0, label: "Years in Business" },
            { end: 4.8, prefix: "", suffix: "★", decimals: 1, label: "Google Rating" },
            { end: 10, prefix: "", suffix: "K+", decimals: 0, label: "Verified Reviews" },
            { end: 90, prefix: "", suffix: "%", decimals: 0, label: "Same-Day Completion" },
          ],
        },
      },
      {
        type: "feature_cards",
        label: "Reasons",
        content: {
          eyebrow: "Why We're Different",
          heading: "6 Reasons Customers Choose Us",
          intro: "We've built our reputation repair by repair over 10 years. These aren't promises - they're proven practices.",
          items: [
            { title: "Free Diagnosis, Always", icon: "scan-search", text: "We run a full diagnostic on your device at no charge. No obligation to proceed. If you don't like the quote, your device is returned with zero cost to you." },
            { title: "No Hidden Charges", icon: "wallet", text: "The price we quote is the price you pay. We provide written estimates before starting any work. No surprise fees, no upselling - just honest pricing." },
            { title: "Repair Warranty Included", icon: "shield-check", text: "Every repair comes with a 30-day warranty on parts and workmanship. If the same issue reoccurs, we fix it free - no questions asked." },
            { title: "Certified Technicians", icon: "badge-check", text: "Our 60+ technicians are Apple and Android certified. Continuous training means your device is always in expert hands - not trial-and-error hands." },
            { title: "Largest Parts Inventory", icon: "package-check", text: "We stock thousands of parts for hundreds of models. Most repairs start immediately - no waiting for parts to arrive from suppliers." },
            { title: "Real-Time Updates", icon: "bell", text: "We send you WhatsApp updates when your repair starts and when it's complete. No need to call and check - we keep you in the loop automatically." },
          ],
        },
      },
      {
        type: "testimonials",
        label: "Testimonials",
        content: { eyebrow: "What Customers Say", heading: "Real Reviews from Real Customers", intro: "10,000+ Google reviews. These are just a few of the stories we're proud of.", items: testimonialItems("Hebbal, Bangalore") },
      },
      {
        type: "cta_banner",
        label: "Closing Banner",
        content: {
          eyebrow: "",
          heading: "Experience the Difference",
          text: "Join 500,000+ satisfied customers. Book your repair today - free diagnosis, transparent pricing, same-day service.",
          primaryCta: bookCta,
          secondaryCta: callCta,
        },
      },
    ],
  },
  {
    slug: "blog",
    path: "/blog",
    legacy: "/blog.html",
    title: "Blog Page",
    seo: {
      title: "Repair Tips & Blog | Prakash Service Center Bangalore",
      description: "Expert repair tips, device care guides, and tech news from Prakash Service Center Bangalore. Learn how to extend your phone and laptop's life.",
    },
    sections: [
      {
        type: "page_hero",
        label: "Page Header",
        content: {
          visual: "articles",
          visualItems: [],
          eyebrow: "Tips & Guides",
          headline: "Repair Tips &\n*Tech Guides*",
          sub: "Practical advice on device care, repair decisions, and getting the most out of your smartphone and laptop - straight from our technicians.",
          primaryCta: L("Explore Articles", "#articles"),
          secondaryCta: NONE,
          highlights: [],
        },
      },
      {
        type: "blog_feed",
        label: "Articles",
        content: { eyebrow: "Latest Articles", heading: "From Our Repair Experts", intro: "Real insights from technicians who've fixed thousands of devices across Bangalore.", perPage: 9 },
      },
      {
        type: "feature_cards",
        label: "Device Care Tips",
        content: {
          eyebrow: "Quick Tips",
          heading: "Device Care 101",
          intro: "Simple habits that extend your device's life by years.",
          items: [
            { title: "Charge Between 20%–80%", icon: "battery-charging", text: "Keeping your battery in this range significantly reduces long-term degradation. Avoid charging to 100% overnight every night." },
            { title: "Use a Screen Protector", icon: "shield-check", text: "A ₹200 tempered glass can save you from a ₹3,000 screen repair. Replace it every 6 months or when it cracks." },
            { title: "Update Software Regularly", icon: "refresh-cw", text: "Security patches and bug fixes in updates prevent many software-level failures. Don't ignore those notification badges." },
            { title: "Restart Weekly", icon: "zap", text: "Restarting clears RAM, stops background processes, and prevents memory leaks that slow down your device over time." },
            { title: "Back Up Your Data", icon: "hard-drive", text: "Use Google Photos, iCloud, or a local backup. When your device needs repair, your data stays safe no matter what." },
            { title: "Don't Ignore Small Issues", icon: "search", text: "A small crack, slow charging, or a hot battery rarely fix themselves. Catching issues early keeps repair costs low." },
          ],
        },
      },
      {
        type: "cta_banner",
        label: "Closing Banner",
        content: {
          eyebrow: "Device Acting Up?",
          heading: "Stop Reading, Start Fixing",
          text: "Free diagnosis. Transparent pricing. Same-day repairs. Walk in to our Kalyan Nagar store or book online.",
          primaryCta: bookCta,
          secondaryCta: L("View All Services", "/services"),
        },
      },
    ],
  },
  {
    slug: "contact",
    path: "/contact",
    legacy: "/contact.html",
    title: "Contact Page",
    seo: {
      title: "Contact Us - Book a Repair | Prakash Service Center Bangalore",
      description: "Book a repair at Prakash Service Center Bangalore. Call +91 7676 400 900, WhatsApp, or use our online booking form. Free diagnosis, same-day service.",
    },
    sections: [
      {
        type: "page_hero",
        label: "Page Header",
        content: {
          visual: "channels",
          visualItems: [],
          eyebrow: "Get In Touch",
          headline: "Book Your\n*Repair Now*",
          sub: "Fill the form below, call us, or WhatsApp - we'll confirm your booking within 30 minutes and get your device fixed fast.",
          primaryCta: L("Book My Repair", "#book"),
          secondaryCta: L("Call Now", "tel:{{phone_tel}}"),
          highlights: [
            { value: "WhatsApp", label: "Quick Response" },
            { value: "Call Us", label: "Instant Support" },
            { value: "Email Us", label: "We'll Reply Soon" },
            { value: "Visit Us", label: "Bangalore, India" },
          ],
        },
      },
      {
        type: "contact_form",
        label: "Booking Form",
        content: {
          eyebrow: "",
          heading: "Repair Booking Form",
          intro: "Tell us about your device - we'll confirm the booking and give you a free estimate.",
          formTitle: "Repair Booking Form",
          deviceOptions: ["iPhone", "Samsung", "OnePlus", "Oppo / Vivo / Realme", "Other Android", "MacBook", "Dell Laptop", "HP Laptop", "Lenovo Laptop", "Asus / Acer Laptop", "Other Laptop", "iPad", "Apple Watch"],
          modeOptions: ["Walk-In (I'll come to the store)", "Pick-Up & Drop (You collect & return)", "On-Site (Technician visits me)"],
          submitLabel: "Send Booking Request",
          successMessage: "Booking request sent! We'll confirm within 30 minutes.",
          showDetails: true,
          detailsHeading: "Contact Details",
        },
      },
      {
        type: "quick_contact",
        label: "Quick Contact",
        content: { eyebrow: "Reach Us Fast", heading: "Prefer to Contact Directly?" },
      },
    ],
  },
];

export const SETTINGS = {
  company: {
    name: "Prakash Service Center",
    logoMain: "Prakash",
    logoAccent: " Service",
    tagline: "Fast. Reliable. Affordable — Repairs Done Right",
    foundedYear: 2015,
    logo: { src: "", alt: "" },
    favicon: { src: "", alt: "" },
  },
  contact: {
    phoneDisplay: "+91 7676 400 900",
    phoneTel: "+917676400900",
    whatsapp: "917676400900",
    whatsappMessage: "Hi, I'd like to book a repair.",
    email: "support@prakashservice.in",
    address: "#402/C, Life Plaza, Opp. Jal Vayu Vihar,\nKammanahalli Main Road, 2nd Block,\nKalyan Nagar, Bengaluru - 560043",
    addressShort: "#402/C, Life Plaza, Kalyan Nagar, Bengaluru",
    locality: "Kalyan Nagar",
    city: "Bengaluru",
    region: "Karnataka",
    postalCode: "560043",
    country: "IN",
    mapUrl: "https://maps.google.com/?q=Prakash+Service+Center+Bangalore",
    hoursSummary: "Mon–Sun: 10:00 AM – 8:00 PM",
    hoursNote: "Closed on National Holidays",
    opens: "10:00",
    closes: "20:00",
  },
  social: { instagram: "https://www.instagram.com/prakashservicecenter/", facebook: "", youtube: "", x: "" },
  header: { ctaLabel: "Book My Repair", ctaHref: "/contact" },
  footer: {
    blurb: "Fast, reliable, and affordable gadget repairs in Bangalore. Screen to software - we fix everything.",
    copyright: "© {{year}} {{company}}. All Rights Reserved.",
    disclaimer: "We service all major brands. Brand names and logos are the property of their respective owners.",
    servicesHeading: "Services",
    linksHeading: "Quick Links",
    contactHeading: "Contact",
  },
  seo: {
    siteUrl: "https://prakashservicecenter.in",
    siteName: "Prakash Service Center",
    titleSuffix: " | Prakash Service Center",
    defaultDescription: "Expert mobile & laptop repair in Bangalore. Free diagnosis, same-day repairs, warranty on every job.",
    ogImage: { src: "", alt: "" },
    locale: "en_IN",
  },
  analytics: { ga4Id: "", gtmId: "", metaPixelId: "", googleAdsId: "", googleAdsLabel: "", gscVerification: "", consentRequired: true },
  forms: { notifyEmail: "", webhookUrl: "", successMessage: "Booking request sent! We'll confirm within 30 minutes." },
};

export const NAV = {
  header: [
    ["Services", "/services"],
    ["How It Works", "/how-it-works"],
    ["Why Us", "/why-us"],
    ["Blog", "/blog"],
    ["Contact", "/contact"],
  ],
  footer_services: [
    ["iPhone Repair", "/services"],
    ["Android Repair", "/services"],
    ["MacBook Repair", "/services"],
    ["Laptop Repair", "/services"],
    ["iPad Repair", "/services"],
    ["Apple Watch Repair", "/services"],
  ],
  footer_links: [
    ["How It Works", "/how-it-works"],
    ["Why Choose Us", "/why-us"],
    ["Customer Reviews", "/#testimonials"],
    ["FAQ", "/#faq"],
    ["Book a Repair", "/contact"],
    ["Blog", "/blog"],
  ],
} as const;

export const BLOG_SEED = [
  { slug: "5-signs-your-phone-battery-needs-replacement", title: "5 Signs Your Phone Battery Needs Replacement", category: "Battery", date: "2025-05-01", minutes: 4, excerpt: "Is your phone dying at 40%? Swelling battery? Unexpected shutdowns? These are classic signs your battery is failing - and here's what to do next." },
  { slug: "water-damage-what-to-do-in-the-first-30-minutes", title: "Water Damage: What to Do in the First 30 Minutes", category: "Water Damage", date: "2025-05-01", minutes: 6, excerpt: "Your phone fell in water. The next 30 minutes are critical. Most people make these 3 mistakes that permanently destroy their device - here's what to do instead." },
  { slug: "screen-repair-vs-buying-new", title: "Screen Repair vs. Buying New - What Makes Financial Sense?", category: "Screen Repair", date: "2025-04-01", minutes: 5, excerpt: "A cracked screen doesn't mean you need a new phone. We break down the real cost comparison for popular models and tell you when repair is the smarter choice." },
  { slug: "how-to-speed-up-a-slow-laptop", title: "How to Speed Up a Slow Laptop (Without Replacing It)", category: "Laptop Tips", date: "2025-04-01", minutes: 7, excerpt: "Before spending ₹40,000 on a new laptop, try these 7 things. Many slow laptops are just one SSD upgrade or RAM expansion away from running like new." },
  { slug: "understanding-repair-warranty", title: "Understanding Repair Warranty - What's Actually Covered?", category: "Warranty", date: "2025-03-01", minutes: 4, excerpt: "Not all repair warranties are equal. Here's exactly what our 30-day warranty covers, what it doesn't, and why it matters more than you think when choosing a repair shop." },
  { slug: "iphone-vs-android-which-is-cheaper-to-repair", title: "iPhone vs Android: Which Is Cheaper to Repair in Bangalore?", category: "iPhone vs Android", date: "2025-03-01", minutes: 8, excerpt: "We compared actual repair costs across 20 popular models. The results might surprise you - and they could influence your next phone purchase." },
];
