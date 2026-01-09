'use client';

import { useState } from 'react';
import { X, PhoneCall, Calendar, User, Clock, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

interface ServiceRequestModalProps {
  onClose: () => void;
  onCall: (phoneNumber: string) => void;
}

export default function ServiceRequestModal({ onClose, onCall }: ServiceRequestModalProps) {
  const [serviceRequest, setServiceRequest] = useState({
    clientName: '',
    mobileNumber: '',
    productName: '',
    issue: '',
    preferredDate: new Date().toISOString().split('T')[0],
    preferredTime: '09:00',
    urgency: 'medium' as 'low' | 'medium' | 'high'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate phone number
    if (!/^\d{10}$/.test(serviceRequest.mobileNumber)) {
      toast.error('Please enter valid 10-digit mobile number');
      return;
    }
    
    // Schedule service call
    toast.success(`Service request scheduled for ${serviceRequest.clientName}`);
    
    // Send confirmation SMS
    console.log(`SMS to ${serviceRequest.mobileNumber}: Service request confirmed for ${serviceRequest.preferredDate} at ${serviceRequest.preferredTime}`);
    
    // Initiate call
    onCall(serviceRequest.mobileNumber);
    
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-white rounded-2xl w-full max-w-md overflow-hidden"
      >
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <PhoneCall className="w-6 h-6" />
              Schedule Service Call
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Client Name *
                </label>
                <input
                  type="text"
                  required
                  value={serviceRequest.clientName}
                  onChange={(e) => setServiceRequest({...serviceRequest, clientName: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="Enter name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={serviceRequest.mobileNumber}
                  onChange={(e) => setServiceRequest({...serviceRequest, mobileNumber: e.target.value.replace(/\D/g, '').slice(0, 10)})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="9876543210"
                  maxLength={10}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={serviceRequest.productName}
                onChange={(e) => setServiceRequest({...serviceRequest, productName: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                placeholder="e.g., Samsung AC 1.5 Ton"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Issue Description *
              </label>
              <textarea
                required
                value={serviceRequest.issue}
                onChange={(e) => setServiceRequest({...serviceRequest, issue: e.target.value})}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                placeholder="Describe the issue..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 inline mr-2" />
                  Preferred Date
                </label>
                <input
                  type="date"
                  value={serviceRequest.preferredDate}
                  onChange={(e) => setServiceRequest({...serviceRequest, preferredDate: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Clock className="w-4 h-4 inline mr-2" />
                  Preferred Time
                </label>
                <select
                  value={serviceRequest.preferredTime}
                  onChange={(e) => setServiceRequest({...serviceRequest, preferredTime: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                >
                  <option value="09:00">09:00 AM</option>
                  <option value="10:00">10:00 AM</option>
                  <option value="11:00">11:00 AM</option>
                  <option value="12:00">12:00 PM</option>
                  <option value="14:00">02:00 PM</option>
                  <option value="15:00">03:00 PM</option>
                  <option value="16:00">04:00 PM</option>
                  <option value="17:00">05:00 PM</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Urgency Level
              </label>
              <div className="flex gap-4">
                {[
                  { value: 'low', label: 'Low', color: 'bg-green-100 text-green-800' },
                  { value: 'medium', label: 'Medium', color: 'bg-yellow-100 text-yellow-800' },
                  { value: 'high', label: 'High', color: 'bg-red-100 text-red-800' }
                ].map((urgency) => (
                  <label key={urgency.value} className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      name="urgency"
                      value={urgency.value}
                      checked={serviceRequest.urgency === urgency.value}
                      onChange={(e) => setServiceRequest({...serviceRequest, urgency: e.target.value as any})}
                      className="sr-only"
                    />
                    <span className={`px-4 py-2 rounded-lg ${urgency.color} ${serviceRequest.urgency === urgency.value ? 'ring-2 ring-offset-2 ring-blue-500' : ''}`}>
                      {urgency.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <p className="text-sm text-blue-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                Our technician will call you 30 minutes before arrival.
              </p>
            </div>

            <div className="flex justify-end gap-4 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all flex items-center gap-2"
              >
                <PhoneCall className="w-4 h-4" />
                Schedule & Call
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
}