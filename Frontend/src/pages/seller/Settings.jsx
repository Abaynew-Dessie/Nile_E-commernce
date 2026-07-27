import React, { useState } from 'react';
import { Store, CreditCard, Lock } from 'lucide-react';
import { ShopProfileTab } from './tabs/ShopProfileTab';
import { PayoutTab } from './tabs/PayoutTab';
import { SecurityTab } from './tabs/SecurityTab';
import './Settings.css';

export const Settings = () => {
  const [activeTab, setActiveTab] = useState('shop');

  return (
    <div className="st-container">
      <div className="st-header">
        <h1 className="st-title">Store & Account Settings</h1>
        <p className="st-subtitle">
          Manage your storefront profile, payout options, and account security.
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="st-tabs">
        <button
          className={`st-tab ${activeTab === 'shop' ? 'active' : ''}`}
          onClick={() => setActiveTab('shop')}
        >
          <Store size={16} />
          <span>Shop Profile</span>
        </button>

        <button
          className={`st-tab ${activeTab === 'payout' ? 'active' : ''}`}
          onClick={() => setActiveTab('payout')}
        >
          <CreditCard size={16} />
          <span>Payout Preferences</span>
        </button>

        <button
          className={`st-tab ${activeTab === 'security' ? 'active' : ''}`}
          onClick={() => setActiveTab('security')}
        >
          <Lock size={16} />
          <span>Security & Password</span>
        </button>
      </div>

      {/* Active Tab Component */}
      <div className="st-content">
        {activeTab === 'shop' && <ShopProfileTab />}
        {activeTab === 'payout' && <PayoutTab />}
        {activeTab === 'security' && <SecurityTab />}
      </div>
    </div>
  );
};