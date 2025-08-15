"use server";

import supabase from "@/config/supabase-config";
import { errorResponse, successResponse } from "@/helpers/request-responses";
import { IUser } from "@/interfaces";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

export const registerUser = async (payload: Partial<IUser>) => {
  payload.role = "user";
  // step1 : check if user already exists using email , if yes give success false
  const { data: existingUser, error: existingUserError } = await supabase
    .from("user_profiles")
    .select("*")
    .eq("email", payload.email);

  if (existingUserError) {
    return errorResponse(existingUserError.message);
  }

  if (existingUser && existingUser.length > 0) {
    return errorResponse("User with this email already exists.");
  }

  // step2 : if user does not exist, hash the password

  const hashedPassword = await bcrypt.hash(payload.password || "", 10);
  payload.password = hashedPassword;

  // step3 : insert the user into the database with role as user and return success true

  const { data: newUser, error: insertError } = await supabase
    .from("user_profiles")
    .insert([payload]);

  if (insertError) {
    return errorResponse(insertError.message);
  }

  return successResponse(newUser, "User registered successfully.");
};

export const loginUser = async (payload: Partial<IUser>) => {
  // step1 : check if user exists using email , if not give success false
  const { data: existingUsers, error: existingUsersError } = await supabase
    .from("user_profiles")
    .select("*")
    .eq("email", payload.email);

  if (existingUsersError || !existingUsers || existingUsers.length === 0) {
    return errorResponse("User with this email does not exist.");
  }

  const existingUser = existingUsers[0];

  // step2 : compare the password and role
  const isPasswordValid = await bcrypt.compare(
    payload.password || "",
    existingUser.password || ""
  );
  if (!isPasswordValid) {
    return errorResponse("Invalid password.");
  }

  if (payload.role !== existingUser.role) {
    return errorResponse(
      `You do not have permission to access this resource as a ${payload.role}.`
    );
  }

  // step3 : generate a JWT token by encrypting userId and return success true with token
  const token = jwt.sign(
    { userId: existingUser.id },
    process.env.JWT_SECRET || "",
    {
      expiresIn: "1d",
    }
  );

  return successResponse(
    { token, role: existingUser.role },
    "User logged in successfully."
  );
};

export const getLoggedInUser = async () => {
  const cookieStore = await cookies();
  const jwtToken = cookieStore.get("jwt_token")?.value;

  const decryptedTokenData: any = jwt.verify(
    jwtToken!,
    process.env.JWT_SECRET || ""
  );
  if (!decryptedTokenData) {
    return errorResponse("Invalid token.");
  }

  const userId = decryptedTokenData.userId;

  const { data: users, error: userError } = await supabase
    .from("user_profiles")
    .select("*")
    .eq("id", userId);

  if (userError || !users || users.length === 0) {
    return errorResponse("User not found.");
  }

  const user = users[0];
  delete user.password; // Remove password from the response for security
  return successResponse(user, "User fetched successfully.");
};

export const getAllUsers = async () => {
  const { data: users, error: userError } = await supabase
    .from("user_profiles")
    .select("*");

  if (userError) {
    return errorResponse(userError.message);
  }

  // Remove passwords from the response for security
  users.forEach((user) => delete user.password);

  return successResponse(users, "Users fetched successfully.");
};

export const updateUserData = async (payload: Partial<IUser>) => {
  const { data: updatedUser, error: updateError } = await supabase
    .from("user_profiles")
    .update(payload)
    .eq("id", payload.id);

  if (updateError) {
    return errorResponse(updateError.message);
  }

  return successResponse(null, "User updated successfully.");
};
