"use client";

import { supabase } from "@/lib/supabaseClient";
import { storage } from "@/lib/storage";
import {
  google,
  LoginRequest,
  LoginResponse,
  RefreshResponse,
  Role,
  SignupRequest,
  SignupResponse,
} from "../type/type";

export const authAPI = {
  login: async (payload: LoginRequest): Promise<LoginResponse> => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: payload.email,
      password: payload.password,
    });
    if (error || !data.session) {
      throw new Error(error?.message || "Invalid login credentials");
    }

    storage.setToken("access", data.session.access_token);
    storage.setToken("refresh", data.session.refresh_token);

    return {
      username:
        (data.user?.user_metadata?.full_name as string) ||
        data.user?.email ||
        "",
      access: data.session.access_token,
      refresh: data.session.refresh_token,
    };
  },

  signup: async (payload: SignupRequest): Promise<SignupResponse> => {
    if (payload.password1 !== payload.password2) {
      throw new Error("Passwords do not match");
    }

    const { error } = await supabase.auth.signUp({
      email: payload.email,
      password: payload.password1,
      options: {
        data: {
          full_name: payload.full_name,
        },
      },
    });
    if (error) {
      throw new Error(error.message);
    }

    return { message: "Account created successfully" };
  },

  refreshToken: async (): Promise<RefreshResponse> => {
    const { data, error } = await supabase.auth.refreshSession();
    if (error || !data.session) {
      throw new Error(error?.message || "No refresh token found");
    }

    storage.setToken("access", data.session.access_token);
    storage.setToken("refresh", data.session.refresh_token);

    return {
      access: data.session.access_token,
      refresh: data.session.refresh_token,
    };
  },

  logout: async (): Promise<void> => {
    await supabase.auth.signOut();
    storage.clearAll();
  },

  getRole: async (): Promise<Role> => {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      throw new Error("Not authenticated");
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("email, is_admin")
      .eq("id", user.id)
      .single();

    const role: Role = {
      email: profile?.email || user.email || "",
      is_admin: profile?.is_admin ?? false,
    };

    localStorage.setItem("role", String(role.is_admin));
    return role;
  },

  passwordReset: async (email: string): Promise<{ status: string }> => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password?token=supabase`,
    });
    if (error) {
      throw new Error(error.message);
    }
    return { status: "OK" };
  },

  passwordResetConfirm: async (payload: {
    token: string;
    password: string;
  }): Promise<{ message: string }> => {
    const { error } = await supabase.auth.updateUser({
      password: payload.password,
    });
    if (error) {
      throw new Error(error.message);
    }
    return { message: "Password updated successfully" };
  },

  google: async (payload: { credential: string }): Promise<google> => {
    const { data, error } = await supabase.auth.signInWithIdToken({
      provider: "google",
      token: payload.credential,
    });

    if (error || !data.session || !data.user) {
      throw new Error(error?.message || "Google sign-in failed");
    }

    storage.setToken("access", data.session.access_token);
    storage.setToken("refresh", data.session.refresh_token);

    return {
      access: data.session.access_token,
      refresh: data.session.refresh_token,
      is_new_user: false,
      user: {
        id: 0,
        email: data.user.email || "",
        first_name:
          (data.user.user_metadata?.full_name as string) ||
          (data.user.user_metadata?.name as string) ||
          "",
      },
    };
  },
};
