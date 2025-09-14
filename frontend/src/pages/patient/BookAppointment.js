import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { doctorsAPI, appointmentsAPI } from '../../services/api';
import { Calendar, Clock, User, MapPin, ArrowLeft } from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { format, addDays, isAfter, isBefore } from 'date-fns';

const BookAppointment = () => {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch
  } = useForm();

  const watchedDate = watch('appointmentDate');

  useEffect(() => {
    fetchDoctor();
  }, [doctorId]);

  useEffect(() => {
    if (watchedDate) {
      fetchAvailableSlots(watchedDate);
    }
  }, [watchedDate]);

  const fetchDoctor = async () => {
    try {
      setIsLoading(true);
      const response = await doctorsAPI.getDoctor(doctorId);
      if (response.success) {
        setDoctor(response.data);
      }
    } catch (error) {
      console.error('Error fetching doctor:', error);
      navigate('/patient/doctors');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAvailableSlots = async (date) => {
    try {
      // Generate default time slots for weekdays
      const dayOfWeek = new Date(date).getDay();
      
      if (dayOfWeek >= 1 && dayOfWeek <= 5) { // Monday to Friday
        generateDefaultTimeSlots();
      } else {
        setAvailableSlots([]);
      }
    } catch (error) {
      console.error('Error generating slots:', error);
      setAvailableSlots([]);
    }
  };

  const generateDefaultTimeSlots = () => {
    const slots = [];
    const startHour = 9; // 9 AM
    const endHour = 17; // 5 PM
    
    for (let hour = startHour; hour < endHour; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        slots.push(timeString);
      }
    }

    setAvailableSlots(slots);
  };

  const getAvailableDates = () => {
    const dates = [];
    const today = new Date();
    
    for (let i = 1; i <= 30; i++) { // Next 30 days
      const date = addDays(today, i);
      dates.push({
        value: format(date, 'yyyy-MM-dd'),
        label: format(date, 'MMM dd, yyyy'),
        day: format(date, 'EEEE')
      });
    }
    
    return dates;
  };

  const onSubmit = async (data) => {
    if (!selectedTime) {
      alert('Please select a time slot');
      return;
    }

    setIsSubmitting(true);
    try {
      const appointmentData = {
        doctorId,
        reason: data.reason,
        appointmentDate: data.appointmentDate,
        appointmentTime: selectedTime
      };

      const response = await appointmentsAPI.bookAppointment(appointmentData);
      if (response.success) {
        navigate('/patient/dashboard', { 
          state: { message: 'Appointment booked successfully!' }
        });
      }
    } catch (error) {
      console.error('Error booking appointment:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner size="large" className="min-h-screen" />;
  }

  if (!doctor) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Doctor not found
          </h1>
          <button
            onClick={() => navigate('/patient/doctors')}
            className="btn-primary"
          >
            Back to Doctors
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/patient/doctors')}
            className="flex items-center space-x-2 text-gray-600 hover:text-primary-600 mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Doctors</span>
          </button>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Book Appointment
          </h1>
          <p className="text-gray-600">
            Schedule an appointment with Dr. {doctor.name}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Doctor Info */}
          <div className="lg:col-span-1">
            <div className="card sticky top-8">
              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-primary-600">
                    {doctor.name?.charAt(0)}
                  </span>
                </div>
                <h2 className="text-xl font-semibold text-gray-900 mb-1">
                  Dr. {doctor.name}
                </h2>
                <p className="text-primary-600 font-medium mb-2">
                  {doctor.specialization}
                </p>
                <p className="text-sm text-gray-600">
                  {doctor.clinicName}
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <MapPin className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Clinic</p>
                    <p className="text-sm text-gray-600">{doctor.clinicName}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <User className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Specialization</p>
                    <p className="text-sm text-gray-600">{doctor.specialization}</p>
                  </div>
                </div>

                {doctor.experience > 0 && (
                  <div className="flex items-center space-x-3">
                    <Clock className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Experience</p>
                      <p className="text-sm text-gray-600">{doctor.experience} years</p>
                    </div>
                  </div>
                )}

                {doctor.consultationFee > 0 && (
                  <div className="flex items-center space-x-3">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Consultation Fee</p>
                      <p className="text-sm text-gray-600">${doctor.consultationFee}</p>
                    </div>
                  </div>
                )}

                {doctor.bio && (
                  <div>
                    <p className="text-sm font-medium text-gray-900 mb-1">About</p>
                    <p className="text-sm text-gray-600">{doctor.bio}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Booking Form */}
          <div className="lg:col-span-2">
            <div className="card">
              <h3 className="text-xl font-semibold text-gray-900 mb-6">
                Schedule Your Appointment
              </h3>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Date Selection */}
                <div>
                  <label htmlFor="appointmentDate" className="block text-sm font-medium text-gray-700 mb-2">
                    Select Date
                  </label>
                  <select
                    {...register('appointmentDate', {
                      required: 'Please select a date'
                    })}
                    className={`input-field ${errors.appointmentDate ? 'border-red-300 focus:ring-red-500' : ''}`}
                    onChange={(e) => {
                      setValue('appointmentDate', e.target.value);
                      setSelectedDate(e.target.value);
                      setSelectedTime(''); // Reset time when date changes
                    }}
                  >
                    <option value="">Choose a date</option>
                    {getAvailableDates().map((date) => (
                      <option key={date.value} value={date.value}>
                        {date.label} ({date.day})
                      </option>
                    ))}
                  </select>
                  {errors.appointmentDate && (
                    <p className="mt-1 text-sm text-red-600">{errors.appointmentDate.message}</p>
                  )}
                </div>

                {/* Time Selection */}
                {selectedDate && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Select Time
                    </label>
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                      {availableSlots.map((time) => (
                        <button
                          key={time}
                          type="button"
                          onClick={() => setSelectedTime(time)}
                          className={`p-2 text-sm rounded-lg border transition-colors ${
                            selectedTime === time
                              ? 'bg-primary-600 text-white border-primary-600'
                              : 'bg-white text-gray-700 border-gray-300 hover:border-primary-500'
                          }`}
                        >
                          {time}
                        </button>
                      ))}
                    </div>
                    {availableSlots.length === 0 && (
                      <p className="text-sm text-gray-500 mt-2">
                        No available time slots for the selected date.
                      </p>
                    )}
                  </div>
                )}

                {/* Reason for Visit */}
                <div>
                  <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-2">
                    Reason for Visit
                  </label>
                  <textarea
                    {...register('reason', {
                      required: 'Please provide a reason for your visit',
                      minLength: {
                        value: 10,
                        message: 'Reason must be at least 10 characters'
                      },
                      maxLength: {
                        value: 500,
                        message: 'Reason cannot exceed 500 characters'
                      }
                    })}
                    rows={4}
                    className={`input-field resize-none ${errors.reason ? 'border-red-300 focus:ring-red-500' : ''}`}
                    placeholder="Please describe the reason for your appointment..."
                  />
                  {errors.reason && (
                    <p className="mt-1 text-sm text-red-600">{errors.reason.message}</p>
                  )}
                </div>

                {/* Submit Button */}
                <div className="flex items-center justify-end space-x-4">
                  <button
                    type="button"
                    onClick={() => navigate('/patient/doctors')}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || !selectedTime}
                    className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    {isSubmitting ? (
                      <>
                        <LoadingSpinner size="small" />
                        <span>Booking...</span>
                      </>
                    ) : (
                      <>
                        <Calendar className="w-4 h-4" />
                        <span>Book Appointment</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookAppointment;
