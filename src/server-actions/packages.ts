"use server";

import supabase from "@/config/supabase-config";
import { errorResponse, successResponse } from "@/helpers/request-responses";
import { IPackage } from "@/interfaces";

export const createPackage = async (pkg: Partial<IPackage>) => {
  const { data, error } = await supabase.from("packages").insert([pkg]);
  if (error) {
    return errorResponse(error.message);
  }
  return successResponse(null, "Package created successfully");
};

export const updatePackage = async (id: string, pkg: Partial<IPackage>) => {
  const { data, error } = await supabase
    .from("packages")
    .update(pkg)
    .eq("id", id);
  if (error) {
    return errorResponse(error.message);
  }
  return successResponse(null, "Package updated successfully");
};

export const getPackageById = async (id: string) => {
  const { data, error } = await supabase
    .from("packages")
    .select("*")
    .eq("id", id);

  if (error || !data || data.length === 0) {
    return errorResponse("Package not found");
  }
  return successResponse(data[0], "Package retrieved successfully");
};

export const deletePackage = async (id: string) => {
  const { data, error } = await supabase.from("packages").delete().eq("id", id);
  if (error) {
    return errorResponse(error.message);
  }
  return successResponse(null, "Package deleted successfully");
};

export const getAllPackages = async () => {
  const { data, error } = await supabase
    .from("packages")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) {
    return errorResponse(error.message);
  }
  return successResponse(data, "Packages retrieved successfully");
};

export const getActivePackages = async () => {
  const { data, error } = await supabase
    .from("packages")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) {
    return errorResponse(error.message);
  }
  return successResponse(data, "Active packages retrieved successfully");
};
