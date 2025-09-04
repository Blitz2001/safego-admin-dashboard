// Export utilities for PDF and CSV generation

export const exportToCSV = (data, filename) => {
  if (!data || data.length === 0) {
    alert('No data to export');
    return;
  }

  // Get headers from first object
  const headers = Object.keys(data[0]);
  
  // Create CSV content
  const csvContent = [
    headers.join(','), // Header row
    ...data.map(row => 
      headers.map(header => {
        const value = row[header];
        // Handle values that contain commas or quotes
        if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      }).join(',')
    )
  ].join('\n');

  // Create and download file
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportToPDF = async (data, filename, title) => {
  // This would require a PDF library like jsPDF
  // For now, we'll show a placeholder
  alert('PDF export functionality requires jsPDF library. Please install it for full functionality.');
  
  // Example implementation with jsPDF:
  /*
  import jsPDF from 'jspdf';
  import 'jspdf-autotable';
  
  const doc = new jsPDF();
  doc.text(title, 14, 15);
  
  const tableData = data.map(item => Object.values(item));
  const headers = Object.keys(data[0]);
  
  doc.autoTable({
    head: [headers],
    body: tableData,
    startY: 25,
  });
  
  doc.save(`${filename}.pdf`);
  */
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString();
};

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
};

export const prepareTransactionData = (transactions) => {
  return transactions.map(transaction => ({
    'Receipt Number': transaction.receiptNumber,
    'Student Name': transaction.studentName,
    'Amount': formatCurrency(transaction.amount),
    'Status': transaction.status,
    'Payment Method': transaction.paymentMethod,
    'Transaction Type': transaction.transactionType,
    'Date': formatDate(transaction.createdAt),
    'Description': transaction.description || '',
    'Route': transaction.route || ''
  }));
};

export const prepareFeeStructureData = (feeStructures) => {
  return feeStructures.map(feeStructure => ({
    'Route Name': feeStructure.routeName,
    'Route Code': feeStructure.routeCode,
    'Distance': `${feeStructure.distance} ${feeStructure.distanceUnit}`,
    'Destination': feeStructure.destination,
    'Monthly Price': formatCurrency(feeStructure.pricing?.monthly || 0),
    'Yearly Price': formatCurrency(feeStructure.pricing?.yearly || 0),
    'Yearly Discount': feeStructure.discount?.yearlyDiscount ? `${feeStructure.discount.yearlyDiscount}%` : 'N/A',
    'Monthly Discount': feeStructure.discount?.monthlyDiscount ? `${feeStructure.discount.monthlyDiscount}%` : 'N/A',
    'Status': feeStructure.isActive ? 'Active' : 'Inactive',
    'Created': formatDate(feeStructure.createdAt)
  }));
};

export const prepareUserData = (users) => {
  return users.map(user => ({
    'Name': `${user.firstName} ${user.lastName}`,
    'Email': user.email,
    'Role': user.role,
    'Status': user.isActive ? 'Active' : 'Inactive',
    'Phone': user.phone || '',
    'Created': formatDate(user.createdAt)
  }));
};

export const prepareVehicleData = (vehicles) => {
  return vehicles.map(vehicle => ({
    'Vehicle Number': vehicle.vehicleNumber,
    'Make/Model': `${vehicle.make} ${vehicle.model}`,
    'Year': vehicle.year,
    'License Plate': vehicle.licensePlate,
    'Capacity': vehicle.capacity,
    'Status': vehicle.status,
    'Driver': vehicle.currentDriver?.firstName || 'Unassigned',
    'Route': vehicle.assignedRoute?.routeName || 'Unassigned'
  }));
};
