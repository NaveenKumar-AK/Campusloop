import React from 'react';

const Badge = ({ children, variant = 'primary', icon: Icon }) => {
  const getVariantClass = () => {
    switch (variant) {
      case 'credits':
        return 'badge-credits';
      case 'warning':
        return 'badge-warning';
      case 'primary':
      default:
        return 'badge-primary';
    }
  };

  return (
    <span className={`badge ${getVariantClass()}`}>
      {Icon && <Icon size={14} />}
      {children}
    </span>
  );
};

export default Badge;
