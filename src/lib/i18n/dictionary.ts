// src/lib/i18n/dictionary.ts
//
// Bilingual copy for Testimonial Spaces.
//
// Design rules for the Bengali strings:
//   * Natural, spoken Bengali — the way a Dhaka-based coach would actually
//     write, not a literal gloss of the English.
//   * Honour Bengali naming conventions: "টেস্টিমোনিয়াল" is kept as
//     "টেস্টিমোনিয়াল" (widely understood), while "space" is translated
//     to "স্পেস" or "পেজ" depending on context.
//   * Honorifics stay neutral and friendly ("আপনি" form) so the tone is
//     respectful without being stiff.
//
// Keys are dot-namespaced by area. `en` is the source of truth; every key
// must exist in `bn` as well (enforced by the `Dictionary` type below).

export const LOCALES = ["en", "bn"] as const;
export type Locale = (typeof LOCALES)[number];

export const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  bn: "বাংলা",
};

/** Short labels for the compact switcher chip. */
export const LOCALE_SHORT: Record<Locale, string> = {
  en: "EN",
  bn: "বাংলা",
};

export const HTML_LANG: Record<Locale, string> = {
  en: "en",
  bn: "bn",
};

const en = {
  // --- Brand / global chrome -------------------------------------------
  "brand.name": "Testimonial Spaces",
  "brand.tagline": "Collect testimonials with ease",
  "brand.skipToContent": "Skip to content",

  "nav.howItWorks": "How it works",
  "nav.features": "Features",
  "nav.pricing": "Pricing",
  "nav.dashboard": "Dashboard",
  "nav.allSpaces": "All spaces",
  "nav.createSpace": "Create a space",
  "nav.openMenu": "Open menu",
  "nav.closeMenu": "Close menu",
  "nav.language": "Language",
  "nav.switchToEnglish": "Switch to English",
  "nav.switchToBengali": "Switch to Bengali",
  "nav.publicPage": "Public page",
  "nav.home": "Home",

  "common.create": "Create",
  "common.cancel": "Cancel",
  "common.save": "Save",
  "common.saving": "Saving…",
  "common.copy": "Copy",
  "common.copied": "Copied",
  "common.close": "Close",
  "common.loading": "Loading",
  "common.retry": "Try again",
  "common.back": "Back",
  "common.backToHome": "Back to home",
  "common.optional": "Optional",
  "common.required": "Required",
  "common.edit": "Edit",
  "common.open": "Open",
  "common.visit": "Visit",
  "common.readMore": "Read more",
  "common.step": "Step",
  "common.of": "of",
  "common.yes": "Yes",
  "common.no": "No",

  // --- Home: hero -------------------------------------------------------
  "home.badge": "Built for coaches, creators and studios",
  "home.title": "Beautiful testimonials start with a space of your own.",
  "home.titleAccent": "a space of your own.",
  "home.subtitle":
    "Create a shareable page in seconds, send the link to your learners, and collect the kind of feedback you can actually use — with a private dashboard to read it all.",
  "home.ctaPrimary": "Create Your Space",
  "home.ctaSecondary": "See how it works",
  "home.badgeFree": "Free to start",
  "home.badgeNoSignup": "No sign-up required",
  "home.badgeBilingual": "English & বাংলা",
  "home.previewLabel": "Your public testimonial page",
  "home.previewCaption":
    "A clean, branded page your customers are happy to fill in.",
  "home.statsSpaces": "Spaces created",
  "home.statsTestimonials": "Testimonials collected",
  "home.yourSpaces": "Your spaces",
  "home.yourSpacesSubtitle":
    "Each space has its own public page and private dashboard.",
  "home.spacesCount": "{count} spaces",
  "home.spacesCountOne": "1 space",

  // --- Home: how it works ----------------------------------------------
  "how.title": "How it works",
  "how.subtitle":
    "Three steps. No setup, no integrations, no technical knowledge required.",
  "how.step1.title": "Create your space",
  "how.step1.body":
    "Give it a name and write a short note for your customers. That is the whole setup.",
  "how.step2.title": "Share the link",
  "how.step2.body":
    "Send your personal page by email, link in bio, or WhatsApp. Every response lands in one place.",
  "how.step3.title": "Read and use it",
  "how.step3.body":
    "Your dashboard collects every testimonial with names, ratings and dates — ready to share.",

  // --- Home: features ---------------------------------------------------
  "features.title": "Everything you need, nothing you don't",
  "features.subtitle":
    "Thoughtful tools that make collecting testimonials feel effortless.",
  "features.card1.title": "Your own branded page",
  "features.card1.body":
    "A dedicated URL with your space title and message. It looks like part of your brand, because it is.",
  "features.card2.title": "A simple form anyone can use",
  "features.card2.body":
    "Name, message and an optional star rating. Big targets, clear labels, no confusion.",
  "features.card3.title": "A private dashboard",
  "features.card3.body":
    "Every submission, newest first, with counts and average rating calculated from your real data.",
  "features.card4.title": "Edit anything, instantly",
  "features.card4.body":
    "Fix a typo or update a rating in seconds — no support ticket, no waiting.",
  "features.card5.title": "Comes with your language",
  "features.card5.body":
    "Switch the whole interface between English and বাংলা. Your customers write in whatever language they prefer.",
  "features.card6.title": "Works on every phone",
  "features.card6.body":
    "A properly designed mobile layout, because most of your customers will open the link on their phone.",

  // --- Home: example ----------------------------------------------------
  "example.title": "What your customers will say",
  "example.subtitle":
    "Real replies arrive as short, honest notes. Here is the kind of message your dashboard collects.",
  "example.cta": "See your own space",
  "example.quote":
    "The weekly feedback sessions completely changed how I run my studio. I finally know what my clients actually want — and they love that there is one simple form to fill in.",

  // --- Home: trust ------------------------------------------------------
  "trust.title": "Built for people who are not developers",
  "trust.subtitle":
    "No setup calls, no code, no integrations to configure. Just a link and a form.",
  "trust.point1.title": "Nothing to install",
  "trust.point1.body": "Open the link, write a few lines, press send.",
  "trust.point2.title": "Your data stays yours",
  "trust.point2.body": "Your testimonials live in your own dashboard, ready for you to use anywhere.",
  "trust.point3.title": "Free to get started",
  "trust.point3.body": "Create your first space at no cost. Upgrade only when you outgrow it.",

  // --- Home: final CTA --------------------------------------------------
  "finalCta.title": "Ready to collect better testimonials?",
  "finalCta.subtitle":
    "Create your space now — it takes less than a minute, and you can share it immediately.",
  "finalCta.button": "Create Your Space",
  "finalCta.note": "Free to start · No sign-up required",

  // --- Footer ------------------------------------------------------------
  "footer.product": "Product",
  "footer.company": "Company",
  "footer.resources": "Resources",
  "footer.about": "About",
  "footer.contact": "Contact",
  "footer.help": "Help centre",
  "footer.privacy": "Privacy",
  "footer.terms": "Terms",
  "footer.rights": "All rights reserved.",
  "footer.builtWith": "Built with Next.js, Prisma and SQLite.",
  "footer.tagline":
    "A calm, simple way for coaches and creators to collect the feedback that matters.",

  // --- Create space -----------------------------------------------------
  "create.title": "Create your space",
  "create.subtitle":
    "Two things and you are done. You can change your mind later — nothing here is permanent.",
  "create.field.title.label": "Space name",
  "create.field.title.help":
    "The name of your space. Your customers will see this at the top of the page.",
  "create.field.title.placeholder": "e.g. Would you recommend the yoga studio?",
  "create.field.title.counter": "{count}/{max} characters",
  "create.field.message.label": "Message to your customers",
  "create.field.message.help":
    "A short note explaining what you would like them to write about. Be warm and specific.",
  "create.field.message.placeholder":
    "Hi there! We would love to hear how your first month went. What did you enjoy most?",
  "create.field.message.counter": "{count}/{max} characters",
  "create.submit": "Create space",
  "create.submitting": "Creating your space…",
  "create.collapse": "Create another space",
  "create.successTitle": "Space created",
  "create.successBody":
    "Your space is ready. Share the link below to start collecting testimonials.",
  "create.openSuccess": "Open your space",
  "create.errorTitle": "Something went wrong",
  "create.errorNetwork":
    "We could not reach the server. Check your connection and try again.",
  "create.errorInvalid": "The server returned an invalid response.",
  "create.errorGeneric": "Something went wrong. Please try again.",

  // --- Validation messages ---------------------------------------------
  "validation.title.required": "Please enter a name for your space.",
  "validation.title.tooLong": "Please keep the name under {max} characters.",
  "validation.message.required": "Please write a short message for your customers.",
  "validation.message.tooLong": "Please keep the message under {max} characters.",
  "validation.name.required": "Please enter your name.",
  "validation.name.tooLong": "Please keep your name under {max} characters.",
  "validation.content.required": "Please write your testimonial.",
  "validation.content.tooLong": "Please keep your testimonial under {max} characters.",
  "validation.rating.range": "Please choose a rating between 1 and 5.",
  "validation.required": "This field is required.",

  // --- Created page -----------------------------------------------------
  "created.title": "Your space is ready",
  "created.subtitle":
    "Share this link with your customers. Every testimonial they send will appear in your dashboard.",
  "created.publicUrl": "Public link",
  "created.copyLink": "Copy link",
  "created.copied": "Link copied",
  "created.copyBlocked":
    "Your browser blocked copying. Select the link below and press Ctrl + C.",
  "created.openPage": "Open public page",
  "created.nextTitle": "What to do next",
  "created.next1.title": "Send it to your customers",
  "created.next1.body":
    "Paste the link in an email, a WhatsApp message, or your bio. The form takes under a minute.",
  "created.next2.title": "Try it yourself",
  "created.next2.body":
    "Open the public page and submit a test testimonial to see the whole flow.",
  "created.next3.title": "Watch your dashboard",
  "created.next3.body":
    "New submissions land here automatically. Open the dashboard to read and manage them.",
  "created.next4.title": "Back to all spaces",
  "created.next4.body": "See every space you have created.",
  "created.slug": "Space ID",

  // --- Public page ------------------------------------------------------
  "public.badge": "Share your experience",
  "public.openedOn": "Open since {date}",
  "public.formTitle": "Write your testimonial",
  "public.formSubtitle":
    "Your name and message are required. A star rating is optional.",
  "public.field.name.label": "Your name",
  "public.field.name.placeholder": "e.g. Nusrat Jahan",
  "public.field.name.help": "The name you would like shown with your testimonial.",
  "public.field.content.label": "Your testimonial",
  "public.field.content.placeholder":
    "What did you take away from this experience?",
  "public.field.content.help": "A few sentences in your own words is perfect.",
  "public.field.rating.label": "Rating",
  "public.field.rating.help": "Optional — rate your experience out of five.",
  "public.rating.none": "No rating",
  "public.rating.of": "{value} of 5",
  "public.rating.hover": "Hover {value} of 5",
  "public.rating.clear": "Clear",
  "public.rating.label": "Star rating, 1 to 5",
  "public.submit": "Send my testimonial",
  "public.submitting": "Sending…",
  "public.successTitle": "Thank you, {name}.",
  "public.successBody":
    "Your testimonial has been sent to the owner of this space. It is now on its way to their dashboard.",
  "public.submitAnother": "Write another one",
  "public.consent":
    "By sending this, you agree that your name and message are shared with the owner of this space.",
  "public.ownerHint": "Are you the owner?",
  "public.openDashboard": "Open the dashboard",
  "public.guestsTitle": "Testimonials",
  "public.guestsSubtitle": "What others have shared.",
  "public.emptyTitle": "No testimonials yet",
  "public.emptyBody":
    "Be the first to share your experience — your note will appear right here.",
  "public.errorNetwork":
    "We could not reach the server. Check your connection and try again.",
  "public.errorInvalid": "The server returned an invalid response.",
  "public.errorNotFound":
    "This testimonial space no longer exists. The link may be wrong.",
  "public.errorGeneric": "Something went wrong. Please try again.",
  "public.errorPaused":
    "This space is not currently accepting testimonials.",
  "public.pausedTitle": "Submissions are paused",
  "public.pausedBody":
    "This space is currently {status}. New testimonials are not being accepted right now.",
  "public.pausedAction": "Open pricing",
  "public.pausedHome": "Back to home",
  "public.submittedOn": "Submitted {date}",

  // --- Dashboard --------------------------------------------------------
  "dash.title": "Dashboard",
  "dash.spaceTitle": "Space",
  "dash.backToSpaces": "All spaces",
  "dash.overview": "Overview",
  "dash.stat.total": "Total testimonials",
  "dash.stat.totalHintOne": "1 submission so far",
  "dash.stat.totalHintMany": "{count} submissions so far",
  "dash.stat.totalHintNone": "No submissions yet",
  "dash.stat.rated": "With a rating",
  "dash.stat.ratedHint": "{count} of {total} left a star rating",
  "dash.stat.ratedHintNone": "Nobody has rated yet",
  "dash.stat.average": "Average rating",
  "dash.stat.averageNone": "No ratings yet",
  "dash.stat.latest": "Latest submission",
  "dash.stat.latestNone": "Awaiting the first one",
  "dash.testimonials": "Testimonials",
  "dash.testimonialsSubtitle": "Newest first. Edit anything that needs a fix.",
  "dash.emptyTitle": "No testimonials yet",
  "dash.emptyBody":
    "Share the public link with your customers. Everything they send will appear here.",
  "dash.openPublic": "Open public page",
  "dash.settings": "Space settings",
  "dash.settingsTitle": "Your public page",
  "dash.settingsSubtitle": "What your customers see when they open the link.",
  "dash.settingsName": "Space name",
  "dash.settingsMessage": "Message",
  "dash.settingsCreated": "Created",
  "dash.settingsSlug": "Space ID",
  "dash.shareTitle": "Share your page",
  "dash.shareBody":
    "Send this link to anyone who should leave you a testimonial.",
  "dash.manageBilling": "Manage billing",
  "dash.viewOnSite": "View page",
  "dash.editTitle": "Edit testimonial",
  "dash.editContentLabel": "Testimonial text",
  "dash.editRatingLabel": "Rating",
  "dash.saveChanges": "Save changes",
  "dash.savedToast": "Changes saved",
  "dash.cancelEdit": "Cancel",
  "dash.editedBadge": "Edited",
  "dash.errorEmpty": "The testimonial cannot be empty.",
  "dash.errorTooLong": "The testimonial is too long.",
  "dash.errorNetwork": "We could not reach the server. Check your connection.",
  "dash.errorSaveFailed": "We could not save your changes. Please try again.",
  "dash.justNow": "just now",
  "dash.minutesAgo": "{count}m ago",
  "dash.hoursAgo": "{count}h ago",
  "dash.daysAgo": "{count}d ago",
  "dash.ratingOf": "Rating {value} of 5",
  "dash.copyFailed": "Your browser blocked copying. Select the link and press Ctrl + C.",
  "dash.selectAll": "Select all",

  // --- Billing ----------------------------------------------------------
  "billing.badge": "Pricing",
  "billing.title": "One simple plan",
  "billing.subtitle":
    "Public submissions, a private dashboard, editing and rating insights. Cancel whenever you like.",
  "billing.monthly": "Monthly",
  "billing.annual": "Annual",
  "billing.perMonth": "per month",
  "billing.perYear": "per year",
  "billing.perMonthEquivalent": "{price}/mo",
  "billing.saveBadge": "Save 17%",
  "billing.faqTitle": "Frequently asked",
  "billing.faq1.q": "Can visitors send testimonials on a free space?",
  "billing.faq1.a":
    "A free space is read-only. Activate Pro to accept new testimonials, edit them, and see rating insights. Existing testimonials stay on your dashboard.",
  "billing.faq2.q": "What happens if a payment fails?",
  "billing.faq2.a":
    "The space moves to Past Due. Your dashboard stays readable, but new submissions pause until the payment is resolved.",
  "billing.faq3.q": "Is this real money?",
  "billing.faq3.a":
    "No. The integration uses Stripe test mode by default, so no real card is ever charged. Switch to live keys when you are ready to go live.",
  "billing.faq4.q": "How do I cancel?",
  "billing.faq4.a":
    "Open the customer portal from your dashboard. The space stays active until the end of the period you already paid for.",
  "billing.testModeTitle": "Billing is in test mode",
  "billing.testModeBody":
    "The checkout below works end to end with Stripe test cards. No real payment is taken.",
  "billing.activate": "Activate Pro",
  "billing.activated": "Already on Pro",
  "billing.pickSpace": "Pick a space first",
  "billing.backToDashboard": "Back to dashboard",
  "billing.checkoutError":
    "We could not open checkout. Please try again in a moment.",

  "billing.return.canceledTitle": "Checkout canceled",
  "billing.return.canceledBody":
    "No charge was made. You can come back and try again whenever you like.",
  "billing.return.activeTitle": "You are on Pro",
  "billing.return.activeBody":
    "Your testimonial space is now active. Public submissions and dashboard editing are enabled.",
  "billing.return.pendingTitle": "Almost there",
  "billing.return.pendingBody":
    "We received the checkout but the first payment has not cleared yet. Give it a moment.",
  "billing.return.workingTitle": "Confirming your subscription",
  "billing.return.workingBody":
    "Stripe is finishing the subscription. Your dashboard will update within a few seconds.",
  "billing.return.openDashboard": "Open dashboard",
  "billing.return.currentStatus": "Current status",
  "billing.return.testNote":
    "Billing is in test mode — set the Stripe environment variables to fully exercise this flow.",

  "billing.status.free": "Free preview",
  "billing.status.active": "Active · Pro",
  "billing.status.pastDue": "Payment past due",
  "billing.status.canceled": "Canceled",
  "billing.status.unknown": "Unknown",

  "billing.banner.freeTitle": "Billing: {status}",
  "billing.banner.freeBody":
    "This space is on the free preview, so new submissions are paused. Activate Pro to open the public form.",
  "billing.banner.pastDueBody":
    "New submissions are paused. Update your payment method from the Stripe customer portal to resume.",
  "billing.banner.canceledBody":
    "Your subscription was canceled. Existing testimonials are still readable below, but new submissions are paused.",
  "billing.banner.updatePayment": "Update payment method",
  "billing.banner.reactivate": "Reactivate Pro",

  // --- Not found / errors ------------------------------------------------
  "notFound.public.title": "Space not found",
  "notFound.public.body":
    "We could not find a testimonial space with that link. It may have been deleted, or the address may be wrong.",
  "notFound.public.hint":
    "If someone sent you this link, ask them to share it again.",
  "notFound.public.cta": "Create a new space",
  "notFound.created.title": "Space not found",
  "notFound.created.body":
    "We could not find a space with that ID. It may have been deleted, or the link may be wrong.",
  "notFound.dashboard.title": "Dashboard not found",
  "notFound.dashboard.body":
    "We could not find a dashboard for that space. It may have been deleted, or the link may be wrong.",
  "notFound.root.title": "Page not found",
  "notFound.root.body":
    "The page you were looking for does not exist, or it may have moved.",
  "notFound.cta": "Back to home",
} as const;

