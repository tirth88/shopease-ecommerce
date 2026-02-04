// PDF Invoice Generator
function generateInvoicePDF(orderData, customerData) {
  // Create jsPDF instance
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  
  // Company Header
  doc.setFontSize(20);
  doc.setTextColor(40, 40, 40);
  doc.text('ShopEase', 20, 30);
  
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text('E-commerce Platform', 20, 38);
  doc.text('www.shopease.com', 20, 44);
  
  // Invoice Title
  doc.setFontSize(16);
  doc.setTextColor(40, 40, 40);
  doc.text('INVOICE', 150, 30);
  
  // Invoice Details
  doc.setFontSize(10);
  const invoiceNumber = 'INV-' + Date.now();
  const invoiceDate = new Date().toLocaleDateString();
  
  doc.text('Invoice #: ' + invoiceNumber, 150, 40);
  doc.text('Date: ' + invoiceDate, 150, 46);
  
  // Customer Details
  doc.setFontSize(12);
  doc.setTextColor(40, 40, 40);
  doc.text('Bill To:', 20, 65);
  
  doc.setFontSize(10);
  doc.text(customerData.fullname, 20, 75);
  doc.text(customerData.email, 20, 81);
  if(customerData.address) {
    doc.text(customerData.address, 20, 87);
    doc.text(`${customerData.city}, ${customerData.state} ${customerData.zip}`, 20, 93);
  }
  
  // Table Header
  let yPos = 110;
  doc.setFillColor(240, 240, 240);
  doc.rect(20, yPos, 170, 8, 'F');
  
  doc.setFontSize(10);
  doc.setTextColor(40, 40, 40);
  doc.text('Item', 25, yPos + 5);
  doc.text('Qty', 120, yPos + 5);
  doc.text('Price', 140, yPos + 5);
  doc.text('Total', 165, yPos + 5);
  
  // Table Items
  yPos += 15;
  let grandTotal = 0;
  
  orderData.items.forEach(item => {
    const itemTotal = item.price * item.quantity;
    grandTotal += itemTotal;
    
    doc.text(item.name, 25, yPos);
    doc.text(item.quantity.toString(), 125, yPos);
    doc.text('$' + item.price.toFixed(2), 140, yPos);
    doc.text('$' + itemTotal.toFixed(2), 165, yPos);
    
    yPos += 8;
  });
  
  // Total Line
  yPos += 10;
  doc.setDrawColor(200, 200, 200);
  doc.line(20, yPos, 190, yPos);
  
  yPos += 10;
  doc.setFontSize(12);
  doc.setTextColor(40, 40, 40);
  doc.text('Total Amount: $' + grandTotal.toFixed(2), 140, yPos);
  
  // Payment Status
  yPos += 15;
  doc.setFontSize(10);
  doc.setTextColor(0, 150, 0);
  doc.text('Payment Status: PAID', 25, yPos);
  doc.text('Payment Method: ' + (orderData.paymentMethod || 'Card'), 25, yPos + 6);
  
  // Footer
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.text('Thank you for shopping with ShopEase!', 20, 270);
  doc.text('This is a computer generated invoice.', 20, 276);
  
  // Save PDF
  const fileName = `ShopEase_Invoice_${invoiceNumber}.pdf`;
  doc.save(fileName);
  
  return fileName;
}