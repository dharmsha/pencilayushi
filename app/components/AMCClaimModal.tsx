'use client';

import { useState } from 'react';
import { X, CreditCard, Calendar, User, Package, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

interface AMCClaimModalProps {
  onClose: () => void;
  products: any[];
}

export default function AMCClaimModal({ onClose, products }: AMCClaimModalProps) {
  const [selectedProduct, setSelectedProduct] = useState('');
  const [claimDetails, setClaimDetails] = useState({
    issue: '',
    description: '',
    requestDate: new Date().toISOString().split('T')[0]
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedProduct) {
      toast.error('Please select a product');
      return;
    }
    
    const product = products.find(p => p.id === selectedProduct);
    
    // Simulate AMC claim submission
    toast.success(`AMC claim submitted for ${product?.productName}`);
    
    // Send SMS notification
    console.log(`SMS to ${product?.mobileNumber}: Your AMC claim for ${product?.productName} has been received.`);
    
    onClose();
  };

  const eligibleProducts = products.filter(p => 
    p.amcStatus === 'active' && 
    new Date(p.amcEndDate || '') > new Date()
  );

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
              <CreditCard className="w-6 h-6" />
              AMC Claim Request
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Product *
              </label>
              <select
                required
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                <option value="">Choose a product</option>
                {eligibleProducts.map(product => (
                  <option key={product.id} value={product.id}>
                    {product.productName} - {product.clientName}
                  </option>
                ))}
              </select>
              
              {selectedProduct && (
                <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                  {(() => {
                    const product = products.find(p => p.id === selectedProduct);
                    return product ? (
                      <>
                        <div className="flex items-center gap-2 mb-2">
                          <User className="w-4 h-4 text-blue-600" />
                          <span className="font-medium">{product.clientName}</span>
                          <span className="text-sm text-gray-600">({product.mobileNumber})</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Package className="w-4 h-4 text-green-600" />
                          <span>{product.productName}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <Calendar className="w-4 h-4 text-purple-600" />
                          <span className="text-sm">AMC valid until: {product.amcEndDate}</span>
                        </div>
                      </>
                    ) : null;
                  })()}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Issue Type *
              </label>
              <select
                required
                value={claimDetails.issue}
                onChange={(e) => setClaimDetails({...claimDetails, issue: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                <option value="">Select issue type</option>
                <option value="repair">Repair Required</option>
                <option value="maintenance">Routine Maintenance</option>
                <option value="replacement">Part Replacement</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                required
                value={claimDetails.description}
                onChange={(e) => setClaimDetails({...claimDetails, description: e.target.value})}
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                placeholder="Describe the issue in detail..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Request Date
              </label>
              <input
                type="date"
                value={claimDetails.requestDate}
                onChange={(e) => setClaimDetails({...claimDetails, requestDate: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </div>

            <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
              <p className="text-sm text-yellow-800">
                📞 A technician will contact you within 24 hours. 
                Please keep the product available for inspection.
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
                className="px-6 py-2 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all flex items-center gap-2"
              >
                <CheckCircle className="w-4 h-4" />
                Submit Claim
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
}