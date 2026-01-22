import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { deleteUser } from 'firebase/auth';
import { auth } from './firebase';
import { FirebaseError } from 'firebase/app';

const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const [isDeleting, setIsDeleting] = useState(false);
  const user = auth.currentUser;
  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3001";

  const handleDeleteAccount = async () => {
    if (!user) return;
    
    const confirmDelete = window.confirm(
      "Are you sure you want to delete your account? This action cannot be undone and will delete all your saved names."
    );

    if (!confirmDelete) return;

    setIsDeleting(true);

    try {
      // 1. (Optional) Call your backend here to delete PostgreSQL data if needed
      await fetch(`${apiUrl}/api/users/${user.uid}`, { method: 'DELETE' });
      
      // 2. Delete the user from Firebase Auth
      await deleteUser(user);
      
      alert("Your account has been deleted.");
      navigate('/');
    } catch (error) {
      console.error("Error deleting account:", error);
      // Firebase requires a recent login for sensitive actions like deletion
      if (error instanceof FirebaseError && error.code === 'auth/requires-recent-login') {
        alert("For security reasons, please log out and log back in before deleting your account.");
      } else if (error instanceof Error) {
        alert("Failed to delete account: " + error.message);
      }
    } finally {
      setIsDeleting(false);
    }
  };

  if (!user) return <div className="container mt-5 text-center">Please log in to view your profile.</div>;

  return (
    <div className="container mt-5">
      <div className="card p-4 shadow-sm mx-auto" style={{ maxWidth: '600px' }}>
        <h2 className="text-center mb-4">Account Settings</h2>
        
        <div className="mb-3">
          <label className="form-label fw-bold">Email</label>
          <div className="form-control-plaintext">{user.email}</div>
        </div>

        <div className="mb-4">
            <label className="form-label fw-bold">Display Name</label>
            <div className="form-control-plaintext">{user.displayName || 'Not set'}</div>
        </div>

        <hr className="my-4" />

        <h5 className="text-danger mb-3">Danger Zone</h5>
        <p className="text-muted small">
          Deleting your account is permanent. All your saved names and preferences will be lost.
        </p>
        <div className="d-flex justify-content-end">
            <button 
                className="btn btn-outline-danger" 
                onClick={handleDeleteAccount}
                disabled={isDeleting}
            >
                {isDeleting ? 'Deleting...' : 'Delete Account'}
            </button>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;