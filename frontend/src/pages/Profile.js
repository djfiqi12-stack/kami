import React, { useState } from 'react';
import '../App.css';
import { useNavigate } from 'react-router-dom';
import { updateProfile, uploadPhoto } from '../api';

function Profile() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  const [profile, setProfile] = useState({
    bio: '',
    interests: '',
    looking_for: ''
  });
  const [preview, setPreview] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    setPhotoFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (photoFile) {
        const formData = new FormData();
        formData.append('photo', photoFile);
        await uploadPhoto(formData);
      }
      await updateProfile(profile);
      navigate('/swipe');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    }
    setLoading(false);
  };

  return (
    <div className="container">
      <div className="hero">
        <p className="auth-eyebrow">✦ Kami Cupid</p>
        <h1 className="auth-title">Your<br />Profile</h1>
        <p className="auth-divider">— ✦ —</p>
        <p className="tagline">Tell us about yourself, {user?.name}</p>
        {error && <p className="auth-error">{error}</p>}

        <div className="photo-upload">
          {preview ? (
            <img src={preview} alt="Profile" className="photo-preview" />
          ) : (
            <div className="photo-placeholder">📷</div>
          )}
          <input
            type="file"
            accept="image/*"
            onChange={handlePhoto}
            id="photo-input"
            style={{ display: 'none' }}
          />
          <label htmlFor="photo-input" className="btn-login">
            Choose Photo
          </label>
        </div>

        <form onSubmit={handleSubmit} className="form">
          <textarea
            name="bio"
            placeholder="Write a short bio about yourself..."
            value={profile.bio}
            onChange={handleChange}
            required
            rows={3}
          />
          <input
            type="text"
            name="interests"
            placeholder="Your interests (e.g. hiking, music, cooking)"
            value={profile.interests}
            onChange={handleChange}
            required
          />
          <select
            name="looking_for"
            value={profile.looking_for}
            onChange={handleChange}
            required
          >
            <option value="">Looking for...</option>
            <option value="relationship">A serious relationship</option>
            <option value="casual">Something casual</option>
            <option value="friendship">Friendship</option>
            <option value="unsure">Not sure yet</option>
          </select>
          <button type="submit" className="btn-signup" disabled={loading}>
            {loading ? 'Saving...' : 'Save & Find Matches'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Profile;