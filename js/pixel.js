// Meta (Facebook) Pixel and Google Analytics. Both record page views, and one lead when a form is sent.
// This code never sends names, emails, phone numbers, addresses or form answers.
(function () {
  var ID = '1594108382731782';
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq('set', 'autoConfig', false, ID); // don't read buttons or form fields automatically
  fbq('init', ID);
  fbq('track', 'PageView');

  var GA = 'G-57JVVT0FLH', g = document.createElement('script');
  g.async = true; g.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA; document.head.appendChild(g);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', GA);

  // Set by /js/thanks.js when a form is sent; removed here so a refresh doesn't count twice
  try {
    var lead = sessionStorage.getItem('egr-lead');
    if (lead && location.pathname.indexOf('/thank-you') === 0) {
      sessionStorage.removeItem('egr-lead');
      fbq('track', 'Lead', { content_name: lead });
      gtag('event', 'generate_lead', { form_name: lead });
    }
  } catch (e) {}
})();
