'use client';

import { useState, useEffect } from 'react';
import { 
  Phone, Package, Shield, Clock, Download, PhoneCall, Calendar, 
  Filter, Search, CheckCircle, AlertCircle, QrCode, Share2, Bell, 
  CreditCard, Plus, Eye, Edit, Trash2, X, Mail, MessageSquare, Users
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';
import { jsPDF } from 'jspdf';
import ServiceRequestModal from '@/app/components/ServiceRequestModal';
import ProductForm from '@/app/components/ProductForm';
import PhoneVerificationModal from '@/app/components/PhoneVerificationModal';
import AMCClaimModal from '@/app/components/AMCClaimModal';
// Import Firebase
import { db } from '@/app/firebase/firebase';
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc, Timestamp } from 'firebase/firestore';

// Types
interface Product {
  id: string;
  clientName: string;
  mobileNumber: string;
  productName: string;
  category: string;
  serialNumber: string;
  purchaseDate: string;
  warrantyMonths: number;
  warrantyEndDate: string;
  guaranteeMonths: number;
  guaranteeEndDate: string;
  amcStatus: 'active' | 'expired' | 'not-purchased';
  amcEndDate?: string;
  serviceHistory: ServiceRecord[];
  status: 'active' | 'expired' | 'servicing';
  price: number;
  createdAt: Date;
}

interface ServiceRecord {
  id: string;
  date: string;
  type: string;
  description: string;
  technician: string;
  status: 'completed' | 'pending' | 'in-progress';
  cost: number;
}

