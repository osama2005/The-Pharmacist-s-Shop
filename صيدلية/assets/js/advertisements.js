/* Advertisement helpers */
(function (global) {
  function adStartMs(ad) {
    const d = ad.startDate || '';
    const t = ad.startTime || '00:00';
    if (!d) return null;
    return new Date(d + 'T' + t).getTime();
  }
  function adEndMs(ad) {
    const d = ad.endDate || '';
    const t = ad.endTime || '23:59';
    if (!d) return null;
    return new Date(d + 'T' + t).getTime();
  }
  function adStatus(ad) {
    if (ad.status === 'draft' || ad.status === 'paused') return ad.status;
    const now = Date.now();
    const s = adStartMs(ad);
    const e = adEndMs(ad);
    if (s && now < s) return 'scheduled';
    if (e && now > e) return 'expired';
    return 'active';
  }
  function isActive(ad) {
    return adStatus(ad) === 'active';
  }
  function remainingMs(ad) {
    const e = adEndMs(ad);
    if (!e) return null;
    return Math.max(0, e - Date.now());
  }
  function formatRemaining(ms) {
    if (ms === null) return '';
    const s = Math.floor(ms/1000);
    const d = Math.floor(s/86400);
    const h = Math.floor((s%86400)/3600);
    const m = Math.floor((s%3600)/60);
    if (d>0) return d + ' يوم ' + h + ' ساعة';
    if (h>0) return h + ' ساعة ' + m + ' دقيقة';
    return m + ' دقيقة';
  }
  global.Ads = { adStartMs, adEndMs, adStatus, isActive, remainingMs, formatRemaining };
})(window);
