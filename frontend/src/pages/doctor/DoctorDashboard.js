import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { appointmentsAPI, doctorsAPI } from '../../services/api';
import { Calendar, Clock, Users, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { format } from 'date-fns';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [doctorProfile, setDoctorProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('PENDING');

  useEffect(() => {
    fetchDoctorProfile();
    fetchAppointments();
  }, [filter]);

  const fetchDoctorProfile = async () => {
    try {
      // For now, we'll fetch all doctors and find the one matching the user
      // In a real app, you'd have a direct endpoint to get doctor by user ID
      const response = await doctorsAPI.getDoctors({ limit: 100 });
      if (response.success && response.data) {
        const doctorsData = Array.isArray(response.data) ? response.data : [];
        const doctor = doctorsData.find(d => d.user?.id === user.id);
        setDoctorProfile(doctor);
      }
    } catch (error) {
      console.error('Error fetching doctor profile:', error);
    }
  };

  const fetchAppointments = async () => {
    try {
      setIsLoading(true);
      const params = filter !== 'all' ? { status: filter } : {};
      const response = await appointmentsAPI.getAppointments(params);
      if (response.success && response.data) {
        setAppointments(Array.isArray(response.data) ? response.data : []);
      } else {
        setAppointments([]);
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
      setAppointments([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAppointmentAction = async (appointmentId, action, data = {}) => {
    try {
      let response;
      switch (action) {
        case 'approve':
          response = await appointmentsAPI.approveAppointment(appointmentId, data.notes || '');
          break;
        case 'reject':
          response = await appointmentsAPI.rejectAppointment(appointmentId, data.rejectionReason);
          break;
        case 'complete':
          response = await appointmentsAPI.completeAppointment(appointmentId, data.notes || '');
          break;
        case 'cancel':
          response = await appointmentsAPI.cancelAppointment(appointmentId, data.reason || '');
          break;
        default:
          return;
      }

      if (response.success) {
        fetchAppointments(); // Refresh the list
      }
    } catch (error) {
      console.error(`Error ${action}ing appointment:`, error);
    }
  };

  const getStatusCounts = () => {
    if (!appointments || !Array.isArray(appointments)) {
      return {
        PENDING: 0,
        APPROVED: 0,
        REJECTED: 0,
        CANCELED: 0,
        COMPLETED: 0
      };
    }

    const counts = {
      PENDING: 0,
      APPROVED: 0,
      REJECTED: 0,
      CANCELED: 0,
      COMPLETED: 0
    };

    appointments.forEach(appointment => {
      if (appointment.status && counts.hasOwnProperty(appointment.status)) {
        counts[appointment.status]++;
      }
    });

    return counts;
  };

  const statusCounts = getStatusCounts();
  const pendingAppointments = (appointments || []).filter(appointment => appointment.status === 'PENDING');
  const todayAppointments = (appointments || []).filter(appointment => {
    const appointmentDate = new Date(appointment.appointmentDate);
    const today = new Date();
    return appointmentDate.toDateString() === today.toDateString() && 
           appointment.status === 'APPROVED';
  });

  if (isLoading) {
    return <LoadingSpinner size="large" className="min-h-screen" />;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome, Dr. {user.name}!
          </h1>
          <p className="text-gray-600">
            Manage your appointments and patient care
          </p>
          {doctorProfile && (
            <p className="text-sm text-gray-500 mt-1">
              {doctorProfile.specialization} • {doctorProfile.clinicName}
            </p>
          )}
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Pending</h3>
                <p className="text-2xl font-bold text-yellow-600">{statusCounts.PENDING}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Approved</h3>
                <p className="text-2xl font-bold text-green-600">{statusCounts.APPROVED}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Today</h3>
                <p className="text-2xl font-bold text-blue-600">{todayAppointments.length}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Total</h3>
                <p className="text-2xl font-bold text-purple-600">{(appointments || []).length}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Pending Appointments */}
          <div className="lg:col-span-2">
            <div className="card">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Pending Appointments</h2>
                <div className="flex items-center space-x-2">
                  <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="text-sm border border-gray-300 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="PENDING">Pending</option>
                    <option value="APPROVED">Approved</option>
                    <option value="REJECTED">Rejected</option>
                    <option value="CANCELED">Canceled</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="all">All</option>
                  </select>
                </div>
              </div>

              {pendingAppointments.length === 0 ? (
                <EmptyState
                  icon="calendar"
                  title="No pending appointments"
                  description="You're all caught up! New appointment requests will appear here."
                />
              ) : (
                <div className="space-y-4">
                  {pendingAppointments.map((appointment) => (
                    <div
                      key={appointment.id}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="font-medium text-gray-900">
                              {appointment.patientId?.name}
                            </h3>
                            <StatusBadge status={appointment.status} />
                          </div>
                          <p className="text-sm text-gray-600 mb-1">
                            {format(new Date(appointment.appointmentDate), 'MMM dd, yyyy')} at{' '}
                            {appointment.appointmentTime}
                          </p>
                          {appointment.reason && (
                            <p className="text-sm text-gray-600 mt-2">
                              <strong>Reason:</strong> {appointment.reason}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleAppointmentAction(appointment.id, 'approve')}
                            className="btn-success text-sm px-3 py-1 flex items-center space-x-1"
                          >
                            <CheckCircle className="w-4 h-4" />
                            <span>Approve</span>
                          </button>
                          <button
                            onClick={() => {
                              const reason = prompt('Please provide a reason for rejection:');
                              if (reason) {
                                handleAppointmentAction(appointment.id, 'reject', { rejectionReason: reason });
                              }
                            }}
                            className="btn-danger text-sm px-3 py-1 flex items-center space-x-1"
                          >
                            <XCircle className="w-4 h-4" />
                            <span>Reject</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Today's Schedule */}
          <div className="space-y-6">
            {/* Today's Appointments */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Today's Schedule</h3>
              {todayAppointments.length === 0 ? (
                <p className="text-sm text-gray-500">No appointments scheduled for today.</p>
              ) : (
                <div className="space-y-3">
                  {todayAppointments.map((appointment) => (
                    <div key={appointment.id} className="border-l-4 border-green-500 pl-3">
                      <p className="text-sm font-medium text-gray-900">
                        {appointment.patientId?.name}
                      </p>
                      <p className="text-xs text-gray-600">
                        {appointment.appointmentTime}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {appointment.reason}
                      </p>
                      <button
                        onClick={() => {
                          const notes = prompt('Add completion notes (optional):');
                          if (notes !== null) {
                            handleAppointmentAction(appointment.id, 'complete', { notes });
                          }
                        }}
                        className="mt-2 text-xs btn-success px-2 py-1"
                      >
                        Mark Complete
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Link
                  to="/doctor/appointments"
                  className="w-full btn-primary flex items-center justify-center space-x-2"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Manage All Appointments</span>
                </Link>
                <button
                  onClick={() => {
                    // This would open a modal or navigate to schedule management
                    alert('Schedule management feature coming soon!');
                  }}
                  className="w-full btn-secondary flex items-center justify-center space-x-2"
                >
                  <Clock className="w-4 h-4" />
                  <span>Update Schedule</span>
                </button>
              </div>
            </div>

            {/* Status Overview */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Status Overview</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Pending</span>
                  <span className="text-sm font-medium text-yellow-600">{statusCounts.PENDING}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Approved</span>
                  <span className="text-sm font-medium text-green-600">{statusCounts.APPROVED}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Completed</span>
                  <span className="text-sm font-medium text-blue-600">{statusCounts.COMPLETED}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Rejected</span>
                  <span className="text-sm font-medium text-red-600">{statusCounts.REJECTED}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