export default function ProductsDashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showPhoneModal, setShowPhoneModal] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);
  const [showAMCModal, setShowAMCModal] = useState(false);
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [verifiedNumbers, setVerifiedNumbers] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Load products from Firebase
  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'products'));
      const productsData: Product[] = [];
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        const product: Product = {
          id: doc.id,
          clientName: data.clientName || '',
          mobileNumber: cleanPhoneNumber(data.mobileNumber || ''),
          productName: data.productName || '',
          category: data.category || 'Other',
          serialNumber: data.serialNumber || `SN-${Date.now()}`,
          purchaseDate: data.purchaseDate || new Date().toISOString().split('T')[0],
          warrantyMonths: data.warrantyMonths || 12,
          warrantyEndDate: data.warrantyEndDate || new Date().toISOString().split('T')[0],
          guaranteeMonths: data.guaranteeMonths || 0,
          guaranteeEndDate: data.guaranteeEndDate || new Date().toISOString().split('T')[0],
          amcStatus: data.amcStatus || 'not-purchased',
          amcEndDate: data.amcEndDate || '',
          serviceHistory: data.serviceHistory || [],
          status: data.status || 'active',
          price: data.price || 0,
          createdAt: data.createdAt?.toDate() || new Date(),
        };
        productsData.push(product);
      });
      
      // Sort by creation date (newest first)
      productsData.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      setProducts(productsData);
      
    } catch (error) {
      console.error('Error loading products:', error);
      toast.error('Failed to load products. Check console for details.');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  // Clean phone number (remove all non-digits)
  const cleanPhoneNumber = (phone: string): string => {
    return phone.replace(/\D/g, '');
  };

  // Stats
  const stats = {
    totalProducts: products.length,
    activeWarranty: products.filter(p => {
      if (!p.warrantyEndDate) return false;
      try {
        return new Date(p.warrantyEndDate) > new Date();
      } catch {
        return false;
      }
    }).length,
    expiringSoon: products.filter(p => {
      if (!p.warrantyEndDate) return false;
      try {
        const daysLeft = Math.ceil((new Date(p.warrantyEndDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
        return daysLeft <= 30 && daysLeft > 0;
      } catch {
        return false;
      }
    }).length,
    pendingService: products.filter(p => p.status === 'servicing').length,
    amcActive: products.filter(p => p.amcStatus === 'active').length,
    totalRevenue: products.reduce((sum, p) => sum + (p.price || 0), 0)
  };

  // Categories
  const categories = ['all', ...Array.from(new Set(products.map(p => p.category || 'Other').filter(Boolean)))];

  // Filter products
  const filteredProducts = products.filter(product => {
    const searchTermLower = searchTerm.toLowerCase();
    const mobileNumber = cleanPhoneNumber(product.mobileNumber || '');
    const searchTermClean = cleanPhoneNumber(searchTerm);
    
    const matchesSearch = 
      product.clientName?.toLowerCase().includes(searchTermLower) ||
      mobileNumber.includes(searchTermClean) ||
      product.productName?.toLowerCase().includes(searchTermLower) ||
      product.serialNumber?.toLowerCase().includes(searchTermLower);
    
    const matchesCategory = filterCategory === 'all' || product.category === filterCategory;
    const matchesStatus = filterStatus === 'all' || product.status === filterStatus;
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Handle phone verification
  const handlePhoneVerification = (phoneNumber: string) => {
    setVerifiedNumbers(prev => [...prev, phoneNumber]);
    toast.success(`Mobile number ${phoneNumber} verified successfully!`);
    setShowPhoneModal(false);
  };

  // Add new product
  const handleAddProduct = async (productData: Omit<Product, 'id' | 'serviceHistory' | 'createdAt'>) => {
    try {
      // Clean the mobile number before saving
      const cleanedData = {
        ...productData,
        mobileNumber: cleanPhoneNumber(productData.mobileNumber),
        serviceHistory: [],
        createdAt: Timestamp.now()
      };
      
      const docRef = await addDoc(collection(db, 'products'), cleanedData);
      
      const newProduct: Product = {
        ...cleanedData,
        id: docRef.id,
        createdAt: new Date()
      };
      
      setProducts(prev => [newProduct, ...prev]);
      setShowProductForm(false);
      
      // Send notification
      sendCustomerNotification(
        cleanedData.mobileNumber,
        cleanedData.clientName,
        cleanedData.productName,
        cleanedData.warrantyEndDate
      );
      
      toast.success(`Product added for ${cleanedData.clientName}!`);
      
    } catch (error) {
      console.error('Error adding product:', error);
      toast.error('Failed to add product');
    }
  };

  // Send customer notification
  const sendCustomerNotification = (mobileNumber: string, clientName: string, productName: string, warrantyDate: string) => {
    const message = `Dear ${clientName}, your ${productName} has been successfully registered. Warranty valid until ${warrantyDate}. Thank you for choosing us!`;
    
    console.log(`📱 SMS would be sent to ${mobileNumber}: ${message}`);
    console.log(`📧 Email would be sent to ${clientName}: ${message}`);
    
    toast.success(`Notifications sent to ${clientName}`, {
      icon: '📨',
      duration: 4000
    });
  };

  // Generate warranty PDF
  const generateWarrantyPDF = (product: Product) => {
    const doc = new jsPDF();
    
    // Add header
    doc.setFontSize(20);
    doc.setTextColor(40, 40, 40);
    doc.text('OFFICIAL WARRANTY CERTIFICATE', 105, 20, { align: 'center' });
    
    // Add company info
    doc.setFontSize(10);
    doc.text('Product Warranty Solutions', 105, 30, { align: 'center' });
    doc.text('Certificate ID: ' + product.serialNumber, 105, 35, { align: 'center' });
    
    // Add details
    doc.setFontSize(12);
    doc.text(`Product: ${product.productName || 'N/A'}`, 20, 50);
    doc.text(`Serial No: ${product.serialNumber || 'N/A'}`, 20, 60);
    doc.text(`Client: ${product.clientName || 'N/A'}`, 20, 70);
    doc.text(`Mobile: +91 ${product.mobileNumber || 'N/A'}`, 20, 80);
    doc.text(`Purchase Date: ${product.purchaseDate || 'N/A'}`, 20, 90);
    doc.text(`Warranty Until: ${product.warrantyEndDate || 'N/A'}`, 20, 100);
    doc.text(`Guarantee Until: ${product.guaranteeEndDate || 'N/A'}`, 20, 110);
    doc.text(`Price: ₹${product.price?.toLocaleString() || '0'}`, 20, 120);
    
    // Add terms
    doc.setFontSize(10);
    doc.text('Terms & Conditions:', 20, 140);
    doc.text('1. Warranty covers manufacturing defects only.', 25, 150);
    doc.text('2. Proof of purchase required for all claims.', 25, 160);
    doc.text('3. Regular maintenance is recommended.', 25, 170);
    doc.text('4. Warranty becomes void if product is misused.', 25, 180);
    
    // Add footer
    doc.setFontSize(8);
    doc.text('Generated on: ' + new Date().toLocaleDateString(), 20, 270);
    doc.text('Official Stamp', 180, 270, { align: 'right' });
    
    doc.save(`Warranty-${product.serialNumber}.pdf`);
    toast.success('Warranty PDF downloaded!');
  };

  // Send SMS notification
  const sendSMS = (phoneNumber: string, message: string) => {
    console.log(`SMS to ${phoneNumber}: ${message}`);
    toast.success(`SMS sent to ${phoneNumber}`);
  };

  // Initiate service call
  const handleServiceCall = (phoneNumber: string) => {
    if (!phoneNumber) {
      toast.error('Phone number not available');
      return;
    }
    window.open(`tel:${phoneNumber}`, '_blank');
    toast.success(`Calling ${phoneNumber}...`);
  };

  // Delete product
  const handleDeleteProduct = async (productId: string) => {
    if (window.confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
      try {
        await deleteDoc(doc(db, 'products', productId));
        setProducts(prev => prev.filter(p => p.id !== productId));
        toast.success('Product deleted successfully');
      } catch (error) {
        console.error('Error deleting product:', error);
        toast.error('Failed to delete product');
      }
    }
  };

  // Quick actions
  const quickActions = [
    { 
      icon: <Package className="w-6 h-6" />, 
      label: 'Add Product', 
      color: 'from-blue-500 to-blue-600',
      action: () => setShowProductForm(true)
    },
    { 
      icon: <PhoneCall className="w-6 h-6" />, 
      label: 'Service Call', 
      color: 'from-green-500 to-green-600',
      action: () => window.open('tel:+919334461083', '_blank')
    },
    { 
      icon: <MessageSquare className="w-6 h-6" />, 
      label: 'Send SMS', 
      color: 'from-purple-500 to-purple-600',
      action: () => {
        const defaultNumber = '9334461083';
        const message = encodeURIComponent('Hello! This is regarding your product service.');
        window.open(`https://wa.me/91${defaultNumber}?text=${message}`, '_blank');
      }
    },
    { 
      icon: <Download className="w-6 h-6" />, 
      label: 'Reports', 
      color: 'from-orange-500 to-orange-600',
      action: () => generateMonthlyReport()
    }
  ];

  // Generate monthly report
  const generateMonthlyReport = () => {
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text('Monthly Product Management Report', 105, 20, { align: 'center' });
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 105, 28, { align: 'center' });
    
    doc.setFontSize(12);
    doc.text(`Total Products: ${stats.totalProducts}`, 20, 50);
    doc.text(`Active Warranties: ${stats.activeWarranty}`, 20, 60);
    doc.text(`Expiring Soon (≤30 days): ${stats.expiringSoon}`, 20, 70);
    doc.text(`Pending Service: ${stats.pendingService}`, 20, 80);
    doc.text(`AMC Active: ${stats.amcActive}`, 20, 90);
    doc.text(`Total Revenue: ₹${stats.totalRevenue.toLocaleString()}`, 20, 100);
    
    // Top products table
    let yPos = 120;
    doc.text('Recent Products (Last 10):', 20, yPos);
    yPos += 10;
    
    filteredProducts.slice(0, 10).forEach((prod, idx) => {
      const line = `${idx + 1}. ${prod.productName || 'Unnamed'} - ${prod.clientName || 'Unknown'} (${prod.mobileNumber})`;
      if (yPos < 280) {
        doc.text(line, 25, yPos);
        yPos += 7;
      }
    });
    
    doc.save(`Product-Report-${new Date().toLocaleDateString('en-IN')}.pdf`);
    toast.success('Monthly report downloaded!');
  };

  // Generate QR code for product
  const generateQRCode = (product: Product) => {
    const qrData = {
      product: product.productName || 'N/A',
      serial: product.serialNumber || 'N/A',
      client: product.clientName || 'N/A',
      phone: product.mobileNumber || 'N/A',
      warranty: product.warrantyEndDate || 'N/A',
      amc: product.amcStatus || 'N/A'
    };
    
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(JSON.stringify(qrData))}`;
    
    // Open QR in new window
    const newWindow = window.open(qrUrl, '_blank');
    if (newWindow) {
      newWindow.document.title = `QR Code - ${product.serialNumber}`;
    }
    
    toast.success(`QR Code generated for ${product.serialNumber || 'product'}`);
  };

  // Share product details
  const shareProduct = async (product: Product) => {
    const shareData = {
      title: `Product Details: ${product.productName}`,
      text: `Product: ${product.productName}\nClient: ${product.clientName}\nSerial: ${product.serialNumber}\nWarranty: ${product.warrantyEndDate}\nContact: ${product.mobileNumber}`,
      url: window.location.href
    };
    
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        toast.success('Product shared successfully!');
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      navigator.clipboard.writeText(shareData.text);
      toast.success('Product details copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-500 mx-auto"></div>
          <p className="mt-6 text-lg text-gray-700 font-medium">Loading Dashboard...</p>
          <p className="text-gray-500">Fetching your products</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 md:p-6">
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1f2937',
            color: '#fff',
            borderRadius: '12px',
            padding: '16px 20px',
            fontSize: '14px'
          },
        }}
      />

      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-800">Product Management Dashboard</h1>
            <p className="text-gray-600 mt-2">Admin Panel - Manage all client products and services</p>
          </div>
          
          <div className="flex flex-wrap gap-3">
            <button 
              onClick={() => setShowPhoneModal(true)}
              className="px-5 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg flex items-center gap-2 hover:from-blue-600 hover:to-blue-700 transition-all shadow-md hover:shadow-lg"
            >
              <Phone className="w-4 h-4" />
              Verify Number
            </button>
            
            <button 
              onClick={() => setShowProductForm(true)}
              className="px-5 py-2.5 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg flex items-center gap-2 hover:from-green-600 hover:to-green-700 transition-all shadow-md hover:shadow-lg"
            >
              <Plus className="w-4 h-4" />
              Add Product
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 mt-8">
          {[
            { label: 'Total Products', value: stats.totalProducts, icon: <Package className="w-5 h-5" />, color: 'bg-gradient-to-br from-blue-500 to-blue-600', textColor: 'text-blue-600' },
            { label: 'Active Warranty', value: stats.activeWarranty, icon: <Shield className="w-5 h-5" />, color: 'bg-gradient-to-br from-green-500 to-green-600', textColor: 'text-green-600' },
            { label: 'Expiring Soon', value: stats.expiringSoon, icon: <AlertCircle className="w-5 h-5" />, color: 'bg-gradient-to-br from-orange-500 to-orange-600', textColor: 'text-orange-600' },
            { label: 'Pending Service', value: stats.pendingService, icon: <Clock className="w-5 h-5" />, color: 'bg-gradient-to-br from-red-500 to-red-600', textColor: 'text-red-600' },
            { label: 'AMC Active', value: stats.amcActive, icon: <CheckCircle className="w-5 h-5" />, color: 'bg-gradient-to-br from-purple-500 to-purple-600', textColor: 'text-purple-600' },
            { label: 'Total Revenue', value: `₹${stats.totalRevenue.toLocaleString()}`, icon: <CreditCard className="w-5 h-5" />, color: 'bg-gradient-to-br from-indigo-500 to-indigo-600', textColor: 'text-indigo-600' }
          ].map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-white rounded-xl p-5 shadow-lg border border-gray-200 hover:shadow-xl transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                  <p className="text-sm text-gray-600 mt-1">{stat.label}</p>
                </div>
                <div className={`p-3 rounded-xl ${stat.color} text-white shadow-md`}>
                  {stat.icon}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-5">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickActions.map((action, idx) => (
            <motion.button
              key={idx}
              whileHover={{ scale: 1.03, y: -3 }}
              whileTap={{ scale: 0.98 }}
              onClick={action.action}
              className={`bg-gradient-to-r ${action.color} text-white p-5 rounded-xl shadow-lg flex flex-col items-center justify-center gap-3 hover:shadow-xl transition-all`}
            >
              {action.icon}
              <span className="font-medium text-sm md:text-base">{action.label}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-xl p-5 mb-8 shadow border border-gray-200">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search by client name, mobile, product, serial number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              />
            </div>
          </div>
          
          <div className="flex gap-3">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white min-w-[150px]"
            >
              <option value="all">All Categories</option>
              {categories.filter(c => c !== 'all').map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white min-w-[150px]"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="expired">Expired</option>
              <option value="servicing">Servicing</option>
            </select>
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden mb-8">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gradient-to-r from-gray-50 to-blue-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Product Details
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Client Info
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Warranty Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  AMC Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredProducts.map((product) => {
                let warrantyDaysLeft = 0;
                let isWarrantyExpiring = false;
                
                if (product.warrantyEndDate) {
                  try {
                    warrantyDaysLeft = Math.ceil((new Date(product.warrantyEndDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
                    isWarrantyExpiring = warrantyDaysLeft <= 30 && warrantyDaysLeft > 0;
                  } catch {
                    warrantyDaysLeft = 0;
                  }
                }
                
                const isGuaranteeActive = product.guaranteeEndDate && new Date(product.guaranteeEndDate) > new Date();
                
                return (
                  <tr key={product.id} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-6 py-5">
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">{product.productName || 'Unnamed Product'}</p>
                        <p className="text-xs text-gray-600 mt-1">{product.category || 'Other'}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">SN: {product.serialNumber || 'N/A'}</span>
                          <span className="text-xs font-medium text-blue-600">₹{product.price?.toLocaleString() || '0'}</span>
                        </div>
                      </div>
                    </td>
                    
                    <td className="px-6 py-5">
                      <div>
                        <p className="font-medium text-gray-900 text-sm">{product.clientName || 'Unknown Client'}</p>
                        <div className="flex items-center gap-1.5 mt-2">
                          <div className="p-1 bg-blue-50 rounded-lg">
                            <Phone className="w-3.5 h-3.5 text-blue-500" />
                          </div>
                          <span className="text-sm text-gray-700 font-medium">+91 {product.mobileNumber || 'N/A'}</span>
                          <CheckCircle className="w-4 h-4 text-green-500 ml-1" />
                        </div>
                        <p className="text-xs text-gray-500 mt-2">Purchased: {product.purchaseDate || 'N/A'}</p>
                      </div>
                    </td>
                    
                    <td className="px-6 py-5">
                      <div className="flex flex-col gap-2">
                        <div className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium ${
                          warrantyDaysLeft > 0 ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-red-100 text-red-800 border border-red-200'
                        }`}>
                          <Shield className="w-3 h-3 mr-1.5" />
                          {warrantyDaysLeft > 0 ? `${warrantyDaysLeft} days left` : 'Expired'}
                        </div>
                        {isWarrantyExpiring && (
                          <div className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">
                            <AlertCircle className="w-3 h-3 mr-1.5" />
                            Expiring soon
                          </div>
                        )}
                        <div className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium ${
                          isGuaranteeActive ? 'bg-blue-100 text-blue-800 border border-blue-200' : 'bg-gray-100 text-gray-800 border border-gray-200'
                        }`}>
                          <Calendar className="w-3 h-3 mr-1.5" />
                          Guarantee: {product.guaranteeEndDate || 'N/A'}
                        </div>
                      </div>
                    </td>
                    
                    <td className="px-6 py-5">
                      <div className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium ${
                        product.amcStatus === 'active' ? 'bg-purple-100 text-purple-800 border border-purple-200' :
                        product.amcStatus === 'expired' ? 'bg-gray-100 text-gray-800 border border-gray-200' :
                        'bg-yellow-100 text-yellow-800 border border-yellow-200'
                      }`}>
                        <CreditCard className="w-3 h-3 mr-1.5" />
                        {product.amcStatus === 'active' ? `Active (${product.amcEndDate || 'N/A'})` : 
                         product.amcStatus === 'expired' ? 'Expired' : 'Not Purchased'}
                      </div>
                      {product.serviceHistory && product.serviceHistory.length > 0 && (
                        <p className="text-xs text-gray-500 mt-2">
                          {product.serviceHistory.length} service{product.serviceHistory.length !== 1 ? 's' : ''} completed
                        </p>
                      )}
                    </td>
                    
                    <td className="px-6 py-5">
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => generateWarrantyPDF(product)}
                          className="p-2.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors border border-blue-100"
                          title="Download Warranty"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        
                        <button
                          onClick={() => window.open(`tel:+91${product.mobileNumber}`, '_blank')}
                          className="p-2.5 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors border border-green-100"
                          title="Call Client"
                          disabled={!product.mobileNumber}
                        >
                          <PhoneCall className="w-4 h-4" />
                        </button>
                        
                        <button
                          onClick={() => generateQRCode(product)}
                          className="p-2.5 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 transition-colors border border-purple-100"
                          title="Generate QR Code"
                        >
                          <QrCode className="w-4 h-4" />
                        </button>
                        
                        <button
                          onClick={() => setSelectedProduct(product)}
                          className="p-2.5 bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100 transition-colors border border-gray-100"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        
                        <button
                          onClick={() => shareProduct(product)}
                          className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors border border-indigo-100"
                          title="Share"
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                        
                        <button
                          onClick={() => handleDeleteProduct(product.id)}
                          className="p-2.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors border border-red-100"
                          title="Delete Product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          
          {filteredProducts.length === 0 && (
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-blue-200">
                <Package className="w-10 h-10 text-blue-400" />
              </div>
              <h3 className="text-xl font-medium text-gray-900 mb-3">No products found</h3>
              <p className="text-gray-500 mb-8 max-w-md mx-auto">Try adjusting your search filters or add your first product to get started</p>
              <button
                onClick={() => setShowProductForm(true)}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all shadow-md hover:shadow-lg font-medium"
              >
                <Plus className="w-4 h-4 inline mr-2" />
                Add Your First Product
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Selected Product Details Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl"
            >
              <div className="p-8 overflow-y-auto max-h-[90vh]">
                <div className="flex justify-between items-center mb-8 pb-6 border-b border-gray-200">
                  <div>
                    <h2 className="text-3xl font-bold text-gray-800">Product Details</h2>
                    <p className="text-gray-600 mt-2">Complete information about the product and client</p>
                  </div>
                  <button
                    onClick={() => setSelectedProduct(null)}
                    className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                  >
                    <X className="w-6 h-6 text-gray-500" />
                  </button>
                </div>
                
                <div className="space-y-8">
                  {/* Product & Client Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-2xl border border-blue-100">
                      <h3 className="font-semibold text-gray-800 text-lg mb-4 flex items-center gap-2">
                        <Package className="w-5 h-5 text-blue-600" />
                        Product Information
                      </h3>
                      <div className="space-y-3">
                        <DetailItem label="Product Name" value={selectedProduct.productName || 'N/A'} />
                        <DetailItem label="Category" value={selectedProduct.category || 'N/A'} />
                        <DetailItem label="Serial Number" value={selectedProduct.serialNumber || 'N/A'} />
                        <DetailItem label="Purchase Date" value={selectedProduct.purchaseDate || 'N/A'} />
                        <DetailItem label="Price" value={`₹${selectedProduct.price?.toLocaleString() || '0'}`} />
                      </div>
                    </div>
                    
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-2xl border border-green-100">
                      <h3 className="font-semibold text-gray-800 text-lg mb-4 flex items-center gap-2">
                        <Users className="w-5 h-5 text-green-600" />
                        Client Information
                      </h3>
                      <div className="space-y-3">
                        <DetailItem label="Client Name" value={selectedProduct.clientName || 'N/A'} />
                        <DetailItem label="Mobile Number" value={`+91 ${selectedProduct.mobileNumber || 'N/A'}`} />
                        <DetailItem label="Status" value={selectedProduct.status} />
                        <div className="pt-4">
                          <button
                            onClick={() => window.open(`tel:+91${selectedProduct.mobileNumber}`, '_blank')}
                            className="w-full py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all flex items-center justify-center gap-2"
                          >
                            <PhoneCall className="w-4 h-4" />
                            Call Client
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Warranty & AMC Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-gradient-to-br from-orange-50 to-amber-50 p-6 rounded-2xl border border-orange-100">
                      <h3 className="font-semibold text-gray-800 text-lg mb-4">Warranty Information</h3>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">Warranty Period:</span>
                          <span className="font-semibold">{selectedProduct.warrantyMonths || 0} months</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">Valid Until:</span>
                          <span className="font-semibold">{selectedProduct.warrantyEndDate || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">Guarantee Period:</span>
                          <span className="font-semibold">{selectedProduct.guaranteeMonths || 0} months</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">Guarantee Until:</span>
                          <span className="font-semibold">{selectedProduct.guaranteeEndDate || 'N/A'}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-gradient-to-br from-purple-50 to-violet-50 p-6 rounded-2xl border border-purple-100">
                      <h3 className="font-semibold text-gray-800 text-lg mb-4">AMC Information</h3>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">AMC Status:</span>
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                            selectedProduct.amcStatus === 'active' ? 'bg-green-100 text-green-800' :
                            selectedProduct.amcStatus === 'expired' ? 'bg-gray-100 text-gray-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {selectedProduct.amcStatus === 'active' ? 'Active' : 
                             selectedProduct.amcStatus === 'expired' ? 'Expired' : 'Not Purchased'}
                          </span>
                        </div>
                        {selectedProduct.amcEndDate && (
                          <div className="flex justify-between items-center">
                            <span className="text-gray-600">AMC End Date:</span>
                            <span className="font-semibold">{selectedProduct.amcEndDate}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {/* Service History */}
                  <div className="bg-gradient-to-br from-gray-50 to-slate-50 p-6 rounded-2xl border border-gray-200">
                    <h3 className="font-semibold text-gray-800 text-lg mb-6">Service History</h3>
                    {selectedProduct.serviceHistory && selectedProduct.serviceHistory.length > 0 ? (
                      <div className="space-y-4">
                        {selectedProduct.serviceHistory.map((service, index) => (
                          <div key={index} className="bg-white p-4 rounded-xl border border-gray-200 hover:border-blue-200 transition-colors">
                            <div className="flex justify-between items-start mb-3">
                              <div>
                                <p className="font-medium text-gray-900">{service.type || 'General Service'}</p>
                                <p className="text-sm text-gray-500 mt-1">{service.date || 'N/A'}</p>
                              </div>
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                service.status === 'completed' ? 'bg-green-100 text-green-800 border border-green-200' :
                                service.status === 'in-progress' ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' :
                                'bg-red-100 text-red-800 border border-red-200'
                              }`}>
                                {service.status || 'pending'}
                              </span>
                            </div>
                            <p className="text-sm text-gray-700 mb-2">{service.description || 'No description provided'}</p>
                            <div className="flex justify-between items-center text-sm">
                              <span className="text-gray-600">Technician: <span className="font-medium">{service.technician || 'N/A'}</span></span>
                              <span className="font-semibold text-blue-600">Cost: ₹{service.cost || 0}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Clock className="w-8 h-8 text-gray-400" />
                        </div>
                        <p className="text-gray-500">No service history recorded for this product</p>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex gap-4 mt-10 pt-6 border-t border-gray-200">
                  <button
                    onClick={() => generateWarrantyPDF(selectedProduct)}
                    className="flex-1 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Download Warranty Certificate
                  </button>
                  <button
                    onClick={() => setSelectedProduct(null)}
                    className="px-8 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modals */}
      <AnimatePresence>
        {showPhoneModal && (
          <PhoneVerificationModal
            onClose={() => setShowPhoneModal(false)}
            onVerify={handlePhoneVerification}
          />
        )}
        
        {showProductForm && (
          <ProductForm
            onClose={() => setShowProductForm(false)}
            onSubmit={handleAddProduct}
            verifiedNumbers={verifiedNumbers}
          />
        )}
        
        {showAMCModal && (
          <AMCClaimModal
            onClose={() => setShowAMCModal(false)}
            products={products}
          />
        )}
        
        {showServiceModal && (
          <ServiceRequestModal
            onClose={() => setShowServiceModal(false)}
            onCall={handleServiceCall}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// Helper component for detail items
const DetailItem = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
    <span className="text-gray-600">{label}:</span>
    <span className="font-medium">{value}</span>
  </div>
);