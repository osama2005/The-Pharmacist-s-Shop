/* Orders helpers */
(function (global) {
  const STATUSES = {
    new: 'جديد',
    processing: 'قيد التجهيز',
    ready: 'جاهز',
    delivered: 'تم التسليم',
    cancelled: 'ملغي'
  };
  function statusLabel(s) { return STATUSES[s] || s; }
  function statusClass(s) {
    return { new:'badge-new', processing:'badge-processing', ready:'badge-ready', delivered:'badge-delivered', cancelled:'badge-cancelled' }[s] || '';
  }

  // Return the quantities of a cancelled order to stock.
  function restoreStock(order) {
    if (!order || !order.items) return;
    order.items.forEach(item => {
      const p = StorageService.getProducts().find(x => x.id === item.productId);
      if (!p) return;
      StorageService.updateProduct(p.id, { quantity: (p.quantity || 0) + item.qty });
      StorageService.addInventoryLog({
        id: Common.uid(),
        productId: p.id,
        type: 'in',
        qty: item.qty,
        date: Date.now(),
        note: 'إلغاء طلب ' + order.orderNumber
      });
    });
  }

  // Update an order status and keep stock in sync when cancelling.
  function updateStatus(id, status) {
    const order = StorageService.getOrders().find(x => x.id === id);
    if (!order) return false;
    if (status === 'cancelled' && order.status !== 'cancelled') restoreStock(order);
    return StorageService.updateOrderStatus(id, status);
  }
  function exportCSV(orders) {
    const rows = [['رقم الطلب','الاسم','الهاتف','المدينة','الإجمالي','الحالة','التاريخ']];
    orders.forEach(o => rows.push([o.orderNumber, o.customerName, o.phone, o.city, o.total, statusLabel(o.status), new Date(o.createdAt).toLocaleString('ar-IQ')]));
    const csv = rows.map(r => r.map(v => '"' + String(v).replace(/"/g,'""') + '"').join(',')).join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'orders.csv'; a.click();
    URL.revokeObjectURL(url);
  }
  function printInvoice(order) {
    const w = window.open('', '_blank');
    const items = order.items.map(i => `<tr><td>${Common.escapeHtml(i.name)}</td><td>${i.qty}</td><td>${Common.formatMoney(i.price)}</td><td>${Common.formatMoney(i.price*i.qty)}</td></tr>`).join('');
    w.document.write(`<!DOCTYPE html><html dir="rtl"><head><meta charset="utf-8"><title>فاتورة ${order.orderNumber}</title>
    <style>body{font-family:Tahoma,Arial;direction:rtl;padding:20px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #ddd;padding:8px;text-align:right}h2{color:#087F68}</style></head><body>
    <h2>صيدلية - فاتورة</h2>
    <p>رقم الطلب: ${order.orderNumber}</p>
    <p>الاسم: ${Common.escapeHtml(order.customerName)} | الهاتف: ${Common.escapeHtml(order.phone)}</p>
    <p>العنوان: ${Common.escapeHtml(order.city)} - ${Common.escapeHtml(order.district)} - ${Common.escapeHtml(order.address)}</p>
    <table><thead><tr><th>المنتج</th><th>الكمية</th><th>السعر</th><th>المجموع</th></tr></thead><tbody>${items}</tbody></table>
    <p>المجموع الفرعي: ${Common.formatMoney(order.subtotal !== undefined ? order.subtotal : order.total)}</p>
    ${order.discount ? `<p>الخصم${order.couponCode ? ' (' + Common.escapeHtml(order.couponCode) + ')' : ''}: -${Common.formatMoney(order.discount)}</p>` : ''}
    <p>رسوم التوصيل: ${order.deliveryFee ? Common.formatMoney(order.deliveryFee) : 'مجاني'}</p>
    <h3>الإجمالي: ${Common.formatMoney(order.total)}</h3>
    <p>طريقة الاستلام: ${Common.escapeHtml(order.deliveryMethod)}</p>
    </body></html>`);
    w.document.close();
    w.print();
  }
  global.Orders = { STATUSES, statusLabel, statusClass, restoreStock, updateStatus, exportCSV, printInvoice };
})(window);
