"use client";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, RefreshCw } from "lucide-react";
import { COUNTRIES, countryName } from "@/lib/customer-countries";
import { loadCustomerProfile, saveCustomerProfile, type ProfileInput, validProfileInput } from "@/lib/account-profile";

const EMPTY: ProfileInput = { display_name: "", use_case: "personal", residence_country: null };

/** Self-reported preferences: never identity verification or onboarding. */
export function CustomerProfileSettings({ address }: { address: string }) {
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [profile, setProfile] = useState<ProfileInput>({ ...EMPTY });
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [revision, reload] = useState(0);

  useEffect(() => {
    const ctl = new AbortController();
    setStatus("loading"); setError(""); setSaved(false);
    void loadCustomerProfile(address, ctl.signal)
      .then((value) => {
        if (ctl.signal.aborted) return;
        setProfile(value.profile
          ? { display_name: value.profile.display_name, use_case: value.profile.use_case, residence_country: value.profile.residence_country }
          : { ...EMPTY });
        setSaved(value.profile !== null);
        setStatus("ready");
      })
      .catch(() => { if (!ctl.signal.aborted) setStatus("error"); });
    return () => ctl.abort();
  }, [address, revision]);

  const update = useCallback((changes: Partial<ProfileInput>) => {
    setProfile((current) => ({ ...current, ...changes })); setError(""); setSaved(false);
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (saving || status !== "ready" || !validProfileInput(profile)) return;
    setSaving(true); setError("");
    try {
      const result = await saveCustomerProfile(address, profile);
      if (!result.profile) throw Error("The backend didn't confirm the saved profile.");
      setProfile({ display_name: result.profile.display_name, use_case: result.profile.use_case, residence_country: result.profile.residence_country });
      setSaved(true);
    } catch (e) { setError(e instanceof Error ? e.message : "Couldn't save profile."); }
    finally { setSaving(false); }
  }

  return (
    <section className="sb-card" aria-labelledby="customer-profile-title">
      <div className="sb-card-intro">
        <h2 id="customer-profile-title">Profile</h2>
        <p>Personal preferences only, not identity verification.</p>
      </div>

      {status === "loading" ? (
        <div role="status" aria-label="Loading your saved preferences" className="sb-form-grid">
          <span className="sb-skeleton" style={{ height: 42 }} /><span className="sb-skeleton" style={{ height: 42 }} />
        </div>
      ) : null}

      {status === "error" ? (
        <div className="sb-alert" data-tone="danger" role="alert">
          <span><strong>Your preferences couldn&apos;t be loaded.</strong> Nothing was changed.</span>
          <button type="button" className="sb-link" onClick={() => reload((v) => v + 1)}><RefreshCw size={14} aria-hidden /> Try again</button>
        </div>
      ) : null}

      {status === "ready" ? (
        <form onSubmit={(e) => void submit(e)} className="sb-form-grid">
          <label className="sb-field">
            <span>Display name</span>
            <input className="sb-input" value={profile.display_name} required maxLength={80} autoComplete="nickname"
              placeholder="How should we address you?" onChange={(e) => update({ display_name: e.target.value })} />
            <span className="sb-field-hint">Shown only to you. Not your legal name.</span>
          </label>
          <label className="sb-field">
            <span>What brings you to StealthBridge?</span>
            <select className="sb-input" value={profile.use_case} onChange={(e) => update({ use_case: e.target.value as ProfileInput["use_case"] })}>
              <option value="personal">Personal international transfers</option>
              <option value="business">Business cross-border settlement</option>
              <option value="both">Both personal and business</option>
            </select>
          </label>
          <label className="sb-field">
            <span>Country of residence (optional)</span>
            <select className="sb-input" autoComplete="country-name" value={profile.residence_country ?? ""}
              onChange={(e) => update({ residence_country: e.target.value || null })}>
              <option value="">Prefer not to say</option>
              {profile.residence_country && !COUNTRIES.some(([id]) => id === profile.residence_country)
                ? <option value={profile.residence_country}>{countryName(profile.residence_country)}</option> : null}
              {COUNTRIES.map(([id, name]) => <option value={id} key={id}>{name}</option>)}
            </select>
            <span className="sb-field-hint">Self-reported. Doesn&apos;t change which routes you can use.</span>
          </label>
          <div className="sb-form-actions">
            <button type="submit" className="sb-btn sb-btn-primary" disabled={saving || !validProfileInput(profile)}>
              {saving ? "Saving…" : "Save my preferences"}
            </button>
            {saved ? <span role="status" className="sb-saved"><CheckCircle2 size={15} aria-hidden /> Saved in your account</span> : null}
          </div>
          {error ? <p role="alert" className="sb-field-error">{error}</p> : null}
        </form>
      ) : null}
    </section>
  );
}
