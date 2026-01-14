'use client';

import { useState, useEffect } from 'react';
import { X, Calendar, Package, User, Shield, CreditCard, CheckCircle, Download, Eye } from 'lucide-react';
import { motion } from 'framer-motion';
import { PDFDownloadLink } from '@react-pdf/renderer';
import { ProductInvoicePDF } from './ProductInvoicePDF';

interface ProductFormProps {
  onClose: () => void;
  onSubmit: (productData: any) => void;
  verifiedNumbers: string[];
}

export default function ProductForm({ onClose, onSubmit, verifiedNumbers }: ProductFormProps) {
  const [formData, setFormData] = useState({
    clientName: '',
    mobileNumber: '',
    productName: '',
    category: '',
    serialNumber: '',
    purchaseDate: new Date().toISOString().split('T')[0],
    warrantyMonths: 12,
    guaranteeMonths: 6,
    price: 0,
    amcStatus: 'not-purchased' as 'active' | 'expired' | 'not-purchased',
    amcEndDate: ''
  });

  const [warrantyEndDate, setWarrantyEndDate] = useState('');
  const [guaranteeEndDate, setGuaranteeEndDate] = useState('');
  const [generatingPDF, setGeneratingPDF] = useState(false);
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    calculateDates();
  }, [formData.purchaseDate, formData.warrantyMonths, formData.guaranteeMonths]);

  const calculateDates = () => {
    const purchaseDate = new Date(formData.purchaseDate);
    
    const warrantyEnd = new Date(purchaseDate);
    warrantyEnd.setMonth(warrantyEnd.getMonth() + formData.warrantyMonths);
    setWarrantyEndDate(warrantyEnd.toISOString().split('T')[0]);
    
    const guaranteeEnd = new Date(purchaseDate);
    guaranteeEnd.setMonth(guaranteeEnd.getMonth() + formData.guaranteeMonths);
    setGuaranteeEndDate(guaranteeEnd.toISOString().split('T')[0]);
  };

  const generateInvoiceNumber = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `INV-${year}${month}${day}-${random}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const invoiceNum = generateInvoiceNumber();
    setInvoiceNumber(invoiceNum);
    
    const productData = {
      ...formData,
      warrantyEndDate,
      guaranteeEndDate,
      status: 'active' as const,
      serviceHistory: [],
      invoiceNumber: invoiceNum
    };
    
    onSubmit(productData);
    setGeneratingPDF(true);
  };

  const categories = [
    'Air Conditioner',
    'Refrigerator',
    'Washing Machine',
    'Television',
    'Microwave',
    'Water Purifier',
    'Other'
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        className="bg-white rounded-2xl w-full max-w-2xl my-8"
      >
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <Package className="w-6 h-6" />
              Add New Product
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Client Information */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-semibold text-blue-800 mb-4 flex items-center gap-2">
                <User className="w-5 h-5" />
                Client Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Client Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.clientName}
                    onChange={(e) => setFormData({...formData, clientName: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder="Enter client name"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mobile Number *
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      required
                      value={formData.mobileNumber}
                      onChange={(e) => setFormData({...formData, mobileNumber: e.target.value.replace(/\D/g, '').slice(0, 10)})}
                      className="w-full pl-12 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      placeholder="9876543210"
                      maxLength={10}
                    />
                    <div className="absolute left-3 top-1/2 transform -translate-y-1/2 flex items-center gap-2">
                      <span className="text-gray-500">+91</span>
                    </div>
                    {verifiedNumbers.includes(formData.mobileNumber) && (
                      <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Product Information */}
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-semibold text-green-800 mb-4 flex items-center gap-2">
                <Package className="w-5 h-5" />
                Product Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.productName}
                    onChange={(e) => setFormData({...formData, productName: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder="e.g., Samsung AC 1.5 Ton"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category *
                  </label>
                  <select
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  >
                    <option value="">Select Category</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Serial Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.serialNumber}
                    onChange={(e) => setFormData({...formData, serialNumber: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder="e.g., SN-AC-2024-001"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Purchase Price (₹)
                  </label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: parseFloat(e.target.value) || 0})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder="0"
                  />
                </div>
              </div>
            </div>

            {/* Warranty & Guarantee */}
            <div className="bg-purple-50 p-4 rounded-lg">
              <h3 className="font-semibold text-purple-800 mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Warranty & Guarantee Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Calendar className="w-4 h-4 inline mr-2" />
                    Purchase Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.purchaseDate}
                    onChange={(e) => setFormData({...formData, purchaseDate: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Warranty Period (Months) *
                  </label>
                  <select
                    required
                    value={formData.warrantyMonths}
                    onChange={(e) => setFormData({...formData, warrantyMonths: parseInt(e.target.value)})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  >
                    <option value="6">6 Months</option>
                    <option value="12">1 Year</option>
                    <option value="24">2 Years</option>
                    <option value="36">3 Years</option>
                    <option value="60">5 Years</option>
                  </select>
                  <p className="text-sm text-gray-500 mt-1">
                    Ends: {warrantyEndDate}
                  </p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Guarantee Period (Months)
                  </label>
                  <select
                    value={formData.guaranteeMonths}
                    onChange={(e) => setFormData({...formData, guaranteeMonths: parseInt(e.target.value)})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  >
                    <option value="0">No Guarantee</option>
                    <option value="3">3 Months</option>
                    <option value="6">6 Months</option>
                    <option value="12">1 Year</option>
                  </select>
                  <p className="text-sm text-gray-500 mt-1">
                    Ends: {guaranteeEndDate}
                  </p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <CreditCard className="w-4 h-4 inline mr-2" />
                    AMC Status
                  </label>
                  <select
                    value={formData.amcStatus}
                    onChange={(e) => setFormData({...formData, amcStatus: e.target.value as any})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  >
                    <option value="not-purchased">Not Purchased</option>
                    <option value="active">Active</option>
                    <option value="expired">Expired</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end gap-4 pt-6 border-t">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              
              {generatingPDF && invoiceNumber ? (
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowPreview(true)}
                    className="px-6 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all flex items-center gap-2"
                  >
                    <Eye className="w-4 h-4" />
                    Preview PDF
                  </button>
                  
                  <PDFDownloadLink
                    document={<ProductInvoicePDF productData={{
                      ...formData,
                      warrantyEndDate,
                      guaranteeEndDate
                    }} invoiceNumber={invoiceNumber} />}
                    fileName={`warranty-${invoiceNumber}.pdf`}
                    className="px-6 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Download PDF
                  </PDFDownloadLink>
                </div>
              ) : (
                <button
                  type="submit"
                  className="px-6 py-2 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all flex items-center gap-2"
                >
                  <Package className="w-4 h-4" />
                  Register Product
                </button>
              )}
            </div>
          </form>
        </div>
      </motion.div>

      {/* PDF Preview Modal (Simple version) */}
      {showPreview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-xl w-full max-w-4xl h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-6 border-b">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Warranty Certificate Preview</h2>
                <p className="text-sm text-gray-500 mt-1">Invoice: {invoiceNumber}</p>
              </div>
              <button
                onClick={() => setShowPreview(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="flex-1">
              <iframe 
                src={`/api/generate-pdf?data=${encodeURIComponent(JSON.stringify({
                  ...formData,
                  warrantyEndDate,
                  guaranteeEndDate,
                  invoiceNumber
                }))}`}
                className="w-full h-full"
                title="PDF Preview"
              />
              <div className="p-4 text-center text-gray-500">
                Note: For full PDF preview, click "Download PDF" button
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}