export type TranslationKey = keyof typeof en;

/**
 * The Bengali dictionary. Typed as `Record<TranslationKey, string>` so a
 * missing key is a compile error rather than a runtime blank.
 */
const bn: Record<TranslationKey, string> = {
  "brand.name": "টেস্টিমোনিয়াল স্পেস",
  "brand.tagline": "সহজেই টেস্টিমোনিয়াল সংগ্রহ করুন",
  "brand.skipToContent": "মূল অংশে যান",

  "nav.howItWorks": "কীভাবে কাজ করে",
  "nav.features": "সুবিধা",
  "nav.pricing": "মূল্য",
  "nav.dashboard": "ড্যাশবোর্ড",
  "nav.allSpaces": "সব স্পেস",
  "nav.createSpace": "স্পেস তৈরি করুন",
  "nav.openMenu": "মেনু খুলুন",
  "nav.closeMenu": "মেনু বন্ধ করুন",
  "nav.language": "ভাষা",
  "nav.switchToEnglish": "ইংরেজিতে দেখুন",
  "nav.switchToBengali": "বাংলায় দেখুন",
  "nav.publicPage": "পাবলিক পেজ",
  "nav.home": "হোম",

  "common.create": "তৈরি করুন",
  "common.cancel": "বাতিল",
  "common.save": "সংরক্ষণ",
  "common.saving": "সংরক্ষণ হচ্ছে…",
  "common.copy": "কপি",
  "common.copied": "কপি হয়েছে",
  "common.close": "বন্ধ",
  "common.loading": "লোড হচ্ছে",
  "common.retry": "আবার চেষ্টা করুন",
  "common.back": "ফিরে যান",
  "common.backToHome": "হোমে ফিরুন",
  "common.optional": "ঐচ্ছিক",
  "common.required": "আবশ্যক",
  "common.edit": "সম্পাদনা",
  "common.open": "খুলুন",
  "common.visit": "দেখুন",
  "common.readMore": "আরও পড়ুন",
  "common.step": "ধাপ",
  "common.of": "এর",
  "common.yes": "হ্যাঁ",
  "common.no": "না",

  "home.badge": "কোচ, কনটেন্ট ক্রিয়েটর ও স্টুডিওর জন্য তৈরি",
  "home.title": "সুন্দর টেস্টিমোনিয়াল শুরু হয় নিজের একটি স্পেস থেকে।",
  "home.titleAccent": "নিজের একটি স্পেস থেকে।",
  "home.subtitle":
    "কয়েক সেকেন্ডে একটি শেয়ারযোগ্য পেজ তৈরি করুন, শিক্ষার্থীদের লিঙ্কটি পাঠান, এবং সত্যিকারের কাজে লাগে এমন মতামত সংগ্রহ করুন — সব লেখা থাকবে আপনার নিজের ড্যাশবোর্ডে।",
  "home.ctaPrimary": "আপনার স্পেস তৈরি করুন",
  "home.ctaSecondary": "কীভাবে কাজ করে দেখুন",
  "home.badgeFree": "বিনামূল্যে শুরু",
  "home.badgeNoSignup": "সাইন-আপ লাগে না",
  "home.badgeBilingual": "ইংরেজি ও বাংলা",
  "home.previewLabel": "আপনার পাবলিক টেস্টিমোনিয়াল পেজ",
  "home.previewCaption":
    "একটি সুন্দর, ব্র্যান্ডেড পেজ — যেখানে আপনার গ্রাহকরা সহজেই লিখতে পারবেন।",
  "home.statsSpaces": "তৈরি হওয়া স্পেস",
  "home.statsTestimonials": "সংগৃহীত টেস্টিমোনিয়াল",
  "home.yourSpaces": "আপনার স্পেস",
  "home.yourSpacesSubtitle":
    "প্রতিটি স্পেসের নিজস্ব পাবলিক পেজ ও প্রাইভেট ড্যাশবোর্ড আছে।",
  "home.spacesCount": "{count}টি স্পেস",
  "home.spacesCountOne": "১টি স্পেস",

  "how.title": "কীভাবে কাজ করে",
  "how.subtitle":
    "তিনটি ধাপ। কোনো সেটআপ, কোনো ইন্টিগ্রেশন বা প্রযুক্তিগত জ্ঞানের প্রয়োজন নেই।",
  "how.step1.title": "স্পেস তৈরি করুন",
  "how.step1.body":
    "একটি নাম দিন এবং গ্রাহকদের জন্য একটি ছোট বার্তা লিখুন। এটুকুই প্রয়োজন।",
  "how.step2.title": "লিঙ্কটি শেয়ার করুন",
  "how.step2.body":
    "ইমেইল, বায়োলিংক বা হোয়াটসঅ্যাপে আপনার পেজটি পাঠান। সব উত্তর এক জায়গায় জমা হবে।",
  "how.step3.title": "পড়ুন এবং ব্যবহার করুন",
  "how.step3.body":
    "আপনার ড্যাশবোর্ডে নাম, রেটিং ও তারিখসহ প্রতিটি টেস্টিমোনিয়াল আসবে — শেয়ার করার জন্য প্রস্তুত।",

  "features.title": "যা দরকার, শুধু তাই",
  "features.subtitle":
    "সহজ ও ভাবনাময় টুল — টেস্টিমোনিয়াল সংগ্রহকে করে হালকা মনে হয়।",
  "features.card1.title": "নিজের ব্র্যান্ডের পেজ",
  "features.card1.body":
    "স্পেসের নাম ও বার্তাসহ একটি নিজস্ব ঠিকানা। এটি আপনার ব্র্যান্ডেরই অংশ মনে হয়, কারণ এটি তাই।",
  "features.card2.title": "সবাই ব্যবহার করতে পারেন এমন সহজ ফর্ম",
  "features.card2.body":
    "নাম, বার্তা এবং ঐচ্ছিক স্টার রেটিং। বড় ফিল্ড, পরিষ্কার লেবেল, কোনো বিভ্রান্তি নেই।",
  "features.card3.title": "প্রাইভেট ড্যাশবোর্ড",
  "features.card3.body":
    "আপনার সত্যিকারের তথ্য থেকে হিসাব করা সংখ্যা ও গড় রেটিংসহ প্রতিটি জমা, নতুনগুলো আগে।",
  "features.card4.title": "যেকোনো কিছু সাথে সাথে সম্পাদনা",
  "features.card4.body":
    "একটি টাইপিং ভুল বা রেটিং বদলে দিন কয়েক সেকেন্ডে — টিকিট লাগে না, অপেক্ষা করতে হয় না।",
  "features.card5.title": "আপনার ভাষায়ই থাকে",
  "features.card5.body":
    "পুরো ইন্টারফেস ইংরেজি ও বাংলার মধ্যে বদলে নিন। গ্রাহকরা নিজের ভাষাতেই লিখবেন।",
  "features.card6.title": "প্রতিটি ফোনে ঠিকভাবে চলে",
  "features.card6.body":
    "সঠিকভাবে ডিজাইন করা মোবাইল লেআউট, কারণ আপনার বেশিরভাগ গ্রাহক লিঙ্কটি ফোনেই খুলবেন।",

  "example.title": "আপনার গ্রাহকরা যা বলবেন",
  "example.subtitle":
    "সত্যিকারের উত্তর আসে ছোট ও আন্তরিক কথায়। আপনার ড্যাশবোর্ড যেমন বার্তা সংগ্রহ করে, তেমন একটি উদাহরণ:",
  "example.cta": "আপনার স্পেস দেখুন",
  "example.quote":
    "সাপ্তাহিক ফিডব্যাক সেশনে আমার স্টুডিও চালানোর ধরনটাই বদলে গেছে। এখন আমি আসলেই জানি আমার ক্লায়েন্টরা কী চান — আর তারা একটি সহজ ফর্ম পূরণ করে দেয়ে এটা তারাও ভালো লাগে।",

  "trust.title": "যারা ডেভেলপার নন, তাদের জন্যই বানানো",
  "trust.subtitle":
    "কোনো সেটআপ কল, কোড বা ইন্টিগ্রেশন নেই। শুধু একটি লিঙ্ক আর একটি ফর্ম।",
  "trust.point1.title": "কিছু ইনস্টল করতে হয় না",
  "trust.point1.body": "লিঙ্কটি খুলুন, কয়েক লাইন লিখুন, পাঠিয়ে দিন।",
  "trust.point2.title": "আপনার তথ্য আপনারই থাকে",
  "trust.point2.body":
    "আপনার টেস্টিমোনিয়াল আপনার ড্যাশবোর্ডেই থাকে — যেকোনো জায়গায় ব্যবহার করতে প্রস্তুত।",
  "trust.point3.title": "শুরু করতে বিনামূল্যে",
  "trust.point3.body":
    "প্রথম স্পেসটি বিনামূল্যে তৈরি করুন। প্রয়োজন বাড়লেই তখন আপগ্রেড করুন।",

  "finalCta.title": "আরও ভালো টেস্টিমোনিয়াল সংগ্রহ করতে প্রস্তুত?",
  "finalCta.subtitle":
    "এখনই আপনার স্পেস তৈরি করুন — এক মিনিটেরও কম সময় লাগে, আর তাৎক্ষণিক শেয়ার করতে পারবেন।",
  "finalCta.button": "আপনার স্পেস তৈরি করুন",
  "finalCta.note": "বিনামূল্যে শুরু · সাইন-আপ লাগে না",

  "footer.product": "প্রোডাক্ট",
  "footer.company": "কোম্পানি",
  "footer.resources": "রিসোর্স",
  "footer.about": "পরিচিতি",
  "footer.contact": "যোগাযোগ",
  "footer.help": "সহায়তা কেন্দ্র",
  "footer.privacy": "গোপনীয়তা",
  "footer.terms": "শর্তাবলি",
  "footer.rights": "সর্বস্বত্ব সংরক্ষিত।",
  "footer.builtWith": "Next.js, Prisma ও SQLite দিয়ে তৈরি।",
  "footer.tagline":
    "কোচ ও কনটেন্ট ক্রিয়েটরদের জন্য গুরুত্বপূর্ণ মতামত সংগ্রহের একটি শান্ত ও সহজ উপায়।",

  "create.title": "আপনার স্পেস তৈরি করুন",
  "create.subtitle":
    "দুটি তথ্য দিন — ব্যস, শেষ। পরে ইচ্ছা করলে বদলাতে পারবেন, এখানকার কিছুই স্থায়ী নয়।",
  "create.field.title.label": "স্পেসের নাম",
  "create.field.title.help":
    "আপনার স্পেসের নাম। গ্রাহকরা পেজের উপরে এটি দেখবেন।",
  "create.field.title.placeholder": "যেমন: ইয়োগা স্টুডিও কি আপনার প্রস্তাব করবেন?",
  "create.field.title.counter": "{count}/{max} অক্ষর",
  "create.field.message.label": "গ্রাহকদের জন্য বার্তা",
  "create.field.message.help":
    "গ্রাহকদের কী লিখতে চান তা সংক্ষেপে লিখুন। স্নেহময় ও স্পষ্ট হলে ভালো।",
  "create.field.message.placeholder":
    "হ্যালো! আপনার প্রথম মাস কেমন গেল জানতে চাই। সবচেয়ে ভালো কী লাগল?",
  "create.field.message.counter": "{count}/{max} অক্ষর",
  "create.submit": "স্পেস তৈরি করুন",
  "create.submitting": "স্পেস তৈরি হচ্ছে…",
  "create.collapse": "আরেকটি স্পেস তৈরি করুন",
  "create.successTitle": "স্পেস তৈরি হয়েছে",
  "create.successBody":
    "আপনার স্পেস প্রস্তুত। টেস্টিমোনিয়াল সংগ্রহ শুরু করতে নিচের লিঙ্কটি শেয়ার করুন।",
  "create.openSuccess": "স্পেসটি খুলুন",
  "create.errorTitle": "কিছু একটা সমস্যা হয়েছে",
  "create.errorNetwork":
    "সার্ভারে পৌঁছানো যায়নি। সংযোগ দেখে আবার চেষ্টা করুন।",
  "create.errorInvalid": "সার্ভার থেকে সঠিক উত্তর আসেনি।",
  "create.errorGeneric": "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।",

  "validation.title.required": "স্পেসের একটি নাম লিখুন।",
  "validation.title.tooLong": "নামটি {max} অক্ষরের মধ্যে রাখুন।",
  "validation.message.required": "গ্রাহকদের জন্য একটি ছোট বার্তা লিখুন।",
  "validation.message.tooLong": "বার্তাটি {max} অক্ষরের মধ্যে রাখুন।",
  "validation.name.required": "আপনার নাম লিখুন।",
  "validation.name.tooLong": "নামটি {max} অক্ষরের মধ্যে রাখুন।",
  "validation.content.required": "আপনার টেস্টিমোনিয়ালটি লিখুন।",
  "validation.content.tooLong": "টেস্টিমোনিয়ালটি {max} অক্ষরের মধ্যে রাখুন।",
  "validation.rating.range": "১ থেকে ৫ এর মধ্যে একটি রেটিং বেছে নিন।",
  "validation.required": "এই ঘরটি পূরণ করা আবশ্যক।",

  "created.title": "আপনার স্পেস প্রস্তুত",
  "created.subtitle":
    "গ্রাহকদের সাথে এই লিঙ্কটি শেয়ার করুন। তারা যা পাঠাবেন, সবই আপনার ড্যাশবোর্ডে আসবে।",
  "created.publicUrl": "পাবলিক লিঙ্ক",
  "created.copyLink": "লিঙ্ক কপি করুন",
  "created.copied": "লিঙ্ক কপি হয়েছে",
  "created.copyBlocked":
    "ব্রাউজার কপি করতে দেয়নি। নিচের লিঙ্কটি সিলেক্ট করে Ctrl + C চাপুন।",
  "created.openPage": "পাবলিক পেজ খুলুন",
  "created.nextTitle": "এরপর কী করবেন",
  "created.next1.title": "গ্রাহকদের পাঠান",
  "created.next1.body":
    "ইমেইল, হোয়াটসঅ্যাপ বা বায়োলিংকে লিঙ্কটি বসান। ফর্ম পূরণ করতে এক মিনিটেরও কম লাগে।",
  "created.next2.title": "নিজে চেষ্টা করুন",
  "created.next2.body":
    "পাবলিক পেজটি খুলে একটি টেস্ট টেস্টিমোনিয়াল পাঠান — পুরো প্রক্রিয়াটি দেখে নিন।",
  "created.next3.title": "ড্যাশবোর্ড দেখুন",
  "created.next3.body":
    "নতুন জমা এখানে নিজে থেকেই আসবে। ড্যাশবোর্ড খুলে সব পড়ুন ও পরিচালনা করুন।",
  "created.next4.title": "সব স্পেসে ফিরে যান",
  "created.next4.body": "আপনার তৈরি করা সব স্পেস দেখুন।",
  "created.slug": "স্পেস আইডি",

  "public.badge": "আপনার অভিজ্ঞতা শেয়ার করুন",
  "public.openedOn": "{date} থেকে চালু",
  "public.formTitle": "আপনার টেস্টিমোনিয়াল লিখুন",
  "public.formSubtitle":
    "নাম ও বার্তা আবশ্যক। স্টার রেটিং দেওয়া ঐচ্ছিক।",
  "public.field.name.label": "আপনার নাম",
  "public.field.name.placeholder": "যেমন: নুসরাত জাহান",
  "public.field.name.help": "যে নামে আপনার টেস্টিমোনিয়াল দেখানো হবে।",
  "public.field.content.label": "আপনার টেস্টিমোনিয়াল",
  "public.field.content.placeholder":
    "এই অভিজ্ঞতা থেকে আপনি কী নিয়ে গেলেন?",
  "public.field.content.help": "নিজের ভাষায় কয়েক লাইনই যথেষ্ট।",
  "public.field.rating.label": "রেটিং",
  "public.field.rating.help": "ঐচ্ছিক — পাঁচের মধ্যে আপনার অভিজ্ঞতা রেট করুন।",
  "public.rating.none": "কোনো রেটিং নেই",
  "public.rating.of": "{value} / ৫",
  "public.rating.hover": "{value} / ৫ প্রিভিউ",
  "public.rating.clear": "মুছুন",
  "public.rating.label": "স্টার রেটিং, ১ থেকে ৫",
  "public.submit": "টেস্টিমোনিয়াল পাঠান",
  "public.submitting": "পাঠানো হচ্ছে…",
  "public.successTitle": "ধন্যবাদ, {name}।",
  "public.successBody":
    "আপনার টেস্টিমোনিয়ালটি পাঠিয়ে দেওয়া হয়েছে এবং এখন তা ড্যাশবোর্ডে পৌঁছে যাচ্ছে।",
  "public.submitAnother": "আরেকটি লিখুন",
  "public.consent":
    "পাঠিয়ে দেওয়ার মাধ্যমে আপনি সম্মতি দিচ্ছেন যে আপনার নাম ও বার্তা এই স্পেসের মালিকের সাথে ভাগ করা হবে।",
  "public.ownerHint": "আপনি কি মালিক?",
  "public.openDashboard": "ড্যাশবোর্ড খুলুন",
  "public.guestsTitle": "টেস্টিমোনিয়াল",
  "public.guestsSubtitle": "অন্যরা যা শেয়ার করেছেন।",
  "public.emptyTitle": "এখনো কোনো টেস্টিমোনিয়াল নেই",
  "public.emptyBody":
    "সর্বপ্রথম আপনার অভিজ্ঞতা শেয়ার করুন — আপনার কথাটি এখানেই দেখা যাবে।",
  "public.errorNetwork":
    "সার্ভারে পৌঁছানো যায়নি। সংযোগ দেখে আবার চেষ্টা করুন।",
  "public.errorInvalid": "সার্ভার থেকে সঠিক উত্তর আসেনি।",
  "public.errorNotFound":
    "এই টেস্টিমোনিয়াল স্পেসটি আর নেই। লিঙ্কটি ভুল হতে পারে।",
  "public.errorGeneric": "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।",
  "public.errorPaused": "এই স্পেসটি এখন টেস্টিমোনিয়াল নিতে পারছে না।",
  "public.pausedTitle": "জমা বন্ধ আছে",
  "public.pausedBody":
    "এই স্পেসটি বর্তমানে {status}। এই মুহূর্তে নতুন টেস্টিমোনিয়াল নেওয়া হচ্ছে না।",
  "public.pausedAction": "মূল্য দেখুন",
  "public.pausedHome": "হোমে ফিরুন",
  "public.submittedOn": "{date} তারিখে জমা",

  "dash.title": "ড্যাশবোর্ড",
  "dash.spaceTitle": "স্পেস",
  "dash.backToSpaces": "সব স্পেস",
  "dash.overview": "সারসংক্ষেপ",
  "dash.stat.total": "মোট টেস্টিমোনিয়াল",
  "dash.stat.totalHintOne": "এখন পর্যন্ত ১টি জমা",
  "dash.stat.totalHintMany": "এখন পর্যন্ত {count}টি জমা",
  "dash.stat.totalHintNone": "এখনো কোনো জমা নেই",
  "dash.stat.rated": "রেটিংসহ",
  "dash.stat.ratedHint": "{total}টির মধ্যে {count}টি রেটিং দিয়েছেন",
  "dash.stat.ratedHintNone": "এখনো কেউ রেটিং দেননি",
  "dash.stat.average": "গড় রেটিং",
  "dash.stat.averageNone": "এখনো কোনো রেটিং নেই",
  "dash.stat.latest": "সর্বশেষ জমা",
  "dash.stat.latestNone": "প্রথম জমার অপেক্ষায়",
  "dash.testimonials": "টেস্টিমোনিয়াল",
  "dash.testimonialsSubtitle":
    "নতুনগুলো আগে। প্রয়োজন হলে যেকোনোটি সম্পাদনা করুন।",
  "dash.emptyTitle": "এখনো কোনো টেস্টিমোনিয়াল নেই",
  "dash.emptyBody":
    "গ্রাহকদের সাথে পাবলিক লিঙ্কটি শেয়ার করুন। তারা যা পাঠাবেন সবই এখানে আসবে।",
  "dash.openPublic": "পাবলিক পেজ খুলুন",
  "dash.settings": "স্পেস সেটিংস",
  "dash.settingsTitle": "আপনার পাবলিক পেজ",
  "dash.settingsSubtitle": "গ্রাহকরা লিঙ্কটি খুললে যা দেখেন।",
  "dash.settingsName": "স্পেসের নাম",
  "dash.settingsMessage": "বার্তা",
  "dash.settingsCreated": "তৈরি",
  "dash.settingsSlug": "স্পেস আইডি",
  "dash.shareTitle": "পেজটি শেয়ার করুন",
  "dash.shareBody":
    "যাদের কাছ থেকে টেস্টিমোনিয়াল চাইবেন, তাদের এই লিঙ্কটি পাঠান।",
  "dash.manageBilling": "বিলিং পরিচালনা",
  "dash.viewOnSite": "পেজ দেখুন",
  "dash.editTitle": "টেস্টিমোনিয়াল সম্পাদনা",
  "dash.editContentLabel": "টেস্টিমোনিয়ালের লেখা",
  "dash.editRatingLabel": "রেটিং",
  "dash.saveChanges": "পরিবর্তন সংরক্ষণ",
  "dash.savedToast": "পরিবর্তন সংরক্ষিত হয়েছে",
  "dash.cancelEdit": "বাতিল",
  "dash.editedBadge": "সম্পাদিত",
  "dash.errorEmpty": "টেস্টিমোনিয়ালটি খালি রাখা যাবে না।",
  "dash.errorTooLong": "টেস্টিমোনিয়ালটি অনেক বড় হয়ে গেছে।",
  "dash.errorNetwork": "সার্ভারে পৌঁছানো যায়নি। সংযোগ দেখে নিন।",
  "dash.errorSaveFailed": "পরিবর্তন সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।",
  "dash.justNow": "এইমাত্র",
  "dash.minutesAgo": "{count} মিনিট আগে",
  "dash.hoursAgo": "{count} ঘণ্টা আগে",
  "dash.daysAgo": "{count} দিন আগে",
  "dash.ratingOf": "{value} / ৫ রেটিং",
  "dash.copyFailed": "ব্রাউজার কপি করতে দেয়নি। লিঙ্ক সিলেক্ট করে Ctrl + C চাপুন।",
  "dash.selectAll": "সব নির্বাচন করুন",

  "billing.badge": "মূল্য",
  "billing.title": "একটিই সহজ প্ল্যান",
  "billing.subtitle":
    "পাবলিক জমা, প্রাইভেট ড্যাশবোর্ড, সম্পাদনা ও রেটিং-বিশ্লেষণ। যেকোনো সময় বাতিল করতে পারবেন।",
  "billing.monthly": "মাসিক",
  "billing.annual": "বার্ষিক",
  "billing.perMonth": "প্রতি মাসে",
  "billing.perYear": "প্রতি বছরে",
  "billing.perMonthEquivalent": "{price}/মাস",
  "billing.saveBadge": "১৭% সাশ্রয়",
  "billing.faqTitle": "সাধারণ প্রশ্ন",
  "billing.faq1.q": "ফ্রি স্পেসে কি গ্রাহকরা টেস্টিমোনিয়াল পাঠাতে পারেন?",
  "billing.faq1.a":
    "ফ্রি স্পেস শুধু দেখার জন্য। নতুন টেস্টিমোনিয়াল নিতে, সম্পাদনা করতে ও রেটিং-বিশ্লেষণ দেখতে Pro চালু করুন। আগের টেস্টিমোনিয়াল ড্যাশবোর্ডেই থাকবে।",
  "billing.faq2.q": "পেমেন্ট ব্যর্থ হলে কী হবে?",
  "billing.faq2.a":
    "স্পেসটি Past Due অবস্থায় যাবে। ড্যাশবোর্ড দেখা যাবে, তবে পেমেন্ট ঠিক না হওয়া পর্যন্ত নতুন জমা বন্ধ থাকবে।",
  "billing.faq3.q": "এটি কি আসল টাকা?",
  "billing.faq3.a":
    "না। ইন্টিগ্রেশনটি ডিফল্টভাবে Stripe টেস্ট মোডে চলে, তাই কোনো আসল কার্ড থেকে টাকা কাটা হয় না। প্রস্তুত হলে লাইভ কী ব্যবহার করুন।",
  "billing.faq4.q": "কীভাবে বাতিল করব?",
  "billing.faq4.a":
    "ড্যাশবোর্ড থেকে কাস্টমার পোর্টাল খুলুন। আপনার পরিশোধিত সময় শেষ হওয়া পর্যন্ত স্পেসটি চালু থাকবে।",
  "billing.testModeTitle": "বিলিং টেস্ট মোডে আছে",
  "billing.testModeBody":
    "নিচের চেকআউটটি Stripe টেস্ট কার্ড দিয়ে পুরোপুরি কাজ করে। কোনো আসল পেমেন্ট নেওয়া হয় না।",
  "billing.activate": "Pro চালু করুন",
  "billing.activated": "ইতিমধ্যে Pro-তে আছেন",
  "billing.pickSpace": "প্রথমে একটি স্পেস বেছে নিন",
  "billing.backToDashboard": "ড্যাশবোর্ডে ফিরুন",
  "billing.checkoutError":
    "চেকআউট খোলা যায়নি। এক মুহূর পরে আবার চেষ্টা করুন।",

  "billing.return.canceledTitle": "চেকআউট বাতিল হয়েছে",
  "billing.return.canceledBody":
    "কোনো টাকা কাটা হয়নি। যেকোনো সময় ফিরে এসে আবার চেষ্টা করতে পারেন।",
  "billing.return.activeTitle": "আপনি Pro-তে আছেন",
  "billing.return.activeBody":
    "আপনার টেস্টিমোনিয়াল স্পেসটি এখন চালু। পাবলিক জমা ও ড্যাশবোর্ড সম্পাদনা সক্রিয় হয়েছে।",
  "billing.return.pendingTitle": "প্রায় হয়ে গেছে",
  "billing.return.pendingBody":
    "চেকআউট আমরা পেয়েছি, কিন্তু প্রথম পেমেন্ট এখনো ক্লিয়ার হয়নি। একটু সময় দিন।",
  "billing.return.workingTitle": "সাবস্ক্রিপশন নিশ্চিত করা হচ্ছে",
  "billing.return.workingBody":
    "Stripe সাবস্ক্রিপশনটি শেষ করছে। কয়েক সেকেন্ডের মধ্যেই আপনার ড্যাশবোর্ড হালনাগাদ হবে।",
  "billing.return.openDashboard": "ড্যাশবোর্ড খুলুন",
  "billing.return.currentStatus": "বর্তমান অবস্থা",
  "billing.return.testNote":
    "বিলিং টেস্ট মোডে আছে — পুরো প্রক্রিয়া যাচাই করতে Stripe-এর এনভায়রনমেন্ট ভ্যারিয়েবল সেট করুন।",

  "billing.status.free": "ফ্রি প্রিভিউ",
  "billing.status.active": "সক্রিয় · Pro",
  "billing.status.pastDue": "পেমেন্ট বাকি",
  "billing.status.canceled": "বাতিল হয়েছে",
  "billing.status.unknown": "অজানা",

  "billing.banner.freeTitle": "বিলিং: {status}",
  "billing.banner.freeBody":
    "এই স্পেসটি ফ্রি প্রিভিউতে আছে, তাই নতুন জমা বন্ধ আছে। পাবলিক ফর্ম খুলতে Pro চালু করুন।",
  "billing.banner.pastDueBody":
    "নতুন জমা বন্ধ আছে। চালু করতে Stripe কাস্টমার পোর্টাল থেকে পেমেন্ট পদ্ধতি আপডেট করুন।",
  "billing.banner.canceledBody":
    "আপনার সাবস্ক্রিপশন বাতিল হয়েছে। নিচের পুরোনো টেস্টিমোনিয়ালগুলো পড়া যাবে, তবে নতুন জমা বন্ধ আছে।",
  "billing.banner.updatePayment": "পেমেন্ট পদ্ধতি আপডেট",
  "billing.banner.reactivate": "Pro আবার চালু করুন",

  "notFound.public.title": "স্পেস পাওয়া যায়নি",
  "notFound.public.body":
    "এই লিঙ্কে কোনো টেস্টিমোনিয়াল স্পেস পাওয়া যায়নি। এটি মুছে ফেলা হয়ে থাকতে পারে, অথবা ঠিকানাটি ভুল হতে পারে।",
  "notFound.public.hint":
    "কেউ এই লিঙ্কটি দিয়ে থাকলে তাকে আবার পাঠাতে বলুন।",
  "notFound.public.cta": "নতুন স্পেস তৈরি করুন",
  "notFound.created.title": "স্পেস পাওয়া যায়নি",
  "notFound.created.body":
    "এই আইডির কোনো স্পেস পাওয়া যায়নি। এটি মুছে ফেলা হয়ে থাকতে পারে, অথবা লিঙ্কটি ভুল হতে পারে।",
  "notFound.dashboard.title": "ড্যাশবোর্ড পাওয়া যায়নি",
  "notFound.dashboard.body":
    "এই স্পেসের ড্যাশবোর্ড পাওয়া যায়নি। এটি মুছে ফেলা হয়ে থাকতে পারে, অথবা লিঙ্কটি ভুল হতে পারে।",
  "notFound.root.title": "পেজ পাওয়া যায়নি",
  "notFound.root.body":
    "আপনি যে পেজটি খুঁজছেন সেটি নেই, অথবা সেটি সরানো হয়ে গেছে।",
  "notFound.cta": "হোমে ফিরুন",
};

export const dictionaries = { en, bn } as const;

/**
 * Interpolate `{name}` placeholders in a translated string.
 * Unknown placeholders are left untouched so a missing value is visible
 * during development rather than rendering "undefined".
 */
export function interpolate(
  template: string,
  values?: Record<string, string | number>,
): string {
  if (!values) return template;
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = values[key];
    return value === undefined ? match : String(value);
  });
}

/** Every key in the English dictionary — used by tests and dev checks. */
export type TranslationDictionary = typeof en;
