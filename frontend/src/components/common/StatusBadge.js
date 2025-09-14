import React from 'react';

const StatusBadge = ({ status, className = '' }) => {
  const getStatusConfig = (status) => {
    switch (status?.toUpperCase()) {
      case 'PENDING':
        return {
          label: 'Pending',
          className: 'status-badge status-pending'
        };
      case 'APPROVED':
        return {
          label: 'Approved',
          className: 'status-badge status-approved'
        };
      case 'REJECTED':
        return {
          label: 'Rejected',
          className: 'status-badge status-rejected'
        };
      case 'CANCELED':
        return {
          label: 'Canceled',
          className: 'status-badge status-canceled'
        };
      case 'COMPLETED':
        return {
          label: 'Completed',
          className: 'status-badge status-completed'
        };
      default:
        return {
          label: status || 'Unknown',
          className: 'status-badge bg-gray-100 text-gray-800'
        };
    }
  };

  const config = getStatusConfig(status);

  return (
    <span className={`${config.className} ${className}`}>
      {config.label}
    </span>
  );
};

export default StatusBadge;
