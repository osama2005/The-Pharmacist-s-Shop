/* Initial seed data */
(function (global) {
  const now = Date.now();
  const cats = [
    { id:'c1', name:'العناية الشخصية', parent:null, order:1, visible:true, createdAt:now },
    { id:'c1a', name:'الشامبو', parent:'c1', order:1, visible:true, createdAt:now },
    { id:'c1b', name:'مزيلات العرق', parent:'c1', order:2, visible:true, createdAt:now },
    { id:'c1c', name:'معجون الأسنان', parent:'c1', order:3, visible:true, createdAt:now },
    { id:'c2', name:'العناية بالبشرة', parent:null, order:2, visible:true, createdAt:now },
    { id:'c2a', name:'كريمات الوجه', parent:'c2', order:1, visible:true, createdAt:now },
    { id:'c2b', name:'واقي الشمس', parent:'c2', order:2, visible:true, createdAt:now },
    { id:'c2c', name:'غسول الوجه', parent:'c2', order:3, visible:true, createdAt:now },
    { id:'c3', name:'العناية بالجسم', parent:null, order:3, visible:true, createdAt:now },
    { id:'c3a', name:'كريمات الجسم', parent:'c3', order:1, visible:true, createdAt:now },
    { id:'c3b', name:'زيوت الجسم', parent:'c3', order:2, visible:true, createdAt:now },
    { id:'c3c', name:'الصابون', parent:'c3', order:3, visible:true, createdAt:now },
    { id:'c4', name:'الفيتامينات', parent:null, order:4, visible:true, createdAt:now },
    { id:'c4a', name:'فيتامين C', parent:'c4', order:1, visible:true, createdAt:now },
    { id:'c4b', name:'فيتامين D', parent:'c4', order:2, visible:true, createdAt:now },
  ];

  // المتجر يبدأ فارغاً: تُضاف المنتجات من لوحة التحكم.
  const products = [];

  const today = new Date();
  const fmt = d => d.toISOString().slice(0,10);
  const start = new Date(today.getTime() - 86400000);
  const end = new Date(today.getTime() + 7*86400000);
  const ads = [
    { id:'a1', title:'عرض خاص على الفيتامينات', description:'خصم 20% على جميع الفيتامينات', image:'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800', link:'#', productId:null, startDate:fmt(start), startTime:'00:00', endDate:fmt(end), endTime:'23:59', order:1, status:'active', createdAt:now },
    { id:'a2', title:'Care Skin Week', description:'منتجات العناية بالبشرة بأسعار مخفضة', image:'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800', link:'#', productId:null, startDate:fmt(today), startTime:'00:00', endDate:fmt(end), endTime:'23:59', order:2, status:'scheduled', createdAt:now },
  ];

  const discounts = [];

  // Demo coupons (editable from localStorage for now).
  const coupons = [
    { id:'cp1', code:'NOOR10', percent:10, min:0, active:true },
    { id:'cp2', code:'WELCOME5', amount:5000, min:30000, active:true },
  ];

  const settings = { pharmacyName:'صيدلية النور', phone:'07701234567', address:'بغداد، العراق', deliveryFee:3000, freeDeliveryOver:50000 };

  global.INITIAL_DATA = { categories: cats, products, advertisements: ads, discounts, coupons, settings };
  global.SEED_VERSION = 5;
})(window);
