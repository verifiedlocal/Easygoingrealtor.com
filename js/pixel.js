// Meta (Facebook) Pixel. Records page views, and one "Lead" when a form is sent.
// It never sends names, emails, phone numbers, addresses or form answers.
(function () {
  var ID = '1594108382731782';
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq('set', 'autoConfig', false, ID); // don't read buttons or form fields automatically
  fbq('init', ID);
  fbq('track', 'PageView');
  // Set by /js/thanks.js when a form is sent; removed here so a refresh doesn't count twice
  try {
    var lead = sessionStorage.getItem('egr-lead');
    if (lead && location.pathname.indexOf('/thank-you') === 0) {
      sessionStorage.removeItem('egr-lead');
      fbq('track', 'Lead', { content_name: lead });
    }
  } catch (e) {}
})();
