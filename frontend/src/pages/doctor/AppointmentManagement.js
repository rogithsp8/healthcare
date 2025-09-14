import React, { useState, useEffect } from 'react';
import { appointmentsAPI } from '../../services/api';
import { Calendar, Clock, User, Search, Filter, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { format } from 'date-fns';

const AppointmentManagement = () => {
  const [appointments, setAppointments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchAppointments();
  }, [filter, searchTerm, currentPage]);

  const fetchAppointments = async () => {
    try {
      setIsLoading(true);
      const params = {
        page: currentPage,
        limit: 10,
        ...(filter !== 'all' && { status: filter }),
        ...(searchTerm && { search: searchTerm })
      };

      const response = await appointmentsAPI.getAppointments(params);
      if (response.success && response.data) {
        setAppointments(Array.isArray(response.data) ? response.data : []);
        setTotalPages(response.data.pagination?.totalPages || 1);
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

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchAppointments();
  };

  const clearFilters = () => {
    setSearchTerm('');
    setFilter('all');
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Appointment Management
          </h1>
          <p className="text-gray-600">
            Manage all your patient appointments
          </p>
        </div>

        {/* Status Overview */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
          <div className="card text-center">
            <div className="text-2xl font-bold text-yellow-600 mb-1">{statusCounts.PENDING}</div>
            <div className="text-sm text-gray-600">Pending</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-green-600 mb-1">{statusCounts.APPROVED}</div>
            <div className="text-sm text-gray-600">Approved</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-blue-600 mb-1">{statusCounts.COMPLETED}</div>
            <div className="text-sm text-gray-600">Completed</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-red-600 mb-1">{statusCounts.REJECTED}</div>
            <div className="text-sm text-gray-600">Rejected</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-gray-600 mb-1">{statusCounts.CANCELED}</div>
            <div className="text-sm text-gray-600">Canceled</div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="card mb-8">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Search Input */}
              <div className="md:col-span-2">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="input-field pl-10"
                    placeholder="Search by patient name or reason..."
                  />
                </div>
              </div>

              {/* Status Filter */}
              <div>
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="input-field"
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

            <div className="flex items-center justify-between">
              <button
                type="submit"
                className="btn-primary flex items-center space-x-2"
              >
                <Search className="w-4 h-4" />
                <span>Search</span>
              </button>

              {(searchTerm || filter !== 'all') && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="btn-secondary flex items-center space-x-2"
                >
                  <Filter className="w-4 h-4" />
                  <span>Clear Filters</span>
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Appointments List */}
        {isLoading ? (
          <LoadingSpinner size="large" className="py-12" />
        ) : (appointments || []).length === 0 ? (
          <EmptyState
            icon="calendar"
            title="No appointments found"
            description="No appointments match your current search criteria."
            action={
              <button onClick={clearFilters} className="btn-primary">
                Clear Filters
              </button>
            }
          />
        ) : (
          <>
            <div className="card">
              <div className="space-y-4">
                {(appointments || []).map((appointment) => (
                  <div
                    key={appointment.id}
                    className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-3">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {appointment.patientId?.name}
                          </h3>
                          <StatusBadge status={appointment.status} />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <div className="flex items-center space-x-2 text-sm text-gray-600">
                            <Calendar className="w-4 h-4" />
                            <span>
                              {format(new Date(appointment.appointmentDate), 'MMM dd, yyyy')}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2 text-sm text-gray-600">
                            <Clock className="w-4 h-4" />
                            <span>{appointment.appointmentTime}</span>
                          </div>
                        </div>

                        {appointment.reason && (
                          <div className="mb-4">
                            <h4 className="text-sm font-medium text-gray-900 mb-1">Reason for Visit:</h4>
                            <p className="text-sm text-gray-600">{appointment.reason}</p>
                          </div>
                        )}

                        {appointment.rejectionReason && (
                          <div className="mb-4">
                            <h4 className="text-sm font-medium text-gray-900 mb-1">Rejection Reason:</h4>
                            <p className="text-sm text-red-600">{appointment.rejectionReason}</p>
                          </div>
                        )}

                        {appointment.notes && (
                          <div className="mb-4">
                            <h4 className="text-sm font-medium text-gray-900 mb-1">Notes:</h4>
                            <p className="text-sm text-gray-600">{appointment.notes}</p>
                          </div>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-col space-y-2 ml-4">
                        {appointment.status === 'PENDING' && (
                          <>
                            <button
                              onClick={() => {
                                const notes = prompt('Add approval notes (optional):');
                                if (notes !== null) {
                                  handleAppointmentAction(appointment.id, 'approve', { notes });
                                }
                              }}
                              className="btn-success text-sm px-3 py-2 flex items-center space-x-1"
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
                              className="btn-danger text-sm px-3 py-2 flex items-center space-x-1"
                            >
                              <XCircle className="w-4 h-4" />
                              <span>Reject</span>
                            </button>
                          </>
                        )}

                        {appointment.status === 'APPROVED' && (
                          <button
                            onClick={() => {
                              const notes = prompt('Add completion notes (optional):');
                              if (notes !== null) {
                                handleAppointmentAction(appointment.id, 'complete', { notes });
                              }
                            }}
                            className="btn-primary text-sm px-3 py-2 flex items-center space-x-1"
                          >
                            <CheckCircle className="w-4 h-4" />
                            <span>Mark Complete</span>
                          </button>
                        )}

                        {(appointment.status === 'PENDING' || appointment.status === 'APPROVED') && (
                          <button
                            onClick={() => {
                              const reason = prompt('Please provide a reason for cancellation:');
                              if (reason) {
                                handleAppointmentAction(appointment.id, 'cancel', { reason });
                              }
                            }}
                            className="btn-secondary text-sm px-3 py-2 flex items-center space-x-1"
                          >
                            <AlertCircle className="w-4 h-4" />
                            <span>Cancel</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center space-x-2 mt-8">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                
                <span className="px-4 py-2 text-sm text-gray-600">
                  Page {currentPage} of {totalPages}
                </span>
                
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AppointmentManagement;
