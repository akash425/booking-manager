import React, { useState, useEffect, useRef } from 'react';
import apiClient from '../utils/apiUtils';
import { toast } from 'react-toastify';

interface UpdateStatusButtonProps {
  bookingId: string | number;
  currentStatus: string;
  onStatusUpdated: () => void;
}

// Valid status values matching backend enum
const VALID_STATUSES: string[] = ['pending', 'confirmed', 'cancelled'];

const UpdateStatusButton: React.FC<UpdateStatusButtonProps> = ({
  bookingId,
  currentStatus,
  onStatusUpdated
}) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    if (showDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDropdown]);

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

  const toastSuccessMessage = (message: string) => {
    toast.success(message, {
      position: 'top-right',
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true
    });
  };

  const updateBookingStatus = async (newStatus: string) => {
    // Don't update if status hasn't changed
    if (newStatus === currentStatus) {
      setShowDropdown(false);
      return;
    }

    setIsUpdating(true);
    setShowDropdown(false);
    try {
      await apiClient.patch(`/bookings/${bookingId}`, { status: newStatus });

      toastSuccessMessage('Booking status updated successfully');
      onStatusUpdated();
    } catch (error: any) {
      // Don't show error toast for 401 - redirect is handled by interceptor
      if (error.response?.status !== 401) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to update booking status';
      toastErrorMessage(errorMessage);
      }
    } finally {
      setIsUpdating(false);
    }
  };

  const getStatusDisplayName = (status: string): string => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  // Normalize status to lowercase for comparison
  const normalizedCurrentStatus = currentStatus?.toLowerCase() || '';
  const availableStatuses = VALID_STATUSES.filter(status => status.toLowerCase() !== normalizedCurrentStatus);

  return (
    <div className="relative inline-block" ref={dropdownRef}>
    <button
        onClick={() => setShowDropdown(!showDropdown)}
      disabled={isUpdating}
        className="px-3 py-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-900 hover:bg-indigo-50 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent"
    >
      {isUpdating ? 'Updating...' : 'Update Status'}
    </button>
      
      {showDropdown && !isUpdating && (
        <div className="absolute right-0 mt-1 w-40 bg-white rounded-lg shadow-xl z-50 border border-gray-200 overflow-hidden">
          <div className="py-1 flex flex-col">
            <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide bg-gray-50 border-b border-gray-200">
              Current: {getStatusDisplayName(currentStatus)}
            </div>
            {availableStatuses.length > 0 ? (
              <div className="flex flex-col">
                {availableStatuses.map((status) => (
                  <button
                    key={status}
                    onClick={() => updateBookingStatus(status)}
                    className={`block w-full text-left px-3 py-2.5 text-sm transition-colors focus:outline-none ${
                      status === 'cancelled'
                        ? 'text-red-600 hover:bg-red-50 hover:text-red-700 focus:bg-red-50 focus:text-red-700'
                        : 'text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 focus:bg-indigo-50 focus:text-indigo-700'
                    }`}
                  >
                    {getStatusDisplayName(status)}
                  </button>
                ))}
              </div>
            ) : (
              <div className="px-3 py-2 text-sm text-gray-400 italic">
                No other options
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default UpdateStatusButton;

