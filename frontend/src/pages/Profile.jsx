import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { User, Shield, Eye, EyeOff, Check, X } from "lucide-react";
import { profileStyles as s } from "../assets/dummyStyles";
import api from "../utils/api";

const Profile = () => {
  const { user, setUser } = useOutletContext();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [profileError, setProfileError] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    // Keep local form fields in sync if the user prop changes elsewhere
    setName(user?.name || "");
    setEmail(user?.email || "");
  }, [user]);

  const handleSaveProfile = async () => {
    setProfileError("");
    if (!name.trim() || !email.trim()) {
      setProfileError("Name and email are required.");
      return;
    }
    setSavingProfile(true);
    try {
      const { data } = await api.put("/user/profile", { name, email });
      if (data.success) {
        setUser(data.user);
        localStorage.setItem("user", JSON.stringify(data.user));
        setEditing(false);
      }
    } catch (err) {
      setProfileError(err?.response?.data?.message || "Failed to update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCancelEdit = () => {
    setName(user?.name || "");
    setEmail(user?.email || "");
    setProfileError("");
    setEditing(false);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");
    if (!currentPassword || newPassword.length < 8) {
      setPasswordError("Enter your current password and a new password of at least 8 characters.");
      return;
    }
    setSavingPassword(true);
    try {
      const { data } = await api.put("/user/password", {
        currentPassword,
        newPassword,
      });
      if (data.success) {
        setPasswordSuccess("Password changed successfully.");
        setCurrentPassword("");
        setNewPassword("");
        setTimeout(() => setShowPasswordModal(false), 1200);
      }
    } catch (err) {
      setPasswordError(err?.response?.data?.message || "Failed to change password.");
    } finally {
      setSavingPassword(false);
    }
  };

  const initial = (user?.name || "U").charAt(0).toUpperCase();

  return (
    <div className={s.container}>
      <div className={s.mainContainer}>
        <div className={s.header}>
          <div className={s.avatar}>
            <span className="text-3xl font-bold text-white">{initial}</span>
          </div>
          <h1 className={s.userName}>{user?.name || "User"}</h1>
          <p className={s.userEmail}>{user?.email}</p>
        </div>

        <div className={s.content}>
          <div className={s.grid}>
            {/* Profile info card */}
            <div className={s.card}>
              <div className="flex items-center justify-between">
                <h2 className={s.cardTitle}>
                  <User className={s.icon} />
                  Profile Info
                </h2>
                {!editing && (
                  <button onClick={() => setEditing(true)} className={s.editButton}>
                    Edit
                  </button>
                )}
              </div>

              {profileError && (
                <p className="text-sm text-red-600 mb-3">{profileError}</p>
              )}

              <div className="space-y-4 mt-3">
                <div>
                  <label className={s.label}>Name</label>
                  {editing ? (
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={s.input}
                    />
                  ) : (
                    <p className="text-gray-800 font-medium">{user?.name}</p>
                  )}
                </div>
                <div>
                  <label className={s.label}>Email</label>
                  {editing ? (
                    <input
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={s.input}
                    />
                  ) : (
                    <p className="text-gray-800 font-medium">{user?.email}</p>
                  )}
                </div>
              </div>

              {editing && (
                <div className="flex gap-3 mt-6">
                  <button
                    onClick={handleSaveProfile}
                    disabled={savingProfile}
                    className={s.buttonPrimary}
                  >
                    <Check className="w-4 h-4 inline mr-1" />
                    {savingProfile ? "Saving..." : "Save"}
                  </button>
                  <button onClick={handleCancelEdit} className={s.buttonSecondary}>
                    <X className="w-4 h-4 inline mr-1" />
                    Cancel
                  </button>
                </div>
              )}
            </div>

            {/* Security card */}
            <div className={s.card}>
              <h2 className={s.cardTitle}>
                <Shield className={s.icon} />
                Security
              </h2>
              <div className={s.securityItem}>
                <div>
                  <p className="font-medium text-gray-800">Password</p>
                  <p className={s.securityText}>Last changed unknown</p>
                </div>
                <button
                  onClick={() => setShowPasswordModal(true)}
                  className={s.changeButton}
                >
                  Change
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className={s.modalContent}>
            <div className={s.modalHeader}>
              <h2 className={s.modalTitle}>Change Password</h2>
              <button
                onClick={() => setShowPasswordModal(false)}
                className="text-gray-500 hover:text-gray-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {passwordError && (
              <p className="text-sm text-red-600 mb-3">{passwordError}</p>
            )}
            {passwordSuccess && (
              <p className="text-sm text-green-600 mb-3">{passwordSuccess}</p>
            )}

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className={s.passwordLabel}>Current Password</label>
                <div className={s.passwordContainer}>
                  <input
                    type={showCurrent ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className={s.input}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent((v) => !v)}
                    className={s.passwordToggle}
                  >
                    {showCurrent ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className={s.passwordLabel}>New Password</label>
                <div className={s.passwordContainer}>
                  <input
                    type={showNew ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className={s.input}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((v) => !v)}
                    className={s.passwordToggle}
                  >
                    {showNew ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={savingPassword}
                className={s.buttonPrimary}
              >
                {savingPassword ? "Updating..." : "Update Password"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
