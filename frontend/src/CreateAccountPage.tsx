import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  updateProfile,
    type User,
} from 'firebase/auth';
import { auth } from './firebase'; // Import your initialized Firebase auth instance
import './components/NameGenerator.css';
import { type GeneratedName } from './interfaces/Name';
import { FirebaseError } from 'firebase/app';



function CreateAccountPage() {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(true); // Toggle between register/login
  const [namesToRegister] = useState<GeneratedName[]>(() => {
    try {
      const stored = localStorage.getItem('namesToSaveOnRegister');
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      return [];
    }
  });
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const navigate = useNavigate();
  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3001";

  const saveNamesToBackend = useCallback(async (userId: string, namesData: GeneratedName[]) => {
    setMessage('Saving names...');
    try {
      // Send each name to the backend API
      const savePromises = namesData.map(nameData => 
        fetch(`${apiUrl}/api/names`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId,
            ...nameData
          })
        })
      );
      
      await Promise.all(savePromises);

      setMessage('Names saved successfully to your account!');
      localStorage.removeItem('namesToSaveOnRegister'); // Clear temp storage
      setTimeout(() => navigate('/dashboard'), 2000); // Redirect after successful save
    } catch (error) {
      console.error('Error saving names to backend:', error);
      setMessage(`Error saving names: ${error}`);
    }
  }, [apiUrl, navigate]);

  // --- Effect to retrieve names from localStorage and listen to Auth State ---
  useEffect(() => {
    // Listen to Firebase Auth state changes
    // This allows you to know if a user is already logged in
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (user) {
        // User is logged in. Maybe redirect them if they land on this page
        // Or if names are in localStorage, prompt to save to existing account
        setMessage(`Welcome, ${user.email}!`);
        // If names are present, maybe offer to save them to this existing account
        if (namesToRegister.length > 0) {
            // Logic to save names to existing user's backend
            saveNamesToBackend(user.uid, namesToRegister);
        }
        // If no names to save, and user is already logged in, redirect them
        if (namesToRegister.length === 0) {
            navigate('/dashboard'); // Or wherever your logged-in user lands
        }
      } else {
        // No user is logged in
        setMessage('');
      }
    });

    // Cleanup subscription on component unmount
    return () => unsubscribe();
  }, [navigate, namesToRegister, saveNamesToBackend]);

  // --- Handle Form Submission (Register/Login) ---
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage('Processing...');
    setIsError(false);

    try {
      let userCredential;
      if (isRegistering) {
        userCredential = await createUserWithEmailAndPassword(auth, email, password);
        if (name) {
          await updateProfile(userCredential.user, { displayName: name });
          // Reload the user to ensure local object has latest properties from server
          await userCredential.user.reload();
          // Force token refresh so listeners (like Navbar) pick up the new displayName immediately
          await userCredential.user.getIdToken(true);
        }
        setMessage('Registration successful!');
      } else {
        userCredential = await signInWithEmailAndPassword(auth, email, password);
        setMessage('Login successful!');
      }

    } catch (error) {
      setIsError(true);
      if (error instanceof FirebaseError) {
        if (error.code === 'auth/invalid-email') {
          setMessage('Please enter a valid email address.');
        } else if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
          setMessage('Incorrect email or password.');
        } else if (error.code === 'auth/email-already-in-use') {
          setMessage('This email is already in use.');
        } else if (error.code === 'auth/weak-password') {
          setMessage('Password should be at least 6 characters.');
        } else {
          setMessage(`Error: ${error.message}`);
        }
      } else {
        setMessage(`Error: ${(error as Error).message || 'An unknown error occurred.'}`);
      }
    }
  };

  // --- Render Logic ---
  if (currentUser && namesToRegister.length === 0) {
    // If user is logged in AND no names are pending save, redirect them from this page
    // (This handles cases where they directly navigate to /create-account while logged in)
    // You might want a different logic here, e.g., show their profile.
    return <p className="text-center mt-5">Redirecting to your dashboard...</p>;
  }


  return (
    <div className="container mt-5">

      <h2 className="text-center mb-4">{isRegistering ? 'Create Your Account' : 'Log In'}</h2>
      {namesToRegister.length > 0 && (
        <div className="alert alert-info">
          You're about to save {namesToRegister.length} {namesToRegister.length === 1 ? 'name' : 'names'}. {isRegistering ? 'Create an account' : 'Log in to your account'} to keep {namesToRegister.length === 1 ? 'it' : 'them'}!
        </div>
      )}

        <div className="d-flex justify-content-center">
      <form onSubmit={handleSubmit} className="card p-4 w-50">
        {isRegistering && (
          <div className="mb-3">
            <label htmlFor="nameInput" className="form-label">Your Name</label>
            <input
              type="text"
              className="form-control"
              id="nameInput"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
        )}
        <div className="mb-3">
          <label htmlFor="emailInput" className="form-label">Email address</label>
          <input
            type="email"
            className="form-control"
            id="emailInput"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="mb-3">
          <label htmlFor="passwordInput" className="form-label">Password</label>
          <input
            type="password"
            className="form-control"
            id="passwordInput"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6} // Firebase minimum password length
          />
        </div>
        <button type="submit" className="btn btn-brand w-100">
          {isRegistering ? 'Create Account' : 'Log In'}
        </button>
        {message && <p className={`mt-3 text-center ${isError ? 'text-danger' : 'text-success'}`}>{message}</p>}

        <button
          type="button"
          className="btn btn-link mt-3"
          onClick={() => setIsRegistering(!isRegistering)}
        >
          {isRegistering ? 'Already have an account? Log In' : 'Need an account? Register'}
        </button>
      </form>
      </div>
    </div>
  );
}

export default CreateAccountPage;