import { createContext, useContext, useEffect, useState } from 'react';
import { SITE_DEFAULTS } from '../data/siteDefaults';
import { fetchSiteSettings } from '../services/api';

const SiteSettingsContext = createContext({
  settings: SITE_DEFAULTS,
  apiConnected: false,
  loading: true,
});

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(SITE_DEFAULTS);
  const [apiConnected, setApiConnected] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const data = await fetchSiteSettings();
        if (!active || !data) return;
        setSettings((prev) => ({
          ...prev,
          brandName: data.brand_name || prev.brandName,
          brandEnglish: data.brand_english || prev.brandEnglish,
          tagline: data.tagline || prev.tagline,
          ownerName: data.owner_name || prev.ownerName,
          phone: data.phone || prev.phone,
          phoneDisplay: data.phone_display || prev.phoneDisplay,
          whatsappNumber: data.whatsapp_number || prev.whatsappNumber,
          email: data.email || prev.email,
          studioAddress: data.studio_address || prev.studioAddress,
          workingHours: data.working_hours || prev.workingHours,
          instagramUrl: data.instagram_url || prev.instagramUrl,
          instagramHandle: data.instagram_handle || prev.instagramHandle,
          facebookUrl: data.facebook_url || prev.facebookUrl,
          youtubeUrl: data.youtube_url || prev.youtubeUrl,
          googleMapsEmbedUrl: data.google_maps_embed_url || prev.googleMapsEmbedUrl,
          currencySymbol: data.currency_symbol || prev.currencySymbol,
          pricingNote: data.pricing_note || prev.pricingNote,
        }));
        setApiConnected(true);
      } catch {
        if (active) setApiConnected(false);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <SiteSettingsContext.Provider value={{ settings, apiConnected, loading }}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
