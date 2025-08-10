import React, { useState, useEffect } from 'react';
import {
  getBalance,
  getTotalSupply,
  transferTokens,
  mintTokens,
  getAllUsers,
} from '../services/api';

const Dashboard = ({ currentUser, tokenInfo, onLogout, onTokenInfoUpdate }) => {
  // ──────────────────────────── state ────────────────────────────
  const [userBalance, setUserBalance]   = useState(0);
  const [totalSupply, setTotalSupply]   = useState(0);
  const [allUsers, setAllUsers]         = useState([]);
  const [message, setMessage]           = useState(null);
  const [loading, setLoading]           = useState(false);

  // forms
  const [transferTo,   setTransferTo]   = useState('');
  const [transferAmt,  setTransferAmt]  = useState('');
  const [mintTo,       setMintTo]       = useState('');
  const [mintAmt,      setMintAmt]      = useState('');
  const [checkId,      setCheckId]      = useState('');
  const [checkedUser,  setCheckedUser]  = useState(null);

  const isAdmin = currentUser === tokenInfo?.creator_id;

  // ─────────────────────────── lifecycle ─────────────────────────
  useEffect(() => {
    refreshData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  // ─────────────────────────── helpers ───────────────────────────
  const showMsg = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 5_000);
  };

  const refreshData = async () => {
    setLoading(true);
    try {
      const bal  = await getBalance(currentUser);
      const sup  = await getTotalSupply();
      const list = await getAllUsers();
      if (bal.success)  setUserBalance(bal.data.balance);
      if (sup.success)  setTotalSupply(sup.data);
      if (list.success) setAllUsers(list.data);
    } catch {
      showMsg('⚠️ Cannot connect to backend (port 8080)', 'error');
    } finally {
      setLoading(false);
    }
  };

  // ─────────────────────────── handlers ──────────────────────────
  const onTransfer = async e => {
    e.preventDefault();
    if (!transferTo || !transferAmt) return;
    setLoading(true);
    try {
      const res = await transferTokens({
        from: currentUser,
        to: transferTo,
        amount: Number(transferAmt),
      });
      res.success ? showMsg(`✅ ${res.message}`) : showMsg(`❌ ${res.message}`, 'error');
      setTransferTo(''); setTransferAmt('');
      refreshData();
    } catch (err) {
      showMsg(`❌ Transfer failed: ${err.message}`, 'error');
    } finally { setLoading(false); }
  };

  const onMint = async e => {
    e.preventDefault();
    if (!mintTo || !mintAmt) return;
    setLoading(true);
    try {
      const res = await mintTokens({
        caller_id: currentUser,
        to: mintTo,
        amount: Number(mintAmt),
      });
      res.success ? showMsg(`✅ ${res.message}`) : showMsg(`❌ ${res.message}`, 'error');
      setMintTo(''); setMintAmt('');
      refreshData();
    } catch (err) {
      showMsg(`❌ Mint failed: ${err.message}`, 'error');
    } finally { setLoading(false); }
  };

  const onCheckBalance = async e => {
    e.preventDefault();
    if (!checkId) return;
    setLoading(true);
    try {
      const res = await getBalance(checkId);
      if (res.success) {
        setCheckedUser(res.data);
        showMsg(`Balance: ${res.data.balance} ${tokenInfo.symbol}`);
      }
    } catch (err) {
      showMsg(`❌ Error: ${err.message}`, 'error');
    } finally { setLoading(false); }
  };

  // ─────────────────────────── render ────────────────────────────
  return (
    <div className="dashboard-container">
      {/* Header */}
      <div className="card dashboard-header">
        <div className="dashboard-header-content">
          <div>
            <h2>
              Welcome, <span className="username">{currentUser}</span> {isAdmin && <span className="admin-crown">👑</span>}
            </h2>
            <p className="dashboard-role">{isAdmin ? 'Admin Dashboard' : 'User Dashboard'}</p>
          </div>
          <button className="btn btn-secondary logout-btn" onClick={onLogout}>🚪 Logout</button>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <h3>{userBalance.toLocaleString()}</h3>
          <p>Your Balance</p>
        </div>
        <div className="stat-card">
          <h3>{totalSupply.toLocaleString()}</h3>
          <p>Total Supply</p>
        </div>
        <div className="stat-card">
          <h3>{allUsers.length}</h3>
          <p>Total Users</p>
        </div>
      </div>

      {/* Messages */}
      {message && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      {/* Check Balance */}
      <div className="card form-card">
        <h3>🔍 Check User Balance</h3>
        <form onSubmit={onCheckBalance}>
          <div className="form-group">
            <label>User ID</label>
            <input
              className="input"
              value={checkId}
              onChange={e => setCheckId(e.target.value)}
              placeholder="user id"
            />
          </div>
          <button className="btn btn-primary" disabled={loading}>Check</button>
        </form>
        {checkedUser && (
          <div className="checked-user-info">
            <strong>{checkedUser.id}</strong>: {checkedUser.balance} {tokenInfo.symbol}
          </div>
        )}
      </div>

      {/* Transfer */}
      <div className="card form-card">
        <h3>💸 Transfer Tokens</h3>
        <form onSubmit={onTransfer}>
          <div className="form-group">
            <label>Recipient ID</label>
            <input
              className="input"
              value={transferTo}
              onChange={e => setTransferTo(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Amount</label>
            <input
              className="input"
              type="number"
              value={transferAmt}
              min="1"
              onChange={e => setTransferAmt(e.target.value)}
              required
            />
          </div>
          <button className="btn btn-primary" disabled={loading || userBalance === 0}>
            {loading ? '🔄 Sending…' : '📤 Send'}
          </button>
        </form>
      </div>

      {/* Mint – Admin Only */}
      {isAdmin && (
        <div className="card form-card">
          <h3>🏭 Mint Tokens (Admin)</h3>
          <form onSubmit={onMint}>
            <div className="form-group">
              <label>Recipient ID</label>
              <input
                className="input"
                value={mintTo}
                onChange={e => setMintTo(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Amount</label>
              <input
                className="input"
                type="number"
                value={mintAmt}
                min="1"
                onChange={e => setMintAmt(e.target.value)}
                required
              />
            </div>
            <button className="btn btn-success" disabled={loading}>
              {loading ? '🔄 Minting…' : '🏭 Mint'}
            </button>
          </form>
        </div>
      )}

      {/* All Users */}
      <div className="card user-list-card">
        <h3>👥 All Users ({allUsers.length})</h3>
        <div className="user-list">
          {allUsers.length === 0 ? (
            <p>No users yet</p>
          ) : (
            allUsers
              .sort((a, b) => b.balance - a.balance)
              .map(u => (
                <div key={u.id} className="user-item">
                  <span className="user-id">
                    {u.id} {u.id === tokenInfo.creator_id && <span className="admin-crown">👑</span>}
                  </span>
                  <span className="user-balance">
                    {u.balance.toLocaleString()} {tokenInfo.symbol}
                  </span>
                </div>
              ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
