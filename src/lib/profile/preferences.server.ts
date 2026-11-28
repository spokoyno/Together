import "server-only";

import { cache } from "react";
import { getSessionUser } from "@/lib/auth/session";
import { type Locale, isLocale } from "@/lib/i18n/constants";
import { type ColorPalette, normalizeColorPalette } from "@/lib/theme/constants";

type ProfilePreferences = {
  palette: ColorPalette | null;
  locale: Locale | null;
};

/** Theme and language saved on the profile, read in a single query per request. */
export const getProfilePreferences = cache(async (): Promise<ProfilePreferences> => {
  const empty: ProfilePreferences = { palette: null, locale: null };

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return empty;
  }

  const { supabase, user } = await getSessionUser();
  if (!user) {
    return empty;
  }

  const { data } = await supabase
    .from("profiles")
    .select("theme_preference, locale")
    .eq("id", user.id)
    .maybeSingle();

  return {
    palette: data?.theme_preference ? normalizeColorPalette(data.theme_preference) : null,
    locale: isLocale(data?.locale) ? data.locale : null,
  };
});
