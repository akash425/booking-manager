import React, { useState, useEffect, useCallback } from 'react';
import apiClient from '../utils/apiUtils';
import { toast } from 'react-toastify';
import Spinner from '../components/Spinner';
import UpdateStatusButton from '../components/UpdateStatusButton';

interface Booking {
  _id: string;
  customerName: string;
  date: string;
  time: string;
  status: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

const BookingListPage: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const toastErrorMessage = (message: string) => {
    toast.error(message, {
      position: 'top-right',
      autoClose: 5000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true
    });
  };

  const fetchBookings = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await apiClient.get('/bookings');
      setBookings(response.data || []);
    } catch (error: any) {
      // Don't show error toast for 401 - redirect is handled by interceptor
      if (error.response?.status !== 401) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch bookings';
      toastErrorMessage(errorMessage);
      }
      setBookings([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const updateBookingStatus = () => {
    fetchBookings();
  };

  const handleDeleteBooking = async (bookingId: string, customerName: string) => {
    if (!window.confirm(`Are you sure you want to delete the booking for ${customerName}? This action cannot be undone.`)) {
      return;
    }

    try {
      await apiClient.delete(`/bookings/${bookingId}`);
      toast.success('Booking deleted successfully', {
        position: 'top-right',
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true
      });
      fetchBookings();
    } catch (error: any) {
      if (error.response?.status !== 401) {
        const errorMessage = error.response?.data?.message || error.message || 'Failed to delete booking';
        toastErrorMessage(errorMessage);
      }
    }
  };

  const renderBookingRow = (booking: Booking) => {
    // Format date from ISO string to readable format
    const formattedDate = booking.date ? new Date(booking.date).toLocaleDateString() : '-';
    
    return (
      <tr key={booking._id} className="bg-white border-b hover:bg-gray-50">
        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
          {booking._id.substring(booking._id.length - 8)}
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
          {booking.customerName}
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
          {formattedDate}
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
          {booking.time}
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
          <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
            {booking.status}
          </span>
        </td>
        <td className="px-6 py-4 text-sm text-gray-500">
          {booking.notes || '-'}
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
          <div className="flex items-center gap-2">
            <UpdateStatusButton
              bookingId={booking._id}
              currentStatus={booking.status}
              onStatusUpdated={updateBookingStatus}
            />
            <button
              onClick={() => handleDeleteBooking(booking._id, booking.customerName)}
              className="px-3 py-1.5 text-sm font-medium text-red-600 hover:text-red-900 hover:bg-red-50 rounded-md transition-colors"
              title="Delete booking"
            >
              Delete
            </button>
          </div>
        </td>
      </tr>
    );
  };

  const renderMobileBookingCard = (booking: Booking) => {
    // Format date from ISO string to readable format
    const formattedDate = booking.date ? new Date(booking.date).toLocaleDateString() : '-';
    
    return (
      <div key={booking._id} className="bg-white border rounded-lg p-4 mb-4 shadow-sm">
        <div className="space-y-2">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-900">ID: {booking._id.substring(booking._id.length - 8)}</p>
              <p className="text-sm text-gray-600">{booking.customerName}</p>
            </div>
            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
              {booking.status}
            </span>
          </div>
          <div className="text-sm text-gray-500">
            <p>Date: {formattedDate}</p>
            <p>Time: {booking.time}</p>
          </div>
          {booking.notes && (
            <div className="text-sm text-gray-500">
              <p className="font-medium">Notes:</p>
              <p>{booking.notes}</p>
            </div>
          )}
          <div className="pt-2 flex items-center gap-2">
            <UpdateStatusButton
              bookingId={booking._id}
              currentStatus={booking.status}
              onStatusUpdated={updateBookingStatus}
            />
            <button
              onClick={() => handleDeleteBooking(booking._id, booking.customerName)}
              className="px-3 py-1.5 text-sm font-medium text-red-600 hover:text-red-900 hover:bg-red-50 rounded-md transition-colors"
              title="Delete booking"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Booking List</h1>
        
        {isLoading ? (
          <div className="bg-white shadow rounded-lg">
            <Spinner />
          </div>
        ) : bookings.length === 0 ? (
          <div className="bg-white shadow rounded-lg p-6">
            <p className="text-center text-gray-600">No bookings found</p>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block bg-white shadow rounded-lg">
              <div>
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Booking ID
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Customer Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Time
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Notes
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {bookings.map(renderBookingRow)}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden">
              {bookings.map(renderMobileBookingCard)}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default BookingListPage;
