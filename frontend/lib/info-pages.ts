import { DELIVERY_CHARGE, FREE_DELIVERY_FROM } from "./delivery";
import { formatPrice } from "./format";

/** Sample details. Replace them with the shop's real ones before going online. */
export const CONTACT = {
  email: "hello@plantify.example",
  phone: "9800000000",
  address: "Jhamsikhel, Lalitpur, Nepal",
  hours: "Sunday to Friday, 10 AM to 6 PM",
};

interface Section {
  heading: string;
  text?: string;
  points?: string[];
}

export interface InfoPage {
  title: string;
  intro: string;
  /** Shown on policies, so readers know which version they are reading. */
  updated?: string;
  sections?: Section[];
}

const UPDATED = "December 30, 2026";

export const infoPages: Record<string, InfoPage> = {
  "contact-us": {
    title: "Contact Us",
    intro: "Questions about a plant, an order or a delivery? Call or write to us and we will be glad to help.",
    sections: [
      {
        heading: "Asking about an order",
        text: "Please have your order number ready. It starts with PLT and you can find it under My Orders.",
      },
      {
        heading: "Asking about a plant",
        text: "Tell us the plant's name, where it stands and how often you water it. A clear photo by email helps us most.",
      },
    ],
  },
  "care-support": {
    title: "Care Support",
    intro: "Most plant problems come down to light or water. Start here, and contact us if your plant still looks unhappy.",
    sections: [
      {
        heading: "Common signs and what to try",
        points: [
          "Yellow leaves: often too much water. Let the top of the soil dry out and check that the pot can drain.",
          "Brown, crispy tips: often dry air or missed watering. Water evenly and mist plants that like humidity.",
          "Long, thin stems: usually too little light. Move the plant closer to a bright window.",
          "Pale or scorched patches: usually harsh midday sun. Move the plant back or use a thin curtain.",
        ],
      },
      {
        heading: "A new plant at home",
        text: "A few dropped leaves in the first two weeks are normal while a plant settles in. Keep it in one place and wait before repotting.",
      },
      {
        heading: "Reminders on your dashboard",
        text: "Sign in and add your plants to your dashboard. Today's Care then shows which ones need watering, misting or rotating.",
      },
    ],
  },
  "delivery-guide": {
    title: "Delivery Guide",
    intro: "What delivery costs, how it works and how to follow your order.",
    sections: [
      {
        heading: "Delivery charge",
        points: [
          `Orders under ${formatPrice(FREE_DELIVERY_FROM)}: ${formatPrice(DELIVERY_CHARGE)}.`,
          `Orders of ${formatPrice(FREE_DELIVERY_FROM)} or more: free.`,
          "Your cart shows the charge and the total before you order.",
        ],
      },
      {
        heading: "Where we deliver",
        text: "We deliver to addresses in Nepal. If we cannot reach yours, we will call you and cancel the order at no cost.",
      },
      {
        heading: "Following your order",
        points: [
          "Processing: we have your order and are getting your plants ready.",
          "In Transit: your plants are on the way. If we have set an arrival date, you will see it in your order.",
          "Delivered: your plants have arrived.",
        ],
      },
      {
        heading: "On the day",
        text: "We call your contact number before we deliver. You pay in cash when your plants arrive, so please keep the amount ready.",
      },
      {
        heading: "Changing or cancelling",
        text: "Contact us as soon as you can with your order number. We can cancel an order at any time before it is delivered.",
      },
    ],
  },
  "7-day-guarantee": {
    title: "7-Day Guarantee",
    intro: "Your plants should reach you healthy. If one does not, tell us within 7 days of delivery and we will put it right.",
    updated: UPDATED,
    sections: [
      {
        heading: "What is covered",
        points: [
          "Plants that arrive damaged, broken or clearly unhealthy.",
          "Pots and planters that arrive cracked or broken.",
          "Items that are different from what you ordered.",
        ],
      },
      {
        heading: "What is not covered",
        points: [
          "A few dropped or yellow leaves while a plant settles in.",
          "Damage after delivery, such as too much water, strong sun, frost, pests or pets.",
          "Small differences in size, shape or colour, because every plant grows differently.",
        ],
      },
      {
        heading: "How to claim",
        points: [
          "Contact us within 7 days of delivery.",
          "Send your order number and clear photos of the whole plant and the problem.",
          "Keep the plant and its pot until we reply.",
        ],
      },
      {
        heading: "What we will do",
        text: "We will replace the item at no extra cost. If it is out of stock, we will refund what you paid for it.",
      },
    ],
  },
  "privacy-policy": {
    title: "Privacy Policy",
    intro: "What Plantify knows about you, why we keep it and what you can ask us to do.",
    updated: UPDATED,
    sections: [
      {
        heading: "What we keep",
        points: [
          "Your account: name, email address and a scrambled form of your password that we cannot read.",
          "Your orders: items, total, and the name, contact number, email and address you gave for delivery.",
          "Your dashboard: the plants you add and when you cared for them.",
          "Your email address, if you subscribe to our notes.",
        ],
      },
      {
        heading: "How we use it",
        text: "We use it to run your account, prepare and deliver your orders, show your care reminders and answer your questions. We do not sell it.",
      },
      {
        heading: "Who can see it",
        text: "Other customers cannot see your orders or plants. Our shop team can see your order and delivery details so that your plants reach you.",
      },
      {
        heading: "What stays in your browser",
        text: "Your sign-in, cart, saved plants and theme are stored on your own device. Signing out clears your sign-in, cart and saved plants. We do not use advertising or tracking cookies.",
      },
      {
        heading: "Payment",
        text: "You pay in cash on delivery, so we never ask for card or bank details.",
      },
      {
        heading: "Your choices",
        text: "You can change your name, email, care notes and password in Settings. Contact us to see or delete your information. We may need to keep records of past orders.",
      },
    ],
  },
  "terms-of-service": {
    title: "Terms of Service",
    intro: "The simple rules for using Plantify and ordering from us.",
    updated: UPDATED,
    sections: [
      {
        heading: "Your account",
        text: "You need an account to place an order. Please give correct details, keep your password private and tell us if you think someone else is using your account.",
      },
      {
        heading: "Prices and stock",
        text: "Prices are in Nepali rupees. They can change, but the total you see when you place an order is the total you pay. We check stock again when you order, so an item can sell out while it is in your cart.",
      },
      {
        heading: "Orders and payment",
        text: "Your order is placed when you see your order number. You pay in cash when it arrives. We may cancel an order if we cannot reach you, cannot deliver to your address or find a mistake in the order.",
      },
      {
        heading: "Cancellations and problems",
        text: "You can ask us to cancel an order at any time before it is delivered. If something arrives damaged or unhealthy, our 7-Day Guarantee applies.",
      },
      {
        heading: "Plants, children and pets",
        text: "Some plants are harmful if eaten. Check the pet note on each plant, and keep plants away from small children and animals.",
      },
      {
        heading: "Changes to these terms",
        text: "We may update these terms. The date on this page shows when they last changed.",
      },
    ],
  },
  "forgot-password": {
    title: "Forgot your password?",
    intro: "Password reset is not available yet. We are working on it.",
  },
};
