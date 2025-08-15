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
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Editor } from "@tinymce/tinymce-react";
import toast from "react-hot-toast";
import { uploadFileAndGetUrl } from "@/helpers/file-uploads";
import { createPackage, updatePackage } from "@/server-actions/packages";
import { useRouter } from "next/navigation";
import { IPackage } from "@/interfaces";
import PackageFormImage from "./package-form-image";
import { Switch } from "@/components/ui/switch";

const formSchema = z.object({
  name: z.string().min(1, "Name is required"),
  small_description: z.string().min(1, "Small description is required"),
  full_description: z.string().min(1, "Full description is required"),
  start_date_time: z.string().min(1, "Start date and time is required"),
  end_date_time: z.string().min(1, "End date and time is required"),
  capacity: z.number().min(1, "Capacity must be at least 1"),
  duration: z.string().min(1, "Duration is required"),
  price_per_member: z.number().min(0, "Price per member must be at least 0"),
  guide_name: z.string().min(1, "Guide name is required"),
  guide_mobile_number: z.string().min(1, "Guide mobile number is required"),

  is_active: z.boolean().optional(),
});

function PackageForm({
  formType,
  packageData,
}: {
  formType: "add" | "edit";
  packageData?: Partial<IPackage>;
}) {
  const router = useRouter();
  const [existingImageUrls, setExistingImageUrls] = React.useState<string[]>(
    packageData?.images || []
  );
  const [images, setImages] = React.useState<string[]>([]);
  const [selectedImagesFiles, setSelectedImagesFiles] = React.useState<File[]>(
    []
  );
  const [loading, setLoading] = React.useState(false);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: packageData?.name || "",
      small_description: packageData?.small_description || "",
      full_description: packageData?.full_description || "",
      start_date_time: packageData?.start_date_time || "",
      end_date_time: packageData?.end_date_time || "",
      capacity: packageData?.capacity || 1,
      duration: packageData?.duration || "",
      price_per_member: packageData?.price_per_member || 0,
      guide_name: packageData?.guide_name || "",
      guide_mobile_number: packageData?.guide_mobile_number || "",
      is_active: packageData?.is_active || false,
    },
  });

  const handleSelectImageDelete = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setSelectedImagesFiles((prev) => prev.filter((_, i) => i !== index));
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      setLoading(true);

      let newImageUrls = [];
      for (const file of selectedImagesFiles) {
        const response = await uploadFileAndGetUrl(file);
        if (response.success) {
          newImageUrls.push(response.data);
        }
      }

      const imageUrls = [...existingImageUrls, ...newImageUrls];

      let response: any = null;
      if (formType === "add") {
        response = await createPackage({
          ...values,
          images: imageUrls,
          is_active: true,
          status: "active",
        });
      } else {
        response = await updatePackage(packageData?.id!, {
          ...values,
          images: imageUrls,
        });
      }

      if (response.success) {
        toast.success("Package saved successfully");
        router.push("/admin/packages");
      } else {
        toast.error(response.message || "Failed to save package");
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error("An error occurred while submitting the form");
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className="mt-5">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-8 w-full"
        >
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input placeholder="Enter package name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="small_description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Small Description</FormLabel>
                <FormControl>
                  <Textarea placeholder="Enter small description" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="full_description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Full Description</FormLabel>
                <FormControl>
                  <Editor
                    apiKey={process.env.NEXT_PUBLIC_TINYMCE_API_KEY}
                    init={{
                      plugins: [
                        // Core editing features
                        "anchor",
                        "autolink",
                        "charmap",
                        "codesample",
                        "emoticons",
                        "image",
                        "link",
                        "lists",
                        "media",
                        "searchreplace",
                        "table",
                        "visualblocks",
                        "wordcount",
                        // Your account includes a free trial of TinyMCE premium features
                        // Try the most popular premium features until Aug 17, 2025:
                        "checklist",
                        "mediaembed",
                        "casechange",
                        "formatpainter",
                        "pageembed",
                        "a11ychecker",
                        "tinymcespellchecker",
                        "permanentpen",
                        "powerpaste",
                        "advtable",
                        "advcode",
                        "editimage",
                        "advtemplate",
                        "ai",
                        "mentions",
                        "tinycomments",
                        "tableofcontents",
                        "footnotes",
                        "mergetags",
                        "autocorrect",
                        "typography",
                        "inlinecss",
                        "markdown",
                        "importword",
                        "exportword",
                        "exportpdf",
                      ],
                      toolbar:
                        "undo redo | blocks fontfamily fontsize | bold italic underline strikethrough | link image media table mergetags | addcomment showcomments | spellcheckdialog a11ycheck typography | align lineheight | checklist numlist bullist indent outdent | emoticons charmap | removeformat",
                      tinycomments_mode: "embedded",
                      tinycomments_author: "Author name",
                      mergetags_list: [
                        { value: "First.Name", title: "First Name" },
                        { value: "Email", title: "Email" },
                      ],
                      ai_request: (request: any, respondWith: any) =>
                        respondWith.string(() =>
                          Promise.reject("See docs to implement AI Assistant")
                        ),
                    }}
                    initialValue={field.value}
                    value={field.value}
                    onEditorChange={(content) => field.onChange(content)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid lg:grid-cols-3 gap-5">
            <FormField
              control={form.control}
              name="start_date_time"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Start Date & Time</FormLabel>
                  <FormControl>
                    <Input type="datetime-local" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="end_date_time"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>End Date & Time</FormLabel>
                  <FormControl>
                    <Input type="datetime-local" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="capacity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Capacity</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={1}
                      {...field}
                      onChange={(e) => {
                        field.onChange(Number(e.target.value));
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="duration"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Duration</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter duration" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="price_per_member"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Price per Member</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={1}
                      {...field}
                      onChange={(e) => {
                        field.onChange(Number(e.target.value));
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="guide_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Guide Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter guide name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="guide_mobile_number"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Guide Mobile Number</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter guide mobile number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div>
            <h1 className="text-sm">Select images (Optional)</h1>

            <Input
              type="file"
              multiple
              accept="image/*"
              placeholder="Select images"
              onChange={(e) => {
                const files = Array.from(e.target.files || []);
                setSelectedImagesFiles([...selectedImagesFiles, ...files]);
                const imageUrls = files.map((file) =>
                  URL.createObjectURL(file)
                );
                setImages([...images, ...imageUrls]);
              }}
            />

            <div className="flex gap-5 mt-5">
              {images.map((image, index) => (
                <PackageFormImage
                  key={index}
                  image={image}
                  index={index}
                  handleDelete={handleSelectImageDelete}
                />
              ))}

              {existingImageUrls.map((image, index) => (
                <PackageFormImage
                  key={index}
                  image={image}
                  index={index}
                  handleDelete={(idx) => {
                    const newUrls = existingImageUrls.filter(
                      (_, i) => i !== idx
                    );
                    setExistingImageUrls(newUrls);
                  }}
                />
              ))}
            </div>
          </div>

          {formType === "edit" && (
            <FormField
              control={form.control}
              name="is_active"
              render={({ field }) => (
                <FormItem className="flex items-center space-x-2">
                  <FormLabel>Is Active</FormLabel>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          <div className="flex justify-end gap-5">
            <Button onClick={() => router.back()} variant={"outline"}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {formType === "add" ? "Add Package" : "Update Package"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

export default PackageForm;
