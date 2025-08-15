"use client";
import React from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useRouter } from "next/navigation";
import { loginUser } from "@/server-actions/users";
import { IUser } from "@/interfaces";
import toast from "react-hot-toast";
import Cookie from "js-cookie";

const rolesArray = [
  { value: "user", label: "User" },
  { value: "admin", label: "Admin" },
];

const formSchema = z.object({
  email: z.email(),
  password: z.string().min(8).max(50),
  role: z.string(),
});

function LoginForm() {
  const [loading, setLoading] = React.useState(false);
  const router = useRouter();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      role: "user",
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    const response = await loginUser(values as Partial<IUser>);
    setLoading(false);
    if (response.success) {
      toast.success(response.message);
      Cookie.set("jwt_token", response.data.token);
      Cookie.set("role", response.data.role);
      router.push(`/${response.data.role}/dashboard`);
    } else {
      toast.error(response.message);
    }
  }
  return (
    <div className="w-full px-10">
      <Form {...form}>
        <h1 className="text-xl font-bold text-primary">
          Login to your account
        </h1>
        <hr className="border-b border-gray-300 my-5" />
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-8 w-full"
        >
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input placeholder="enter your email" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    placeholder="enter your name"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="role"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Role</FormLabel>
                <FormControl>
                  <RadioGroup
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    className="flex gap-10"
                  >
                    {rolesArray.map((role) => (
                      <FormItem
                        className="flex items-center gap-3"
                        key={role.value}
                      >
                        <FormControl>
                          <RadioGroupItem value={role.value} />
                        </FormControl>
                        <FormLabel className="font-normal">
                          {role.label}
                        </FormLabel>
                      </FormItem>
                    ))}
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="flex justify-between items-center">
            <h1 className="text-sm flex gap-2">
              Don't have an account?{" "}
              <Link
                className="text-sm underline text-black"
                href={"/?formType=register"}
              >
                Register
              </Link>
            </h1>
            <Button disabled={loading} type="submit">
              Login
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

export default LoginForm;
