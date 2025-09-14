import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { doctorsAPI } from '../../services/api';
import { Search, Filter, MapPin, Clock, Star, Calendar } from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

const DoctorSearch = () => {
  const [doctors, setDoctors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [specializations, setSpecializations] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchDoctors();
    fetchSpecializations();
  }, [searchTerm, specialization, currentPage]);

  const fetchDoctors = async () => {
    try {
      setIsLoading(true);
      const params = {
        page: currentPage,
        limit: 12,
        ...(searchTerm && { search: searchTerm }),
        ...(specialization && { specialization })
      };

      const response = await doctorsAPI.getDoctors(params);
      console.log('Doctors API response:', response);
      if (response.success && response.data) {
        setDoctors(Array.isArray(response.data) ? response.data : []);
        setTotalPages(response.totalPages || 1);
      } else {
        setDoctors([]);
      }
    } catch (error) {
      console.error('Error fetching doctors:', error);
      setDoctors([]);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSpecializations = async () => {
    try {
      const response = await doctorsAPI.getDoctors({ limit: 100 });
      if (response.success && response.data) {
        const doctorsData = Array.isArray(response.data) ? response.data : [];
        const specs = [...new Set(doctorsData.map(doctor => doctor.specialization).filter(Boolean))];
        setSpecializations(specs);
      }
    } catch (error) {
      console.error('Error fetching specializations:', error);
      setSpecializations([]);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchDoctors();
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSpecialization('');
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Find a Doctor
          </h1>
          <p className="text-gray-600">
            Search and book appointments with qualified healthcare professionals
          </p>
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
                    placeholder="Search by doctor name, specialization, or clinic..."
                  />
                </div>
              </div>

              {/* Specialization Filter */}
              <div>
                <select
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  className="input-field"
                >
                  <option value="">All Specializations</option>
                  {specializations.map((spec) => (
                    <option key={spec} value={spec}>
                      {spec}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <button
                type="submit"
                className="btn-primary flex items-center space-x-2"
              >
                <Search className="w-4 h-4" />
                <span>Search Doctors</span>
              </button>

              {(searchTerm || specialization) && (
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

        {/* Results */}
        {isLoading ? (
          <LoadingSpinner size="large" className="py-12" />
        ) : (doctors || []).length === 0 ? (
          <EmptyState
            icon="users"
            title="No doctors found"
            description="Try adjusting your search criteria or browse all available doctors."
            action={
              <button onClick={clearFilters} className="btn-primary">
                View All Doctors
              </button>
            }
          />
        ) : (
          <>
            {/* Results Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                Available Doctors ({(doctors || []).length})
              </h2>
            </div>

            {/* Doctors Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {(doctors || []).map((doctor) => (
                <div key={doctor.id} className="card-hover">
                  <div className="flex items-start space-x-4">
                    <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-xl font-bold text-primary-600">
                        {doctor.name?.charAt(0)}
                      </span>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        Dr. {doctor.name}
                      </h3>
                      <p className="text-sm text-primary-600 font-medium mb-2">
                        {doctor.specialization}
                      </p>
                      <p className="text-sm text-gray-600 mb-2">
                        {doctor.clinicName}
                      </p>
                      <p className="text-sm text-gray-500 mb-3">
                        {doctor.contactInfo}
                      </p>
                      
                      {doctor.experience > 0 && (
                        <div className="flex items-center space-x-1 mb-3">
                          <Star className="w-4 h-4 text-yellow-500" />
                          <span className="text-sm text-gray-600">
                            {doctor.experience} years experience
                          </span>
                        </div>
                      )}

                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-1 text-sm text-gray-500">
                          <Clock className="w-4 h-4" />
                          <span>Available</span>
                        </div>
                        
                        <Link
                          to={`/patient/book-appointment/${doctor.id}`}
                          className="btn-primary text-sm px-3 py-1 flex items-center space-x-1"
                        >
                          <Calendar className="w-4 h-4" />
                          <span>Book</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center space-x-2">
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

export default DoctorSearch;
