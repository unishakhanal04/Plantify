import { DELIVERY_CHARGE, FREE_DELIVERY_FROM } from "./delivery";
import { formatPrice } from "./format";

/** The shop's real contact details. Empty ones are hidden, so fill each in only once it is confirmed. */
export const CONTACT = {
  email: "",
  /** 10 digits, without +977. */
  phone: "",
  address: "",
  hours: "",
};

export const hasContact = Object.values(CONTACT).some(Boolean);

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

const UPDATED = "December 31, 2026";

export const infoPages: Record<string, InfoPage> = {
  "contact-us": {
    title: "Contact Us",
    intro: "Questions about a plant, an order or a delivery? Here is what to have ready when you ask.",
    sections: [
      {
        heading: "Asking about an order",
        text: "Please have your order number ready. It starts with PLT and you can find it under My Orders.",
      },
      {
        heading: "Asking about a plant",
        text: "Note the plant's name, where it stands and how often you water it. Our Care Support page explains the most common problems.",
      },
    ],
  },
  "care-support": {
    title: "Care Support",
    intro: "Most plant problems come down to light or water. Start here if your plant looks unhappy.",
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
    intro: "What delivery costs, how you pay and how to follow your order.",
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
        heading: "Payment",
        text: "You pay in cash when your order arrives. You pay nothing on the website.",
      },
      {
        heading: "Following your order",
        points: [
          "Processing: we have received your order.",
          "In Transit: your order is on its way. If an arrival date has been set, you will see it in your order.",
          "Delivered: your order has arrived.",
          "Cancelled: your order will not be delivered.",
        ],
      },
      {
        heading: "Still to be confirmed",
        text: "Our delivery areas, delivery times and rules for changing or cancelling an order are not confirmed yet. We will add them here once they are.",
      },
    ],
  },
  "7-day-guarantee": {
    title: "7-Day Guarantee",
    intro: "This policy is yet to be confirmed.",
    sections: [
      {
        heading: "Details to follow",
        text: "We have not confirmed what this guarantee covers, how long it lasts or how to use it. Until the full policy is published here, please do not rely on it when you order.",
      },
    ],
  },
  "privacy-policy": {
    title: "Privacy Policy",
    intro: "What Plantify knows about you, why we keep it and what you can change.",
    updated: UPDATED,
    sections: [
      {
        heading: "What we keep",
        points: [
          "Your account: name, email address, whether you are interested in care notes, and a scrambled form of your password that we cannot read.",
          "Your orders: items, total, status, and the name, contact number, email, address and note you gave for delivery.",
          "Your dashboard: the plants you add and when you cared for them.",
          "Your email address, if you join the list on our homepage.",
        ],
      },
      {
        heading: "How we use it",
        text: "We use it to run your account, prepare and deliver your orders, and show your care reminders. We keep the homepage list for future news about plants and new arrivals.",
      },
      {
        heading: "Password reset emails",
        points: [
          "If you ask to reset your password, we use your email address to send you a link. It works once and expires after 30 minutes.",
          "We keep only a scrambled form of the link's code, and when it expires.",
          "An email provider delivers the message, so it handles your email address and the message.",
          "After a reset, you are signed out on every device.",
        ],
      },
      {
        heading: "Keeping accounts safe",
        text: "We count recent sign-in and password reset attempts for each email address for about 15 minutes, to stop people guessing passwords or flooding an inbox.",
      },
      {
        heading: "Who can see it",
        text: "Other customers cannot see your orders or plants. Our shop team can see your order and delivery details, and the email addresses on the homepage list.",
      },
      {
        heading: "What stays in your browser",
        text: "Your sign-in, cart, saved plants and theme are stored on your own device. Signing out clears your sign-in, cart and saved plants. This website does not use advertising or tracking cookies.",
      },
      {
        heading: "Payment",
        text: "You pay in cash on delivery, so this website does not ask for card or bank details.",
      },
      {
        heading: "Your choices",
        text: "You can change your name, email, care notes choice and password in Settings, and remove plants from your dashboard. How long we keep information, and how to ask for a copy or have it deleted, is yet to be confirmed.",
      },
    ],
  },
  "terms-of-service": {
    title: "Terms of Service",
    intro: "How accounts, prices and orders work on Plantify.",
    updated: UPDATED,
    sections: [
      {
        heading: "Your account",
        text: "You need an account to place an order. Please give correct details and keep your password private.",
      },
      {
        heading: "Prices and stock",
        text: "Prices are in Nepali rupees. They can change, but the total you see when you place an order is the total for that order. We check stock again when you order, so an item can sell out while it is in your cart.",
      },
      {
        heading: "Orders and payment",
        text: "Your order is placed when you see your order number. You pay in cash when it arrives.",
      },
      {
        heading: "Cancellations, returns and refunds",
        text: "Our policies on cancellations, returns, replacements and refunds are yet to be confirmed. We will publish them here once they are.",
      },
      {
        heading: "Plants, children and pets",
        text: "Some plants are harmful if eaten. Check the pet note on each plant, and keep plants away from small children and animals.",
      },
      {
        heading: "Changes to these terms",
        text: "The date on this page shows when these terms last changed.",
      },
    ],
  },
};
