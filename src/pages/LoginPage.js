import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import useAuth from '../utils/useAuth';

import '../styles/pages/LoginPage.scss';

const API_URL = process.env.REACT_APP_API_URL;

const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const auth = useAuth(); 
  

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(''); 

    const result = await auth.login(username, password);

    if (result.success) {
      navigate('/admin/sync');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="LoginPage">
      <div className="login-form-container">
          <h2>Iniciar sesión como administrador</h2>
          <form onSubmit={handleLogin}>
              <label>
              Usuario:
              <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required />
              </label>
              <label>
              Contraseña:
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </label>
              {error && <p className="error-message">{error}</p>}
              <button type="submit" className="btn-login">Iniciar sesión</button>
          </form>
      </div>
    </div>
  );
};

export default LoginPage;