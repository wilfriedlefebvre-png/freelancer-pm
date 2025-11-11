import Stripe from "stripe";

const hasStripeKey = !!process.env.STRIPE_SECRET_KEY;

let stripe: Stripe | null = null;

if (hasStripeKey) {
  stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: "2024-06-20",
  });
} else {
  console.log("⚠️ Stripe not configured - using mock invoice generation");
}

export { stripe };
export const isStripeEnabled = hasStripeKey;

