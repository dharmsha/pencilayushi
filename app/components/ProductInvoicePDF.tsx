'use client';

import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';

// Font register karo
Font.register({
  family: 'Inter',
  fonts: [
    {
      src: 'https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyeMZhrib2Bg-4.ttf',
      fontWeight: 400,
    },
    {
      src: 'https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuFuYMZhrib2Bg-4.ttf',
      fontWeight: 600,
    },
    {
      src: 'https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuBWYMZhrib2Bg-4.ttf',
      fontWeight: 700,
    },
  ],
});

// Stylish stylesheet
const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#FFFFFF',
    padding: 40,
    fontFamily: 'Inter',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
    paddingBottom: 20,
    borderBottomWidth: 2,
    borderBottomColor: '#3B82F6',
  },
  companyInfo: {
    flexDirection: 'column',
  },
  companyName: {
    fontSize: 24,
    fontWeight: 700,
    color: '#1E40AF',
    marginBottom: 4,
  },
  companyTagline: {
    fontSize: 10,
    color: '#6B7280',
    letterSpacing: 1,
    textTransform: 'uppercase',
    fontWeight: 600,
    marginBottom: 8,
  },
  invoiceTitle: {
    fontSize: 32,
    fontWeight: 700,
    color: '#111827',
  },
  invoiceNumber: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  card: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 600,
    color: '#374151',
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  gridItem: {
    flexDirection: 'column',
    minWidth: '48%',
  },
  label: {
    fontSize: 10,
    color: '#6B7280',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  value: {
    fontSize: 12,
    color: '#111827',
    fontWeight: 600,
  },
  badge: {
    backgroundColor: '#10B981',
    color: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    fontSize: 10,
    fontWeight: 600,
    alignSelf: 'flex-start',
  },
  footer: {
    marginTop: 40,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footerSection: {
    flexDirection: 'column',
    width: '48%',
  },
  terms: {
    fontSize: 9,
    color: '#6B7280',
    marginTop: 20,
    lineHeight: 1.5,
  },
  watermark: {
    position: 'absolute',
    bottom: 100,
    left: 0,
    right: 0,
    textAlign: 'center',
    color: 'rgba(59, 130, 246, 0.1)',
    fontSize: 72,
    fontWeight: 700,
    transform: 'rotate(-45deg)',
  },
  dateBadge: {
    backgroundColor: '#6366F1',
    color: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    fontSize: 10,
    fontWeight: 600,
    marginTop: 8,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 10,
    fontWeight: 600,
    alignSelf: 'flex-start',
  },
});

interface ProductInvoicePDFProps {
  productData: any;
  invoiceNumber: string;
}

