import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import PatientDashboard from './patient/PatientDashboard';
import DoctorDashboard from './doctor/DoctorDashboard';
import AdminDashboard from './admin/AdminDashboard';

const Dashboard = () => {
  const { user, hasRole } = useAuth();

  if (hasRole('PATIENT')) {
    return <PatientDashboard />;
  } else if (hasRole('DOCTOR')) {
    return <DoctorDashboard />;
  } else if (hasRole('ADMIN')) {
    return <AdminDashboard />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          Welcome to Healthcare App
        </h1>
        <p className="text-gray-600">
          Please contact an administrator to set up your account.
        </p>
      </div>
    </div>
  );
};

export default Dashboard;
