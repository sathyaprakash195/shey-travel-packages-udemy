"use server";
import { errorResponse, successResponse } from "@/helpers/request-responses";

const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);


export const createPaymentIntent = async (amount: number) => {
  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount * 100, // Stripe expects the amount in cents
      currency: "usd",
      description : "Payment for shey-travel-packages-booking",
    });
    return successResponse(paymentIntent.client_secret , 'Payment intent created successfully');
  } catch (error) {
    return errorResponse("Failed to create payment intent");
  }
};
