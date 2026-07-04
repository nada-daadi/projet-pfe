import {useMemo} from 'react';

const getFirstName = (name?: string | null) => {
  const cleanName = String(name || '').trim();
  if (!cleanName) return 'Utilisateur';
  return cleanName.split(/\s+/)[0] || 'Utilisateur';
};

const useGreeting = (name?: string | null) => {
  return useMemo(() => {
    const hour = new Date().getHours();
    const firstName = getFirstName(name);

    if (hour >= 5 && hour < 12) {
      return `Bonjour, ${firstName} ☀️`;
    }

    if (hour >= 12 && hour < 18) {
      return `Bon après-midi, ${firstName} 🌤️`;
    }

    return `Bonsoir, ${firstName} 🌙`;
  }, [name]);
};

export default useGreeting;
