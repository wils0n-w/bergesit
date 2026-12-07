export type AppSettings = {
  siteName: string;
  supportEmail: string;
  phone: string;
  currency: "IDR";
  bookingEnabled: boolean;
  maintenanceMode: boolean;
  requireCoachApproval: boolean;
};

const SETTINGS_KEY = "raga.settings.v1";

export const defaultSettings: AppSettings = {
  siteName: "Raga",
  supportEmail: "halo@raga.id",
  phone: "+62 812 0000 0000",
  currency: "IDR",
  bookingEnabled: true,
  maintenanceMode: false,
  requireCoachApproval: true,
};

export function readSettings(): AppSettings {
  if (typeof window === "undefined") return defaultSettings;
  try {
    return { ...defaultSettings, ...(JSON.parse(window.localStorage.getItem(SETTINGS_KEY) ?? "{}") as Partial<AppSettings>) };
  } catch {
    return defaultSettings;
  }
}

export function writeSettings(settings: AppSettings) {
  window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
