import Stripe from "stripe";
import { env } from "@/lib/env";
let stripeClient: Stripe | undefined;
export function getStripe() {
  if (!env.STRIPE_SECRET_KEY) throw new Error("Stripe is not configured");
  stripeClient ??= new Stripe(env.STRIPE_SECRET_KEY);
  return stripeClient;
}