export const ProductInvoicePDF = ({ productData, invoiceNumber }: ProductInvoicePDFProps) => {
  // Custom date formatting (date-fns ke bina)
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      const months = [
        'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
      ];
      const day = date.getDate().toString().padStart(2, '0');
      const month = months[date.getMonth()];
      const year = date.getFullYear();
      return `${day} ${month} ${year}`;
    } catch (error) {
      return 'Invalid Date';
    }
  };

  const formatCurrentDateTime = () => {
    const now = new Date();
    const dateStr = formatDate(now.toISOString());
    
    let hours = now.getHours();
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    
    return `${dateStr}, ${hours}:${minutes} ${ampm}`;
  };

  const calculateAMCStatus = () => {
    if (productData.amcStatus === 'active') {
      return { text: 'AMC ACTIVE', color: '#10B981', bg: '#D1FAE5' };
    } else if (productData.amcStatus === 'expired') {
      return { text: 'AMC EXPIRED', color: '#EF4444', bg: '#FEE2E2' };
    }
    return { text: 'NO AMC', color: '#6B7280', bg: '#F3F4F6' };
  };

  const amcStatus = calculateAMCStatus();

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Watermark */}
        <Text style={styles.watermark}>WARRANTY</Text>

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.companyInfo}>
            <Text style={styles.companyName}>TECHSUPPORT PRO</Text>
            <Text style={styles.companyTagline}>Professional Warranty Management System</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
              <Text style={styles.dateBadge}>
                Invoice: {invoiceNumber}
              </Text>
              <Text style={[styles.statusBadge, { backgroundColor: amcStatus.bg, color: amcStatus.color }]}>
                {amcStatus.text}
              </Text>
            </View>
          </View>
          
          <View>
            <Text style={styles.invoiceTitle}>Warranty Certificate</Text>
            <Text style={styles.invoiceNumber}>
              Generated: {formatCurrentDateTime()}
            </Text>
          </View>
        </View>

        {/* Client Information Card */}
        <View style={[styles.card, { backgroundColor: '#EFF6FF' }]}>
          <Text style={[styles.sectionTitle, { color: '#1E40AF' }]}>CLIENT INFORMATION</Text>
          <View style={styles.grid}>
            <View style={styles.gridItem}>
              <Text style={styles.label}>Client Name</Text>
              <Text style={[styles.value, { color: '#1E40AF' }]}>{productData.clientName}</Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.label}>Mobile Number</Text>
              <Text style={styles.value}>+91 {productData.mobileNumber}</Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.label}>Customer ID</Text>
              <Text style={styles.value}>CID-{productData.mobileNumber.slice(-6)}</Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.label}>Registration Date</Text>
              <Text style={styles.value}>{formatDate(productData.purchaseDate)}</Text>
            </View>
          </View>
        </View>

        {/* Product Information Card */}
        <View style={[styles.card, { backgroundColor: '#F0FDF4' }]}>
          <Text style={[styles.sectionTitle, { color: '#059669' }]}>PRODUCT DETAILS</Text>
          <View style={styles.grid}>
            <View style={styles.gridItem}>
              <Text style={styles.label}>Product Name</Text>
              <Text style={[styles.value, { color: '#059669' }]}>{productData.productName}</Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.label}>Category</Text>
              <Text style={styles.value}>{productData.category}</Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.label}>Serial Number</Text>
              <Text style={styles.value}>{productData.serialNumber}</Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.label}>Purchase Price</Text>
              <Text style={styles.value}>₹{productData.price.toLocaleString('en-IN')}</Text>
            </View>
          </View>
        </View>

        {/* Warranty Details Card */}
        <View style={[styles.card, { backgroundColor: '#FAF5FF' }]}>
          <Text style={[styles.sectionTitle, { color: '#7C3AED' }]}>WARRANTY & GUARANTEE</Text>
          <View style={styles.grid}>
            <View style={styles.gridItem}>
              <Text style={styles.label}>Purchase Date</Text>
              <Text style={styles.value}>{formatDate(productData.purchaseDate)}</Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.label}>Warranty Period</Text>
              <Text style={styles.value}>{productData.warrantyMonths} Months</Text>
              <Text style={[styles.label, { marginTop: 4 }]}>Valid Until</Text>
              <Text style={[styles.value, { color: '#7C3AED' }]}>{formatDate(productData.warrantyEndDate)}</Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.label}>Guarantee Period</Text>
              <Text style={styles.value}>{productData.guaranteeMonths} Months</Text>
              <Text style={[styles.label, { marginTop: 4 }]}>Valid Until</Text>
              <Text style={[styles.value, { color: '#7C3AED' }]}>{formatDate(productData.guaranteeEndDate)}</Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.label}>AMC Status</Text>
              <Text style={[
                styles.value,
                { 
                  color: amcStatus.color,
                  backgroundColor: amcStatus.bg,
                  padding: 8,
                  borderRadius: 6,
                  marginTop: 4
                }
              ]}>
                {amcStatus.text}
              </Text>
            </View>
          </View>
        </View>

        {/* Terms and Conditions */}
        <View style={styles.footer}>
          <View style={styles.footerSection}>
            <Text style={[styles.sectionTitle, { fontSize: 12 }]}>TERMS & CONDITIONS</Text>
            <Text style={styles.terms}>
              1. This warranty covers manufacturing defects only.{'\n'}
              2. Warranty becomes void if product is misused or serviced by unauthorized personnel.{'\n'}
              3. Original invoice must be presented for warranty claims.{'\n'}
              4. Company reserves the right to change terms without prior notice.{'\n'}
              5. For AMC details, contact our customer support.
            </Text>
          </View>
          
          <View style={styles.footerSection}>
            <Text style={[styles.sectionTitle, { fontSize: 12 }]}>CONTACT INFORMATION</Text>
            <Text style={styles.terms}>
              📞 Support: 1800-123-4567{'\n'}
              📧 Email: support@techsupportpro.com{'\n'}
              🌐 Website: www.techsupportpro.com{'\n'}
              🏢 Address: 123 Business Park, Mumbai, India - 400001
            </Text>
          </View>
        </View>

        {/* Footer Note */}
        <View style={{ marginTop: 30, alignItems: 'center' }}>
          <Text style={{ fontSize: 10, color: '#9CA3AF', textAlign: 'center' }}>
            This is a computer-generated document. No signature required.{'\n'}
            Document ID: {invoiceNumber} | Generated by: TechSupport Pro System
          </Text>
        </View>
      </Page>
    </Document>
  );
};