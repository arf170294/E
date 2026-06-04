import React from 'react';
import { SettingsWorkspace as CanonicalSettingsWorkspace } from '../settings/SettingsWorkspace';

// Lightweight compatibility wrapper forwarding to the canonical SettingsWorkspace in src/settings/SettingsWorkspace.tsx
export const SettingsWorkspace: React.FC<any> = (props) => {
  return (
    <CanonicalSettingsWorkspace 
      currentUser={props.currentUser} 
      settings={props.systemSettings || {}} 
      onUpdateSettings={() => {}} 
      {...props} 
    />
  );
};

export default SettingsWorkspace;
