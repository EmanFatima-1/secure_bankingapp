import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Wallet, LogOut, User } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);

  return (
    <header className="navbar">
      <div className="navbar-container">
        <div className="brand">
          <Wallet className="brand-icon" />
          <span className="brand-title">Apex Banking</span>
        </div>
        {user && (
          <div className="user-section">
            <div className="user-badge">
              <User className="user-icon" />
              <span>{user.username}</span>
            </div>
            <button className="btn-logout" onClick={logout}>
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
