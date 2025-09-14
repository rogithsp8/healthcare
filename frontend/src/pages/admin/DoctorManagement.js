import React, { useState, useEffect } from 'react';
import { doctorsAPI, usersAPI } from '../../services/api';
import { Plus, Search, Edit, Trash2, User, Mail, Phone, MapPin } from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { useForm } from 'react-hook-form';

const DoctorManagement = () => {
  const [doctors, setDoctors] = useState([]);
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue
  } = useForm();

  useEffect(() => {
    fetchDoctors();
    fetchUsers();
  }, [searchTerm, currentPage]);

  const fetchDoctors = async () => {
    try {
      setIsLoading(true);
      const params = {
        page: currentPage,
        limit: 10,
        ...(searchTerm && { search: searchTerm })
      };

      const response = await doctorsAPI.getDoctors(params);
      if (response.success) {
        setDoctors(response.data.doctors);
        setTotalPages(response.data.pagination.totalPages);
      }
    } catch (error) {
      console.error('Error fetching doctors:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await usersAPI.getUsers({ role: 'DOCTOR', limit: 100 });
      if (response.success) {
        setUsers(response.data.users);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleCreateDoctor = async (data) => {
    try {
      const response = await doctorsAPI.createDoctor(data);
      if (response.success) {
        setIsModalOpen(false);
        reset();
        fetchDoctors();
        fetchUsers();
      }
    } catch (error) {
      console.error('Error creating doctor:', error);
    }
  };

  const handleUpdateDoctor = async (data) => {
    try {
      const response = await doctorsAPI.updateDoctor(editingDoctor._id, data);
      if (response.success) {
        setIsModalOpen(false);
        setEditingDoctor(null);
        reset();
        fetchDoctors();
      }
    } catch (error) {
      console.error('Error updating doctor:', error);
    }
  };

  const handleEditDoctor = (doctor) => {
    setEditingDoctor(doctor);
    setValue('userId', doctor.userId._id);
    setValue('specialization', doctor.specialization);
    setValue('clinicName', doctor.clinicName);
    setValue('contactInfo', doctor.contactInfo);
    setValue('experience', doctor.experience);
    setValue('consultationFee', doctor.consultationFee);
    setValue('bio', doctor.bio);
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingDoctor(null);
    reset();
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingDoctor(null);
    reset();
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchDoctors();
  };

  const clearSearch = () => {
    setSearchTerm('');
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Doctor Management
          </h1>
          <p className="text-gray-600">
            Manage doctor profiles and information
          </p>
        </div>

        {/* Search and Actions */}
        <div className="card mb-8">
          <div className="flex items-center justify-between">
            <form onSubmit={handleSearch} className="flex items-center space-x-4 flex-1">
              <div className="relative flex-1 max-w-md">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input-field pl-10"
                  placeholder="Search doctors..."
                />
              </div>
              <button type="submit" className="btn-primary">
                Search
              </button>
              {searchTerm && (
                <button type="button" onClick={clearSearch} className="btn-secondary">
                  Clear
                </button>
              )}
            </form>
            
            <button
              onClick={openCreateModal}
              className="btn-success flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add Doctor</span>
            </button>
          </div>
        </div>

        {/* Doctors List */}
        {isLoading ? (
          <LoadingSpinner size="large" className="py-12" />
        ) : doctors.length === 0 ? (
          <EmptyState
            icon="users"
            title="No doctors found"
            description="No doctors match your search criteria or no doctors have been added yet."
            action={
              <button onClick={openCreateModal} className="btn-primary">
                Add First Doctor
              </button>
            }
          />
        ) : (
          <>
            <div className="card">
              <div className="space-y-4">
                {doctors.map((doctor) => (
                  <div
                    key={doctor._id}
                    className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4 flex-1">
                        <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-xl font-bold text-primary-600">
                            {doctor.userId?.name?.charAt(0)}
                          </span>
                        </div>
                        
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900 mb-1">
                            Dr. {doctor.userId?.name}
                          </h3>
                          <p className="text-primary-600 font-medium mb-2">
                            {doctor.specialization}
                          </p>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                            <div className="flex items-center space-x-2 text-sm text-gray-600">
                              <MapPin className="w-4 h-4" />
                              <span>{doctor.clinicName}</span>
                            </div>
                            <div className="flex items-center space-x-2 text-sm text-gray-600">
                              <Phone className="w-4 h-4" />
                              <span>{doctor.contactInfo}</span>
                            </div>
                          </div>

                          {doctor.experience > 0 && (
                            <p className="text-sm text-gray-600 mb-2">
                              {doctor.experience} years of experience
                            </p>
                          )}

                          {doctor.consultationFee > 0 && (
                            <p className="text-sm text-gray-600 mb-2">
                              Consultation fee: ${doctor.consultationFee}
                            </p>
                          )}

                          {doctor.bio && (
                            <p className="text-sm text-gray-600 mb-2">
                              {doctor.bio}
                            </p>
                          )}

                          <div className="flex items-center space-x-2 text-sm text-gray-500">
                            <Mail className="w-4 h-4" />
                            <span>{doctor.userId?.email}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleEditDoctor(doctor)}
                          className="btn-secondary text-sm px-3 py-2 flex items-center space-x-1"
                        >
                          <Edit className="w-4 h-4" />
                          <span>Edit</span>
                        </button>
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

        {/* Create/Edit Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">
                  {editingDoctor ? 'Edit Doctor' : 'Add New Doctor'}
                </h2>

                <form onSubmit={handleSubmit(editingDoctor ? handleUpdateDoctor : handleCreateDoctor)} className="space-y-6">
                  {/* User Selection */}
                  <div>
                    <label htmlFor="userId" className="block text-sm font-medium text-gray-700 mb-2">
                      Select Doctor User
                    </label>
                    <select
                      {...register('userId', { required: 'Please select a user' })}
                      className={`input-field ${errors.userId ? 'border-red-300 focus:ring-red-500' : ''}`}
                      disabled={!!editingDoctor}
                    >
                      <option value="">Choose a user...</option>
                      {users.map((user) => (
                        <option key={user._id} value={user._id}>
                          {user.name} ({user.email})
                        </option>
                      ))}
                    </select>
                    {errors.userId && (
                      <p className="mt-1 text-sm text-red-600">{errors.userId.message}</p>
                    )}
                  </div>

                  {/* Specialization */}
                  <div>
                    <label htmlFor="specialization" className="block text-sm font-medium text-gray-700 mb-2">
                      Specialization
                    </label>
                    <input
                      {...register('specialization', {
                        required: 'Specialization is required',
                        minLength: { value: 2, message: 'Specialization must be at least 2 characters' }
                      })}
                      type="text"
                      className={`input-field ${errors.specialization ? 'border-red-300 focus:ring-red-500' : ''}`}
                      placeholder="e.g., Cardiology, Dermatology, etc."
                    />
                    {errors.specialization && (
                      <p className="mt-1 text-sm text-red-600">{errors.specialization.message}</p>
                    )}
                  </div>

                  {/* Clinic Name */}
                  <div>
                    <label htmlFor="clinicName" className="block text-sm font-medium text-gray-700 mb-2">
                      Clinic Name
                    </label>
                    <input
                      {...register('clinicName', {
                        required: 'Clinic name is required',
                        minLength: { value: 2, message: 'Clinic name must be at least 2 characters' }
                      })}
                      type="text"
                      className={`input-field ${errors.clinicName ? 'border-red-300 focus:ring-red-500' : ''}`}
                      placeholder="Enter clinic name"
                    />
                    {errors.clinicName && (
                      <p className="mt-1 text-sm text-red-600">{errors.clinicName.message}</p>
                    )}
                  </div>

                  {/* Contact Info */}
                  <div>
                    <label htmlFor="contactInfo" className="block text-sm font-medium text-gray-700 mb-2">
                      Contact Information
                    </label>
                    <input
                      {...register('contactInfo', {
                        required: 'Contact information is required',
                        minLength: { value: 5, message: 'Contact information must be at least 5 characters' }
                      })}
                      type="text"
                      className={`input-field ${errors.contactInfo ? 'border-red-300 focus:ring-red-500' : ''}`}
                      placeholder="Phone number or contact details"
                    />
                    {errors.contactInfo && (
                      <p className="mt-1 text-sm text-red-600">{errors.contactInfo.message}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Experience */}
                    <div>
                      <label htmlFor="experience" className="block text-sm font-medium text-gray-700 mb-2">
                        Experience (years)
                      </label>
                      <input
                        {...register('experience', {
                          min: { value: 0, message: 'Experience cannot be negative' }
                        })}
                        type="number"
                        min="0"
                        className={`input-field ${errors.experience ? 'border-red-300 focus:ring-red-500' : ''}`}
                        placeholder="0"
                      />
                      {errors.experience && (
                        <p className="mt-1 text-sm text-red-600">{errors.experience.message}</p>
                      )}
                    </div>

                    {/* Consultation Fee */}
                    <div>
                      <label htmlFor="consultationFee" className="block text-sm font-medium text-gray-700 mb-2">
                        Consultation Fee ($)
                      </label>
                      <input
                        {...register('consultationFee', {
                          min: { value: 0, message: 'Fee cannot be negative' }
                        })}
                        type="number"
                        min="0"
                        step="0.01"
                        className={`input-field ${errors.consultationFee ? 'border-red-300 focus:ring-red-500' : ''}`}
                        placeholder="0.00"
                      />
                      {errors.consultationFee && (
                        <p className="mt-1 text-sm text-red-600">{errors.consultationFee.message}</p>
                      )}
                    </div>
                  </div>

                  {/* Bio */}
                  <div>
                    <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-2">
                      Bio (Optional)
                    </label>
                    <textarea
                      {...register('bio', {
                        maxLength: { value: 1000, message: 'Bio cannot exceed 1000 characters' }
                      })}
                      rows={4}
                      className={`input-field resize-none ${errors.bio ? 'border-red-300 focus:ring-red-500' : ''}`}
                      placeholder="Brief description about the doctor..."
                    />
                    {errors.bio && (
                      <p className="mt-1 text-sm text-red-600">{errors.bio.message}</p>
                    )}
                  </div>

                  {/* Form Actions */}
                  <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
                    <button
                      type="button"
                      onClick={closeModal}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn-primary"
                    >
                      {editingDoctor ? 'Update Doctor' : 'Create Doctor'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorManagement;
