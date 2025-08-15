"use client";
import InfoMessage from "@/components/ui/info-message";
import PageTitle from "@/components/ui/page-title";
import packagesGlobalStore, {
  IPackagesGlobalStore,
} from "@/global-store/packages-store";
import React from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { createPaymentIntent } from "@/server-actions/payments";
import toast from "react-hot-toast";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import CheckoutForm from "@/components/functional/checkout-form";
import usersGlobalStore, {
  IUsersGlobalStore,
} from "@/global-store/users-store";
import { createBooking } from "@/server-actions/booking";
import { IBooking } from "@/interfaces";

// Make sure to call `loadStripe` outside of a component’s render to avoid
// recreating the `Stripe` object on every render.
const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || ""
);

const formSchema = z.object({
  members: z
    .array(
      z.object({
        name: z.string().min(1, "Member name is required"),
        email: z.string().email("Invalid email address").optional(),
        mobile_number: z.string().min(1, "Mobile number is required"),
      })
    )
    .min(1, "At least one member is required"),
});

function PackageBookingPage() {
  const { selectedPackage } = packagesGlobalStore() as IPackagesGlobalStore;
  if (!selectedPackage) {
    return <InfoMessage message="No package selected" />;
  }

  const [loadingPayment, setLoadingPayment] = React.useState(false);
  const [clientSecret, setClientSecret] = React.useState<string | null>(null);
  const [showCheckoutForm, setShowCheckoutForm] = React.useState(false);

  const { user } = usersGlobalStore() as IUsersGlobalStore;

  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      members: [
        {
          name: "",
          email: "",
          mobile_number: "",
        },
      ],
    },
  });

  const { control, register } = form;
  const { fields, append, remove } = useFieldArray({
    control, // control props comes from useForm (optional: if you are using FormProvider)
    name: "members", // unique name for your Field Array
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    try {
      if (
        data.members.length >
        selectedPackage.capacity - (selectedPackage.booked_tickets_count || 0)
      ) {
        toast.error("Not enough available tickets for the selected members");
        return;
      }

      setLoadingPayment(true);
      const totalAmount =
        selectedPackage.price_per_member * data.members.length;
      const response = await createPaymentIntent(totalAmount);
      if (response.success) {
        setClientSecret(response.data);
        setShowCheckoutForm(true);
      } else {
        toast.error(response.message || "Failed to create payment intent");
        return;
      }
    } catch (error) {
      toast.error("Failed to book package");
    } finally {
      setLoadingPayment(false);
    }
  };

  const onPaymentSuccess = async (paymentId: string) => {
    try {
      const payload: Partial<IBooking> = {
        user_id: user?.id || "",
        package_id: selectedPackage.id,
        total_members: form.watch("members").length,
        total_price:
          selectedPackage.price_per_member * form.watch("members").length,
        payment_id: paymentId,
        status: "confirmed",
      };

      const membersData: any[] = form.watch("members");

      const newBookingTicketsCount =
        selectedPackage.booked_tickets_count ||
        0 + form.watch("members").length;

      const response = await createBooking(
        payload,
        membersData,
        newBookingTicketsCount
      );
      if (response.success) {
        toast.success("Booking created successfully");
        router.push("/user/bookings");
      } else {
        toast.error(response.message || "Failed to create booking");
      }
    } catch (error) {}
  };

  const options: any = {
    // passing the client secret obtained from the server
    clientSecret: clientSecret,
  };

  return (
    <div className="flex flex-col gap-3">
      <PageTitle title="Book Package" />
      <div className="flex flex-col">
        <h1 className="text-sm text-gray-600">
          Package Name : {selectedPackage.name}
        </h1>
        <h1 className="text-sm text-gray-600">
          Package Price Per Member : $ {selectedPackage.price_per_member}
        </h1>
        <h1 className="text-sm text-gray-600">
          Available Tickets :
          {selectedPackage.capacity -
            (selectedPackage.booked_tickets_count || 0)}
        </h1>
      </div>

      <hr className="border-gray-300 mb-5" />

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-8 w-full"
        >
          <FormField
            name="members"
            control={control}
            render={({ field }) => (
              <div>
                {fields.map((item, index) => (
                  <div key={item.id} className="flex gap-4 mb-4 items-end">
                    <div className="grid grid-cols-3 flex-1 gap-5 items-end">
                      <FormField
                        name={`members.${index}.name`}
                        control={control}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Member Name</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                placeholder="Enter member name"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        name={`members.${index}.email`}
                        control={control}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                placeholder="Enter member email"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        name={`members.${index}.mobile_number`}
                        control={control}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Mobile Number</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                placeholder="Enter member mobile number"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="flex gap-3">
                      <Button
                        variant={"outline"}
                        onClick={() => remove(index)}
                        disabled={fields.length === 1}
                        type="button"
                      >
                        <Trash2 size={14} />
                      </Button>

                      <Button
                        variant={"outline"}
                        onClick={() =>
                          append({
                            name: "",
                            email: "",
                            mobile_number: "",
                          })
                        }
                        type="button"
                        disabled={fields.length >= 4}
                      >
                        <Plus size={14} />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          />

          <div className="flex flex-col items-end gap-5">
            <h1 className="text-sm font-bold uppercase text-gray-700">
              Total Price: $
              {selectedPackage.price_per_member * form.watch("members").length}
            </h1>
            <div className="flex justify-end gap-5">
              <Button onClick={() => router.back()} variant={"outline"}>
                Cancel
              </Button>
              <Button type="submit" disabled={loadingPayment}>
                Book Package
              </Button>
            </div>
          </div>
        </form>
      </Form>

      {showCheckoutForm && clientSecret && (
        <Elements stripe={stripePromise} options={options}>
          <CheckoutForm
            showCheckoutForm={showCheckoutForm}
            setShowCheckoutForm={setShowCheckoutForm}
            onPaymentSuccess={onPaymentSuccess}
          />
        </Elements>
      )}
    </div>
  );
}

export default PackageBookingPage;
