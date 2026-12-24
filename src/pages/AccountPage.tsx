import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { UserCheck, LogOut, CheckCircle2, AlertCircle, Shield } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { BUSINESS_CONFIG } from "../config/business";
import type { CustomerSegment } from "../types";

export const AccountPage: React.FC = () => {
  const { user, profile, supabaseReady, signIn, signUp, signOut, updateProfile } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [boisarArea, setBoisarArea] = useState(
    profile?.boisar_area || BUSINESS_CONFIG.boisarAreas[0]
  );
  const [defaultAddress, setDefaultAddress] = useState(profile?.default_address || "");
  const [customerSegment, setCustomerSegment] = useState<CustomerSegment>(
    profile?.customer_segment || "office"
  );

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const redirectPath = searchParams.get("redirect") || "/orders";

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setMessage(null);

    if (mode === "signin") {
      const { error } = await signIn(email, password);
      setLoading(false);
      if (error) {
        setErrorMsg(error);
      } else {
        navigate(redirectPath);
      }
      return;
    }

    const { error, needsEmailVerification } = await signUp({
      email,
      password,
      fullName,
      phone,
      boisarArea,
      defaultAddress,
      customerSegment,
    });
    setLoading(false);
    if (error) {
      setErrorMsg(error);
    } else if (needsEmailVerification) {
      setMessage(
        "Account created! Please check your email inbox to confirm your email, then sign in."
      );
      setMode("signin");
    } else {
      navigate(redirectPath);
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setMessage(null);
    const { error } = await updateProfile({
      full_name: fullName || profile?.full_name || "",
      phone: phone || profile?.phone || "",
      boisar_area: boisarArea,
      default_address: defaultAddress,
      customer_segment: customerSegment,
    });
    setLoading(false);
    if (error) setErrorMsg(error);
    else setMessage("Your Boisar delivery profile has been updated!");
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      {!supabaseReady && (
        <div className="mb-6 flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
          <Shield className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <strong>Preview Auth Active:</strong> Connect your Supabase URL &amp; Anon Key in environment variables to persist live accounts across devices.
          </div>
        </div>
      )}

      {user ? (
        <div className="rounded-3xl border border-[#1C3F2D]/15 bg-white p-8 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1C3F2D]/10 pb-5">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-[#1C3F2D] p-3 text-[#C69C4D]">
                <UserCheck className="h-6 w-6" />
              </div>
              <div>
                <h1 className="font-serif text-2xl font-bold text-[#17281F]">
                  {profile?.full_name || "La Baker Heritage Member"}
                </h1>
                <p className="text-xs text-[#17281F]/65">{user.email}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => signOut()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-700 hover:bg-red-100 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>

          <form onSubmit={handleProfileSave} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-semibold text-[#17281F]/75">Full Name</span>
                <input
                  type="text"
                  defaultValue={profile?.full_name || ""}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#1C3F2D]/20 px-3.5 py-2.5 text-sm"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[#17281F]/75">
                  Phone / WhatsApp
                </span>
                <input
                  type="tel"
                  defaultValue={profile?.phone || ""}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#1C3F2D]/20 px-3.5 py-2.5 text-sm"
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-semibold text-[#17281F]/75">Boisar Area</span>
                <select
                  value={boisarArea}
                  onChange={(e) => setBoisarArea(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#1C3F2D]/20 px-3.5 py-2.5 text-sm"
                >
                  {BUSINESS_CONFIG.boisarAreas.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[#17281F]/75">Meal Profile</span>
                <select
                  value={customerSegment}
                  onChange={(e) => setCustomerSegment(e.target.value as CustomerSegment)}
                  className="mt-1 w-full rounded-xl border border-[#1C3F2D]/20 px-3.5 py-2.5 text-sm"
                >
                  <option value="student">College Student</option>
                  <option value="school">School Child Parent</option>
                  <option value="office">Office Worker</option>
                  <option value="hospital_gym">Hospital / Gym / Dietician</option>
                  <option value="family">Family</option>
                  <option value="event">Kitty Party Organizer</option>
                </select>
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-semibold text-[#17281F]/75">
                Default Boisar Delivery Address
              </span>
              <textarea
                rows={2}
                defaultValue={profile?.default_address || ""}
                onChange={(e) => setDefaultAddress(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#1C3F2D]/20 px-3.5 py-2 text-sm"
              />
            </label>

            {message && (
              <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-900">
                <CheckCircle2 className="h-4 w-4" />
                {message}
              </div>
            )}
            {errorMsg && (
              <div className="flex items-center gap-2 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-800">
                <AlertCircle className="h-4 w-4" />
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-[#1C3F2D] px-5 py-3 text-sm font-bold text-[#FAF6EE] hover:bg-[#132B1F] cursor-pointer"
            >
              {loading ? "Saving..." : "Save Profile"}
            </button>
          </form>
        </div>
      ) : (
        <div className="rounded-3xl border border-[#1C3F2D]/15 bg-white p-8 shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-[#1C3F2D]/10 pb-5">
            <div>
              <h1 className="font-serif text-3xl font-bold text-[#17281F]">
                {mode === "signup" ? "Create Customer Account" : "Sign In"}
              </h1>
              <p className="mt-1 text-xs text-[#17281F]/70">
                Pre-order tomorrow&apos;s tiffins, salads, snacks &amp; party menus with live order tracking.
              </p>
            </div>
            <div className="flex rounded-xl bg-[#FAF6EE] p-1 border border-[#1C3F2D]/10">
              <button
                type="button"
                onClick={() => setMode("signup")}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                  mode === "signup" ? "bg-[#1C3F2D] text-[#FAF6EE]" : "text-[#17281F]/70"
                }`}
              >
                Register
              </button>
              <button
                type="button"
                onClick={() => setMode("signin")}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                  mode === "signin" ? "bg-[#1C3F2D] text-[#FAF6EE]" : "text-[#17281F]/70"
                }`}
              >
                Sign In
              </button>
            </div>
          </div>

          <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
            {mode === "signup" && (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-xs font-semibold text-[#17281F]/75">Full Name *</span>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="mt-1 w-full rounded-xl border border-[#1C3F2D]/20 px-3.5 py-2.5 text-sm"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-semibold text-[#17281F]/75">
                      Phone / WhatsApp *
                    </span>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXXXXXXX"
                      className="mt-1 w-full rounded-xl border border-[#1C3F2D]/20 px-3.5 py-2.5 text-sm"
                    />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-xs font-semibold text-[#17281F]/75">Boisar Area</span>
                    <select
                      value={boisarArea}
                      onChange={(e) => setBoisarArea(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#1C3F2D]/20 px-3.5 py-2.5 text-sm"
                    >
                      {BUSINESS_CONFIG.boisarAreas.map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-xs font-semibold text-[#17281F]/75">I am ordering for</span>
                    <select
                      value={customerSegment}
                      onChange={(e) => setCustomerSegment(e.target.value as CustomerSegment)}
                      className="mt-1 w-full rounded-xl border border-[#1C3F2D]/20 px-3.5 py-2.5 text-sm"
                    >
                      <option value="student">College Student</option>
                      <option value="school">School Child</option>
                      <option value="office">Office Worker</option>
                      <option value="hospital_gym">Hospital / Gym / Dietician</option>
                      <option value="family">Family</option>
                      <option value="event">Kitty Party</option>
                    </select>
                  </label>
                </div>

                <label className="block">
                  <span className="text-xs font-semibold text-[#17281F]/75">
                    Default Boisar Address
                  </span>
                  <input
                    type="text"
                    value={defaultAddress}
                    onChange={(e) => setDefaultAddress(e.target.value)}
                    placeholder="Building, room/flat, landmark in Boisar"
                    className="mt-1 w-full rounded-xl border border-[#1C3F2D]/20 px-3.5 py-2.5 text-sm"
                  />
                </label>
              </>
            )}

            <label className="block">
              <span className="text-xs font-semibold text-[#17281F]/75">Email Address *</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 w-full rounded-xl border border-[#1C3F2D]/20 px-3.5 py-2.5 text-sm"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#17281F]/75">Password *</span>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="mt-1 w-full rounded-xl border border-[#1C3F2D]/20 px-3.5 py-2.5 text-sm"
              />
            </label>

            {message && (
              <div className="rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-900">
                {message}
              </div>
            )}
            {errorMsg && (
              <div className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-800">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#1C3F2D] px-5 py-3.5 text-sm font-bold text-[#FAF6EE] hover:bg-[#132B1F] cursor-pointer"
            >
              {loading
                ? "Please wait..."
                : mode === "signup"
                  ? "Create Account & Continue"
                  : "Sign In"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
