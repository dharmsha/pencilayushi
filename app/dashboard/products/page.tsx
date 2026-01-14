'use client';

import { useState, useEffect } from 'react';
import { 
  X, Plus, Package, User, Hash, Calendar, ShieldCheck, 
  Search, Download, Trash2, CheckCircle2, Phone, 
  TrendingUp, Shield, Clock, Bell, Info, Briefcase
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { db } from '@/app/firebase/firebase';
import { collection, addDoc, getDocs, query, orderBy, Timestamp, deleteDoc, doc } from 'firebase/firestore';

export default function ProductsDashboard() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showProductForm, setShowProductForm] = useState(false);

  // Expanded Form State
  const [formData, setFormData] = useState({
    clientName: '',
    mobileNumber: '',
    productName: '',
    serialNumber: '',
    purchaseDate: '',
    warrantyMonths: '12',
    type: 'Warranty' // Warranty or Guarantee
  });

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setProducts(data);
    } catch (error) {
      toast.error('Sync failed!');
    } finally {
      setLoading(false);
    }
  };

  // PDF Generation Logic
  const generatePDF = (p: any) => {
    const doc = new jsPDF();
    const companyName = "VATS CREATIVE DIGITAL SOLUTION PVT LTD";
    
    // Header
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.text(companyName, 105, 20, { align: 'center' });
    doc.setFontSize(10);
    doc.text("OFFICIAl GURANTEE & WARRANTY CERTIFICATE", 105, 30, { align: 'center' });

    // Body
    doc.setTextColor(0, 0, 0);
    autoTable(doc, {
      startY: 50,
      head: [['Field', 'Details']],
      body: [
        ['Customer Name', p.clientName],
        ['Mobile', p.mobileNumber],
        ['Product', p.productName],
        ['Serial Number', p.serialNumber],
        ['Purchase Date', p.purchaseDate],
        ['Coverage Type', p.type],
        ['Duration', `${p.warrantyMonths} Months`],
        ['Status', 'Active'],
      ],
      theme: 'striped',
      headStyles: { fillColor: [37, 99, 235] }
    });

    doc.setFontSize(10);
    doc.text("Authorized Signatory", 190, doc.internal.pageSize.height - 20, { align: 'right' });
    
    doc.save(`${p.clientName}_Certificate.pdf`);
    toast.success('PDF Downloaded!');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const loadingToast = toast.loading('Registering Product...');
    try {
      await addDoc(collection(db, 'products'), {
        ...formData,
        createdAt: Timestamp.now(),
      });
      toast.success('Successfully Registered!', { id: loadingToast });
      setShowProductForm(false);
      loadProducts();
      setFormData({ clientName: '', mobileNumber: '', productName: '', serialNumber: '', purchaseDate: '', warrantyMonths: '12', type: 'Warranty' });
    } catch (error) {
      toast.error('Error saving data!', { id: loadingToast });
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-12">
      <Toaster position="top-center" />

      {/* --- Top Navigation (No Sidebar) --- */}
      <nav className="bg-[#0F172A] text-white p-4 sticky top-0 z-40 shadow-xl">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-blue-500 p-2 rounded-lg">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-none tracking-tight">VATS CREATIVE</h1>
              <p className="text-[9px] text-blue-400 font-bold tracking-widest uppercase">Digital Solutions Pvt Ltd</p>
            </div>
          </div>
          <div className="flex gap-4">
             <button className="text-slate-400 hover:text-white transition-colors"><Bell size={20}/></button>
             <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold">VC</div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 mt-8">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
          <div>
            <h2 className="text-3xl font-black text-slate-800">Assets Manager</h2>
            <p className="text-slate-500 font-medium">Manage your service & warranty database</p>
          </div>
          <button 
            onClick={() => setShowProductForm(true)} 
            className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-2xl flex items-center justify-center gap-3 shadow-xl shadow-blue-200 transition-all active:scale-95 font-bold"
          >
            <Plus size={22} /> Add New Entry
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative mb-8 max-w-2xl">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="Search by customer or serial number..." 
            className="w-full pl-12 pr-6 py-4 rounded-2xl border-none shadow-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-700"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Table View */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50/50 text-slate-400 text-[11px] font-black uppercase tracking-widest">
                <tr>
                  <th className="px-8 py-5 text-left">Customer</th>
                  <th className="px-8 py-5 text-left">Asset Info</th>
                  <th className="px-8 py-5 text-left">Coverage</th>
                  <th className="px-8 py-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {products.filter(p => p.clientName.toLowerCase().includes(searchTerm.toLowerCase())).map((p) => (
                  <tr key={p.id} className="hover:bg-blue-50/30 transition-colors">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-blue-600 uppercase italic">
                          {p.clientName[0]}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800">{p.clientName}</p>
                          <p className="text-xs text-slate-400">{p.mobileNumber}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <p className="font-bold text-slate-700">{p.productName}</p>
                      <p className="text-[10px] font-mono text-blue-500 font-bold uppercase">{p.serialNumber}</p>
                    </td>
                    <td className="px-8 py-6">
                       <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${p.type === 'Warranty' ? 'bg-emerald-100 text-emerald-700' : 'bg-purple-100 text-purple-700'}`}>
                        {p.type}: {p.warrantyMonths}M
                       </span>
                    </td>
                    <td className="px-8 py-6 text-right">
                       <div className="flex justify-end gap-2">
                        <button onClick={() => generatePDF(p)} className="p-2.5 text-blue-600 hover:bg-blue-50 rounded-xl transition-all" title="Download Certificate">
                          <Download size={20} />
                        </button>
                        <button onClick={async () => { if(confirm('Delete?')) { await deleteDoc(doc(db, 'products', p.id)); loadProducts(); } }} className="p-2.5 text-red-400 hover:bg-red-50 rounded-xl transition-all">
                          <Trash2 size={20} />
                        </button>
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* --- Modal Form Upgraded --- */}
      <AnimatePresence>
        {showProductForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowProductForm(false)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative bg-white w-full max-w-2xl rounded-[40px] shadow-2xl overflow-hidden p-8 md:p-12">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h3 className="text-2xl font-black text-slate-800 italic">NEW REGISTRATION</h3>
                  <p className="text-slate-400 font-medium">Fill in the product & coverage details</p>
                </div>
                <button onClick={() => setShowProductForm(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400"><X size={24}/></button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Customer Info */}
                  <div className="space-y-4">
                    <label className="flex items-center gap-2 text-xs font-black text-slate-400 uppercase ml-2"><User size={14}/> Customer Detail</label>
                    <input required className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold" placeholder="Customer Name" value={formData.clientName} onChange={(e)=>setFormData({...formData, clientName: e.target.value})} />
                    <input required className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold" placeholder="Mobile Number" value={formData.mobileNumber} onChange={(e)=>setFormData({...formData, mobileNumber: e.target.value})} />
                  </div>

                  {/* Product Info */}
                  <div className="space-y-4">
                    <label className="flex items-center gap-2 text-xs font-black text-slate-400 uppercase ml-2"><Package size={14}/> Asset Detail</label>
                    <input required className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold" placeholder="Product Name" value={formData.productName} onChange={(e)=>setFormData({...formData, productName: e.target.value})} />
                    <input required className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold" placeholder="Serial Number" value={formData.serialNumber} onChange={(e)=>setFormData({...formData, serialNumber: e.target.value})} />
                  </div>
                </div>

                <hr className="border-slate-100" />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase ml-2">Purchase Date</label>
                    <input required type="date" className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold" value={formData.purchaseDate} onChange={(e)=>setFormData({...formData, purchaseDate: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase ml-2">Months Coverage</label>
                    <input required type="number" className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold" value={formData.warrantyMonths} onChange={(e)=>setFormData({...formData, warrantyMonths: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase ml-2">Type</label>
                    <select className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold" value={formData.type} onChange={(e)=>setFormData({...formData, type: e.target.value})}>
                      <option>Warranty</option>
                      <option>Guarantee</option>
                    </select>
                  </div>
                </div>

                <button type="submit" className="w-full bg-blue-600 text-white py-5 rounded-[24px] font-black text-sm uppercase tracking-widest shadow-xl shadow-blue-200 hover:bg-blue-700 transition-all active:scale-95">
                  Activate Digital Protection
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}