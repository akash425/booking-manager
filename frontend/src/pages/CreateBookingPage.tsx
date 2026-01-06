import React from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import apiClient from '../utils/apiUtils';
import { toast } from 'react-toastify';

interface CreateBookingFormData {
  customerName: string;
  bookingDate: string;
  bookingTime: string;
  notes?: string;
}

const CreateBookingPage: React.FC = () => {
  const navigate = useNavigate();
  const createBookingForm = useForm<CreateBookingFormData>({
    defaultValues: {
      customerName: '',
      bookingDate: '',
      bookingTime: '',
      notes: ''
    }
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = createBookingForm;

  const toastSuccess = (message: string) => {
    toast.success(message, {
      position: 'top-right',
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true
    });
  };

  const toastError = (message: string) => {
    toast.error(message, {
      position: 'top-right',
      autoClose: 5000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true
    });
  };

  const validateRequiredFields = (data: CreateBookingFormData): boolean => {
    if (!data.customerName || data.customerName.trim() === '') {
      toastError('Customer name is required');
      return false;
    }
    if (!data.bookingDate) {
      toastError('Booking date is required');
      return false;
    }
    if (!data.bookingTime) {
      toastError('Booking time is required');
      return false;
    }
    return true;
  };

  const handleFormSubmit = async (data: CreateBookingFormData) => {
    if (!validateRequiredFields(data)) {
      return;
    }

    try {
      const bookingData = {
        customerName: data.customerName.trim(),
        date: data.bookingDate,
        time: data.bookingTime,
        notes: data.notes?.trim() || undefined
      };

      await apiClient.post('/bookings', bookingData);

      toastSuccess('Booking created successfully');
      navigate('/bookings');
    } catch (error: any) {
      // Don't show error toast for 401 - redirect is handled by interceptor
      if (error.response?.status !== 401) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to create booking. Please try again.';
      toastError(errorMessage);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Create Booking</h1>
        <div className="bg-white shadow rounded-lg p-6 sm:p-8">
          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-1">
              {/* Customer Name */}
              <div>
                <label htmlFor="customerName" className="block text-sm font-medium text-gray-700 mb-2">
                  Customer Name <span className="text-red-500">*</span>
                </label>
                <input
                  {...register('customerName', {
                    required: 'Customer name is required',
                    validate: (value) => value.trim() !== '' || 'Customer name cannot be empty'
                  })}
                  id="customerName"
                  name="customerName"
                  type="text"
                  className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm ${
                    errors.customerName ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="Enter customer name"
                />
                {errors.customerName && (
                  <p className="mt-1 text-sm text-red-600">{errors.customerName.message}</p>
                )}
              </div>

              {/* Booking Date */}
              <div>
                <label htmlFor="bookingDate" className="block text-sm font-medium text-gray-700 mb-2">
                  Booking Date <span className="text-red-500">*</span>
                </label>
                <input
                  {...register('bookingDate', {
                    required: 'Booking date is required'
                  })}
                  id="bookingDate"
                  name="bookingDate"
                  type="date"
                  className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm ${
                    errors.bookingDate ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.bookingDate && (
                  <p className="mt-1 text-sm text-red-600">{errors.bookingDate.message}</p>
                )}
              </div>

              {/* Booking Time */}
              <div>
                <label htmlFor="bookingTime" className="block text-sm font-medium text-gray-700 mb-2">
                  Booking Time <span className="text-red-500">*</span>
                </label>
                <input
                  {...register('bookingTime', {
                    required: 'Booking time is required'
                  })}
                  id="bookingTime"
                  name="bookingTime"
                  type="time"
                  className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm ${
                    errors.bookingTime ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.bookingTime && (
                  <p className="mt-1 text-sm text-red-600">{errors.bookingTime.message}</p>
                )}
              </div>

              {/* Notes */}
              <div>
                <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
                  Notes
                </label>
                <textarea
                  {...register('notes')}
                  id="notes"
                  name="notes"
                  rows={4}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  placeholder="Enter any additional notes (optional)"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-4 pt-4">
              <button
                type="button"
                onClick={() => navigate('/bookings')}
                className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Creating...' : 'Create Booking'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateBookingPage;


