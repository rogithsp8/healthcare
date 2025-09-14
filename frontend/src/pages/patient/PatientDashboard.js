import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { appointmentsAPI } from '../../services/api';
import { Calendar, Clock, User, Plus, Search, Filter } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { format } from 'date-fns';

const PatientDashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [stats, setStats] = useState({
    totalAppointments: 0,
    pendingAppointments: 0,
    approvedAppointments: 0,
    rejectedAppointments: 0,
    completedAppointments: 0,
    canceledAppointments: 0
  });

  useEffect(() => {
    fetchAppointments();
    fetchStats();
  }, [filter]);

  const fetchAppointments = async () => {
    try {
      setIsLoading(true);
      const params = filter !== 'all' ? { status: filter } : {};
      const response = await appointmentsAPI.getAppointments(params);
      if (response.success && response.data) {
        // Backend returns appointments directly in response.data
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

  const fetchStats = async () => {
    try {
      console.log('Fetching appointment stats...');
      const response = await appointmentsAPI.getAppointmentStats();
      console.log('Stats response:', response);
      if (response.success && response.data) {
        console.log('Setting stats:', response.data);
        setStats(response.data);
      } else {
        console.log('No stats data received');
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const getStatusCounts = () => {
    if (!appointments || !Array.isArray(appointments)) {
      return {
        all: 0,
        PENDING: 0,
        APPROVED: 0,
        REJECTED: 0,
        CANCELED: 0,
        COMPLETED: 0
      };
    }

    const counts = {
      all: appointments.length,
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

  const upcomingAppointments = (appointments || []).filter(appointment => 
    appointment.status === 'APPROVED' && 
    new Date(appointment.appointmentDate) > new Date()
  );

  const recentAppointments = (appointments || []).slice(0, 5);

  if (isLoading) {
    return <LoadingSpinner size="large" className="min-h-screen" />;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {user.name}!
          </h1>
          <p className="text-gray-600">
            Manage your healthcare appointments and find doctors
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Link
            to="/patient/doctors"
            className="card-hover group"
          >
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center group-hover:bg-primary-200 transition-colors">
                <Search className="w-6 h-6 text-primary-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Find Doctors</h3>
                <p className="text-sm text-gray-600">Search and book appointments</p>
              </div>
            </div>
          </Link>

          <div className="card">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Upcoming</h3>
                <p className="text-2xl font-bold text-green-600">{upcomingAppointments.length}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Pending</h3>
                <p className="text-2xl font-bold text-yellow-600">{stats.pendingAppointments}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <User className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Total</h3>
                <p className="text-2xl font-bold text-blue-600">{stats.totalAppointments}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Appointments */}
          <div className="lg:col-span-2">
            <div className="card">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Recent Appointments</h2>
                <div className="flex items-center space-x-2">
                  <Filter className="w-4 h-4 text-gray-400" />
                  <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="text-sm border border-gray-300 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="all">All Status</option>
                    <option value="PENDING">Pending</option>
                    <option value="APPROVED">Approved</option>
                    <option value="REJECTED">Rejected</option>
                    <option value="CANCELED">Canceled</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </div>
              </div>

              {recentAppointments.length === 0 ? (
                <EmptyState
                  icon="calendar"
                  title="No appointments found"
                  description="You haven't booked any appointments yet. Start by finding a doctor."
                  action={
                    <Link to="/patient/doctors" className="btn-primary">
                      Find Doctors
                    </Link>
                  }
                />
              ) : (
                <div className="space-y-4">
                  {recentAppointments.map((appointment) => (
                    <div
                      key={appointment._id}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="font-medium text-gray-900">
                              Dr. {appointment.doctorId?.userId?.name}
                            </h3>
                            <StatusBadge status={appointment.status} />
                          </div>
                          <p className="text-sm text-gray-600 mb-1">
                            {appointment.doctorId?.specialization}
                          </p>
                          <p className="text-sm text-gray-500">
                            {format(new Date(appointment.appointmentDate), 'MMM dd, yyyy')} at{' '}
                            {appointment.appointmentTime}
                          </p>
                          {appointment.reason && (
                            <p className="text-sm text-gray-600 mt-2">
                              Reason: {appointment.reason}
                            </p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-gray-900">
                            {appointment.doctorId?.clinicName}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="space-y-6">
            {/* Status Overview */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Appointment Status</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Pending</span>
                  <span className="text-sm font-medium text-yellow-600">{stats.pendingAppointments}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Approved</span>
                  <span className="text-sm font-medium text-green-600">{stats.approvedAppointments}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Completed</span>
                  <span className="text-sm font-medium text-blue-600">{stats.completedAppointments}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Rejected</span>
                  <span className="text-sm font-medium text-red-600">{stats.rejectedAppointments}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Canceled</span>
                  <span className="text-sm font-medium text-gray-600">{stats.canceledAppointments}</span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Link
                  to="/patient/doctors"
                  className="w-full btn-primary flex items-center justify-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Book New Appointment</span>
                </Link>
                <Link
                  to="/patient/doctors"
                  className="w-full btn-secondary flex items-center justify-center space-x-2"
                >
                  <Search className="w-4 h-4" />
                  <span>Find Doctors</span>
                </Link>
              </div>
            </div>

            {/* Upcoming Appointments */}
            {upcomingAppointments.length > 0 && (
              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Upcoming</h3>
                <div className="space-y-3">
                  {upcomingAppointments.slice(0, 3).map((appointment) => (
                    <div key={appointment._id} className="border-l-4 border-green-500 pl-3">
                      <p className="text-sm font-medium text-gray-900">
                        Dr. {appointment.doctorId?.userId?.name}
                      </p>
                      <p className="text-xs text-gray-600">
                        {format(new Date(appointment.appointmentDate), 'MMM dd')} at{' '}
                        {appointment.appointmentTime}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
