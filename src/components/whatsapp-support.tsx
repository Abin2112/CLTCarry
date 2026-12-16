export function WhatsAppSupport(){
  const number=(process.env.WHATSAPP_SUPPORT_NUMBER?.trim() || '919987670025').replace(/[ ()-]/g,'').replace(/^\+/,'');
  if(!number || !/^[1-9]\d{7,14}$/.test(number))return null;

  return <a className="whatsapp-support" href={`https://wa.me/${number}`}
    target="_blank" rel="noopener noreferrer" aria-label="Chat with C*LT on WhatsApp" title="Chat on WhatsApp">
    <svg viewBox="0 0 32 32" width="34" height="34" aria-hidden="true">
      <path fill="none" stroke="currentColor" strokeWidth="2.2" d="M5.5 22.3A12.5 12.5 0 1 1 10 27L3.6 28.7Z"/>
      <path fill="currentColor" d="M11 9.1c-.6 0-1 .3-1.4.8-1.7 2-1.1 4.5.7 7 2.7 3.8 6 5.6 9 6.2 1.5.3 3.7-.7 4-2.4.2-.9.1-1.3-.3-1.5l-3.4-1.6c-.5-.2-.8-.2-1.1.3l-1.3 1.6c-.3.3-.5.3-.9.1-2.1-1-3.5-2.3-4.5-4.1-.2-.4-.1-.6.2-.9l1.1-1.4c.2-.3.2-.6.1-.9l-1.1-2.7c-.2-.5-.5-.5-1.1-.5Z"/>
    </svg>
  </a>;
}
