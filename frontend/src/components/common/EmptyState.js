import React from 'react';
import { Calendar, Users, FileText, AlertCircle } from 'lucide-react';

const EmptyState = ({ 
  icon = 'calendar', 
  title, 
  description, 
  action, 
  className = '' 
}) => {
  const getIcon = () => {
    switch (icon) {
      case 'calendar':
        return <Calendar className="w-12 h-12 text-gray-400" />;
      case 'users':
        return <Users className="w-12 h-12 text-gray-400" />;
      case 'file':
        return <FileText className="w-12 h-12 text-gray-400" />;
      case 'alert':
        return <AlertCircle className="w-12 h-12 text-gray-400" />;
      default:
        return <Calendar className="w-12 h-12 text-gray-400" />;
    }
  };

  return (
    <div className={`text-center py-12 ${className}`}>
      <div className="flex justify-center mb-4">
        {getIcon()}
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-2">
        {title}
      </h3>
      <p className="text-gray-500 mb-6 max-w-sm mx-auto">
        {description}
      </p>
      {action && (
        <div className="flex justify-center">
          {action}
        </div>
      )}
    </div>
  );
};

export default EmptyState;
