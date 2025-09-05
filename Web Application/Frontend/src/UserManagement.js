// frontend/src/components/UserManagement.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './UserManagement.css'; // ⬅ add global styles

const initialTouched = { username: false, email: false, password: false, role: false };

const UserManagement = () => {
  // Form state
  const [username, setUsername] = useState('');
  const [email, setEmail]     = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole]       = useState('customer');

  // Validation state
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState(initialTouched);

  // UX state
  const [submitting, setSubmitting] = useState(false);

  // List state
  const [users, setUsers] = useState([]);

  // ---------- Validation helpers ----------
  const isValidEmail = (val) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val); // basic but solid

  const validate = (vals) => {
    const e = {};
    const uname = vals.username?.trim() || '';
    const mail  = vals.email?.trim() || '';
    const pass  = vals.password || '';
    const r     = vals.role || '';

    // Username: required, 3+ chars, allowed charset
    if (!uname) e.username = 'Username is required.';
    else if (uname.length < 3) e.username = 'Username must be at least 3 characters.';
    else if (!/^[A-Za-z0-9_.-]+$/.test(uname))
      e.username = 'Only letters, numbers, ".", "_", and "-" are allowed.';

    // Email: required, must contain "@" and a domain
    if (!mail) e.email = 'Email is required.';
    else if (!isValidEmail(mail)) e.email = 'Enter a valid email address (e.g., user@example.com).';

    // Password: required, at least 8 chars, at least 1 letter + 1 number
    if (!pass) e.password = 'Password is required.';
    else if (pass.length < 8) e.password = 'Password must be at least 8 characters.';
    else if (!/[A-Za-z]/.test(pass) || !/[0-9]/.test(pass))
      e.password = 'Password must include at least one letter and one number.';

    // Role: required (select)
    if (!r) e.role = 'Role is required.';

    return e;
  };

  // Re-validate when fields change
  useEffect(() => {
    setErrors(
      validate({ username, email, password, role })
    );
  }, [username, email, password, role]);

  // Mark a field as touched (for showing errors only after interaction)
  const markTouched = (name) =>
    setTouched((t) => ({ ...t, [name]: true }));

  // ---------- API ----------
  const fetchUsers = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/users/viewall');
      setUsers(res.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleAddUser = async (e) => {
    e.preventDefault();

    // Final validation before submit
    const finalErrors = validate({ username, email, password, role });
    setErrors(finalErrors);
    setTouched({ username: true, email: true, password: true, role: true });

    if (Object.keys(finalErrors).length > 0) return;

    try {
      setSubmitting(true);
      await axios.post('http://localhost:5000/api/users/add', {
        username: username.trim(),
        email: email.trim(),
        password,
        role,
      });
      alert('User added successfully');

      // Reset form
      setUsername('');
      setEmail('');
      setPassword('');
      setRole('customer');
      setTouched(initialTouched);

      // Refresh list
      fetchUsers();
    } catch (error) {
      console.error('Error adding user:', error);
      alert(
        error?.response?.data?.message ||
          'Error adding user. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const disabled = submitting || Object.keys(errors).length > 0;

  return (
    <div className="um-container">
      <h1 className="um-title">User Management</h1>

      {/* Add User Form */}
      <div className="um-card">
        <h2 className="um-subtitle">Add User</h2>
        {/* keep noValidate to rely on custom validation UI */}
        <form onSubmit={handleAddUser} noValidate className="um-form">
          {/* Username */}
          <div className="um-field">
            <label htmlFor="um-username" className="um-label">Username</label>
            <input
              id="um-username"
              className="um-input"
              type="text"
              placeholder="e.g., john_doe"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onBlur={() => markTouched('username')}
              aria-invalid={touched.username && !!errors.username}
              aria-describedby="username-error"
              required
              minLength={3}
              pattern="^[A-Za-z0-9_.-]+$"
              title='Only letters, numbers, ".", "_" and "-"; minimum 3 characters'
              autoComplete="username"
            />
            {touched.username && errors.username && (
              <small id="username-error" className="um-error">
                {errors.username}
              </small>
            )}
          </div>

          {/* Email */}
          <div className="um-field">
            <label htmlFor="um-email" className="um-label">Email</label>
            <input
              id="um-email"
              className="um-input"
              type="email"
              placeholder="user@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => markTouched('email')}
              aria-invalid={touched.email && !!errors.email}
              aria-describedby="email-error"
              required
              inputMode="email"
              autoComplete="email"
              title="Enter a valid email address (must contain @ and a domain)"
            />
            {touched.email && errors.email && (
              <small id="email-error" className="um-error">
                {errors.email}
              </small>
            )}
          </div>

          {/* Password */}
          <div className="um-field">
            <label htmlFor="um-password" className="um-label">Password</label>
            <input
              id="um-password"
              className="um-input"
              type="password"
              placeholder="Min 8 chars, 1 letter & 1 number"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => markTouched('password')}
              aria-invalid={touched.password && !!errors.password}
              aria-describedby="password-error"
              required
              minLength={8}
              pattern="(?=.*[A-Za-z])(?=.*\d).{8,}"
              title="At least 8 characters, with at least one letter and one number"
              autoComplete="new-password"
            />
            {touched.password && errors.password && (
              <small id="password-error" className="um-error">
                {errors.password}
              </small>
            )}
          </div>

          {/* Role */}
          <div className="um-field">
            <label htmlFor="um-role" className="um-label">Role</label>
            <select
              id="um-role"
              className="um-select"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              onBlur={() => markTouched('role')}
              aria-invalid={touched.role && !!errors.role}
              aria-describedby="role-error"
              required
            >
              <option value="admin">Admin</option>
              <option value="hr">HR</option>
              <option value="customer">Customer</option>
            </select>
            {touched.role && errors.role && (
              <small id="role-error" className="um-error">
                {errors.role}
              </small>
            )}
          </div>

          <button
            type="submit"
            className={`um-btn ${disabled ? 'is-disabled' : ''}`}
            disabled={disabled}
            title={disabled ? 'Fix validation errors before submitting' : 'Add User'}
          >
            {submitting ? 'Adding…' : 'Add User'}
          </button>
        </form>
      </div>

      {/* User List */}
      <div className="um-card">
        <h2 className="um-subtitle">All Users</h2>
        <div className="um-table-wrap">
          <table className="um-table">
            <thead>
              <tr>
                <th className="um-th">Username</th>
                <th className="um-th">Email</th>
                <th className="um-th">Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id ?? user._id ?? `${user.username}-${user.email}`}>
                  <td className="um-td">{user.username}</td>
                  <td className="um-td">{user.email}</td>
                  <td className="um-td">{user.role}</td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan="3" className="um-empty">No users yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default UserManagement;
