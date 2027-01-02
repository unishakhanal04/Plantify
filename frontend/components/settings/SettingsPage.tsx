"use client";

import AuthGate from "../auth/AuthGate";
import ShopFrame from "../common/ShopFrame";
import { formatDate } from "../../lib/format";
import PasswordForm from "./PasswordForm";
import ProfileForm from "./ProfileForm";

export default function SettingsPage() {
  return (
    <AuthGate>
      {(user, token) => (
        <ShopFrame>
          <h1 className="headline">Settings</h1>
          <p className="mt-2 text-muted">Update your details and password.</p>
          <section aria-labelledby="account-summary-title" className="mt-8 rounded-lg border border-line bg-tint p-6">
            <h2 id="account-summary-title" className="font-display text-2xl text-forest">Your Plantify account</h2>
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <div><dt className="text-xs text-muted">Full name</dt><dd className="mt-1 font-semibold text-forest">{user.fullName}</dd></div>
              <div><dt className="text-xs text-muted">Email address</dt><dd className="mt-1 break-words font-semibold text-forest">{user.email}</dd></div>
              <div><dt className="text-xs text-muted">Member since</dt><dd className="mt-1 font-semibold text-forest">{user.createdAt ? formatDate(user.createdAt) : "Plantify member"}</dd></div>
              <div><dt className="text-xs text-muted">Plant interests</dt><dd className="mt-1 font-semibold text-forest">{user.plantInterests?.length ? user.plantInterests.length + " selected" : "None selected"}</dd></div>
            </dl>
          </section>
          <div key={user.id} className="mt-8 grid items-start gap-8 lg:grid-cols-2">
            <ProfileForm user={user} token={token} />
            <PasswordForm token={token} />
          </div>
        </ShopFrame>
      )}
    </AuthGate>
  );
}
