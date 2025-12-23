// src/components/customers/ProfileImage.tsx
"use client";

import React from "react";

interface Props {
  profileImage: File[];
  setProfileImage: (files: File[]) => void;
  existingImageUrl: string;
  setExistingImageUrl: (url: string) => void;
}

const ProfileImage: React.FC<Props> = ({
  profileImage,
  setProfileImage,
  existingImageUrl,
  setExistingImageUrl,
}) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const file = e.target.files[0];
    setProfileImage([file]);
    setExistingImageUrl(""); // clear existing preview when user picks new file
  };

  const removeImage = () => {
    setProfileImage([]);
    setExistingImageUrl(""); // signal removal
  };

  return (
    <div>
      <label className="font-medium block mb-2">Profile Picture</label>

      {existingImageUrl ? (
        <div className="my-2 flex items-center gap-3">
          <img
            src={existingImageUrl}
            alt="Profile"
            className="w-24 h-24 rounded object-cover border"
          />
          <button type="button" className="text-sm underline" onClick={removeImage}>
            Remove
          </button>
        </div>
      ) : null}

      {profileImage.length > 0 && (
        <div className="my-2 flex items-center gap-3">
          <img
            src={URL.createObjectURL(profileImage[0])}
            alt="Preview"
            className="w-24 h-24 rounded object-cover border"
          />
          <button type="button" className="text-sm underline" onClick={removeImage}>
            Remove
          </button>
        </div>
      )}

      <input type="file" accept="image/*" onChange={handleFileChange} className="mt-2" />
    </div>
  );
};

export default ProfileImage;
