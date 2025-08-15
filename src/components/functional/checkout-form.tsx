import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  PaymentElement,
  AddressElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { Button } from "../ui/button";
import toast from "react-hot-toast";

interface CheckoutFormProps {
  showCheckoutForm: boolean;
  setShowCheckoutForm: (show: boolean) => void;
  onPaymentSuccess: (paymentId: string) => void;
}

function CheckoutForm({
  showCheckoutForm,
  setShowCheckoutForm,
  onPaymentSuccess,
}: CheckoutFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    setLoading(true);
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    const result = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: "https://example.com/order/123/complete",
      },
      redirect: "if_required",
    });
    setLoading(false);

    if (result.error) {
      console.log(result.error);
      toast.error(result.error.message || "Payment failed");
    } else {
      toast.success("Payment successful!");
      onPaymentSuccess(result.paymentIntent?.id || "");
    }
  };
  return (
    <Dialog open={showCheckoutForm} onOpenChange={setShowCheckoutForm}>
      <DialogContent className="sm:max-w-[500px] h-[500px] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Complete payment</DialogTitle>
          <DialogDescription>
            Please complete the payment to book your package.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <PaymentElement />
          <AddressElement
            options={{ mode: "billing", allowedCountries: ["US"] }}
          />
          <div className="flex justify-end gap-5 mt-5">
            <Button
              variant={"outline"}
              type="button"
              onClick={() => setShowCheckoutForm(false)}
            >
              Cancel
            </Button>
            <Button disabled={!stripe || loading} type="submit">
              Pay
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default CheckoutForm;
