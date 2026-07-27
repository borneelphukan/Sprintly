import React, { useState, useEffect } from "react";
import SettingsLayout from "@/layout/SettingsLayout";
import { Input } from "@guwahati-jobs/ui";

const PasswordSettingsPage = () => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    // The button should be enabled if the user has started typing in any field.
    const formIsDirty =
      currentPassword.length > 0 ||
      newPassword.length > 0 ||
      confirmPassword.length > 0;
    setIsDirty(formIsDirty);
  }, [currentPassword, newPassword, confirmPassword]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isDirty) return;

    if (newPassword !== confirmPassword) {
      alert("New passwords do not match.");
      return;
    }
    console.log("Changing password...");

    // Reset fields after submission to reset the dirty state
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  return (
    <SettingsLayout isDirty={isDirty} handleSubmit={handleSubmit}>
      <section>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Account settings
        </h2>
        <div className="space-y-6 max-w-md">
          <Input
            type="password"
            id="currentPassword"
            label="Current password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Enter current password"
            required
          />
          <Input
            type="password"
            id="newPassword"
            label="New password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Enter new password"
            required
          />
          <Input
            type="password"
            id="confirmPassword"
            label="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password"
            required
          />
        </div>
      </section>
    </SettingsLayout>
  );
};

export default PasswordSettingsPage;
