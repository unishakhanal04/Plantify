"use client";

import AuthGate from "../auth/AuthGate";
import ShopFrame from "../common/ShopFrame";
import PasswordForm from "./PasswordForm";
import ProfileForm from "./ProfileForm";

export default function SettingsPage() {
  return (
    <AuthGate>
      {(user, token) => (
        <ShopFrame>
          <h1 className="headline">Settings</h1>
          <p className="mt-2 text-muted">Update your details and password.</p>
          <div key={user.id} className="mt-8 grid items-start gap-8 lg:grid-cols-2">
            <ProfileForm user={user} token={token} />
            <PasswordForm token={token} />
          </div>
        </ShopFrame>
      )}
    </AuthGate>
  );
}
