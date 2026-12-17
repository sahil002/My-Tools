import React, { useState, useId } from 'react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SEOHelmet } from '../components/SEOHelmet';
import { Link } from '../context/RouterContext';
import { Send, CheckCircle, AlertCircle, ArrowRight, Mail } from 'lucide-react';

export function ContactView() {
  const nameInputId = useId();
  const emailInputId = useId();
  const reasonInputId = useId();
  const messageInputId = useId();

  const inquiryParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams();
  const requestedService = inquiryParams.get('service') || '';
  const inquiryIntent = inquiryParams.get('intent') || 'Ask a question';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [reason, setReason] = useState(requestedService ? 'Service Inquiry' : 'Suggest a New Tool');
  const [message, setMessage] = useState(requestedService ? `Service: ${requestedService}\nRequest: ${inquiryIntent}\n\nProject / business name:\nWhat do you need built or improved?\nMain goals and requirements:\nBudget range (optional):\nPreferred timeline:\nQuestions or extra details:` : '');

  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'unconfigured' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [conversationUrl, setConversationUrl] = useState('');

  const contactEndpoint = import.meta.env.VITE_CONTACT_FORM_ENDPOINT;
  const contactEmail = import.meta.env.VITE_CONTACT_EMAIL;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    // Client-side validation
    const trimmedEmail = email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trimmedEmail || !emailRegex.test(trimmedEmail)) {
      setErrorMessage('Please provide a valid email address so we can reply.');
      return;
    }

    const trimmedMessage = message.trim();
    if (!trimmedMessage || trimmedMessage.length < 10) {
      setErrorMessage('Please include a message of at least 10 characters.');
      return;
    }

    setIsSubmittingTrue();
    try {
      const serviceSlug = requestedService.toLowerCase().includes('website') ? 'website-development'
        : requestedService.toLowerCase().includes('saas') ? 'saas-development'
        : requestedService.toLowerCase().includes('ugc') ? 'ugc-ad-creatives'
        : requestedService.toLowerCase().includes('meta') ? 'meta-ads-management'
        : requestedService.toLowerCase().includes('seo') ? 'seo-website-optimization' : '';
      const response = await fetch('/api/services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          action: 'submit', name: name.trim(), email: trimmedEmail,
          subject: requestedService ? requestedService + ' — ' + inquiryIntent : reason,
          serviceSlug,
          brief: trimmedMessage,
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload?.success || !payload?.accessToken) {
        throw new Error(payload?.error || 'Unable to save your enquiry. Please try again.');
      }
      const url = '/service-chat?token=' + encodeURIComponent(payload.accessToken);
      setConversationUrl(url);
      try { localStorage.setItem('prbsolver_service_conversation_' + payload.inquiry.id, url); } catch { /* optional convenience only */ }
      setStatus('success');
    } catch (err: unknown) {
      setStatus('error');
      setErrorMessage(err instanceof Error ? err.message : 'An unexpected error occurred while saving your enquiry.');
    }
  };

  const setIsSubmittingTrue = () => {
    setStatus('submitting');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-7">
      <SEOHelmet
        title={requestedService ? `Project Enquiry: ${requestedService} | PRBSolver` : "Contact Us – Online Tools"}
        description={requestedService ? `Ask a question or request a quote for PRBSolver ${requestedService}.` : "Have feedback, found a calculation issue, or want to suggest a useful tool? Send us a message."}
        canonicalPath="/contact"
      />

      {/* 1. Breadcrumb: Home → Contact */}
      <Breadcrumbs items={[{ label: 'Contact', path: '/contact' }]} />

      {/* 2. Header */}
      <header className="relative overflow-hidden rounded-2xl border border-[#DDD6FE] bg-white px-6 py-7 sm:px-8 sm:py-8 shadow-sm"><div className="absolute left-0 top-0 h-full w-1.5 bg-[#7C3AED]" /><div className="flex flex-wrap items-center gap-2 mb-3"><span className="inline-flex items-center rounded-full bg-[#F5F3FF] px-3 py-1 text-xs font-heading font-semibold text-[#7C3AED]">{requestedService ? "PRBSolver Digital Agency" : "Company & Legal"}</span><span className="text-xs text-[#6D6582]">{requestedService ? "Service enquiry" : "Online Tools"}</span></div>
        <h1 className="text-xl sm:text-2xl font-heading font-bold text-[#1E1035] tracking-tight">
{requestedService ? `Discuss ${requestedService}` : "Contact Us"}
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm font-sans text-[#6D6582] leading-relaxed">
{requestedService ? `Ask a question or share your requirements for ${requestedService}. We will review your project brief and discuss the next step.` : "Have feedback, found a calculation issue, or want to suggest a useful tool? Send us a message."}
        </p>
      </header>

      {/* 3. Form States & Implementation */}
      {status === 'success' ? (
        <div className="bg-[#FFFFFF] border border-[#16A34A]/30 rounded-2xl p-6 sm:p-8 text-center space-y-3 shadow-2xs">
          <div className="w-11 h-11 rounded-full bg-[#E9F8EF] text-[#16A34A] flex items-center justify-center mx-auto border border-[#16A34A]/20">
            <CheckCircle className="w-5 h-5" aria-hidden="true" />
          </div>
          <h2 className="text-lg sm:text-xl font-heading font-bold text-[#1E1035] flex items-center gap-3 before:h-6 before:w-1 before:rounded-full before:bg-[#7C3AED]">Message Sent</h2>
          <p className="text-xs sm:text-sm font-sans text-[#6D6582] max-w-md mx-auto">
            {requestedService ? "Thank you for your project enquiry. We will review the details and follow up using the email address you provided." : "Thank you for reaching out. We review submitted feedback and tool suggestions regularly."}
          </p>
          {conversationUrl && (
            <div className="rounded-xl border border-[#DDD6FE] bg-[#F5F3FF] p-4 text-left">
              <p className="text-sm font-bold text-[#1E1035]">Your private project conversation is ready</p>
              <p className="mt-1 text-xs leading-5 text-[#6D6582]">Save this private link. You can return here to read PRBSolver replies and continue messaging us.</p>
              <a href={conversationUrl} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#7C3AED] px-4 py-2 text-xs font-bold text-white">Open conversation</a>
              <button type="button" onClick={() => navigator.clipboard?.writeText(window.location.origin + conversationUrl)} className="ml-2 mt-3 rounded-lg border border-[#DDD6FE] bg-white px-4 py-2 text-xs font-bold text-[#6D28D9]">Copy private link</button>
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              setStatus('idle');
              setMessage('');
            }}
            className="mt-3 px-4 py-2 bg-[#7C3AED] text-[#FFFFFF] rounded-xl text-xs font-heading font-semibold hover:bg-[#6D28D9] transition-colors cursor-pointer shadow-2xs"
          >
            Send another message
          </button>
        </div>
      ) : status === 'unconfigured' ? (
        <div className="bg-[#FFFFFF] border border-[#EDE9FE] rounded-2xl p-5 sm:p-7 space-y-3.5 shadow-2xs">
          <div className="flex items-start gap-3 text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3.5">
            <AlertCircle className="w-4.5 h-4.5 shrink-0 text-amber-600 mt-0.5" aria-hidden="true" />
            <div className="text-xs sm:text-sm space-y-1">
              <p className="font-heading font-semibold text-amber-900">Direct Form Dispatch Not Configured</p>
              <p className="text-amber-800 font-sans leading-relaxed text-xs">
                A server-side submission endpoint is not currently configured in this environment. Your message was not transmitted to prevent simulated data loss.
              </p>
            </div>
          </div>

          <div className="p-3.5 bg-[#FAF9FE] border border-[#EDE9FE] rounded-xl text-xs text-[#6D6582] space-y-1.5 font-sans">
            <p className="font-heading font-semibold text-[#1E1035]">What you can do:</p>
            {contactEmail ? (
              <p>
                You can send this message directly via your email client to:{' '}
                <a
                  href={`mailto:${contactEmail}?subject=${encodeURIComponent(`[${reason}] Inquiry from ${name || 'User'}`)}&body=${encodeURIComponent(message)}`}
                  className="font-heading font-semibold text-[#7C3AED] underline hover:text-[#6D28D9]"
                >
                  {contactEmail}
                </a>
              </p>
            ) : (
              <p>
                {requestedService ? "Your project brief has not been sent yet. Configure the contact submission endpoint or email address to receive enquiries." : "We review submitted feedback and tool suggestions regularly. If you are an administrator, set"}{' '}
                <code className="bg-[#FFFFFF] px-1.5 py-0.5 rounded border border-[#EDE9FE] text-[#1E1035] font-mono">VITE_CONTACT_FORM_ENDPOINT</code>{' '}
                to connect an automated submission provider.
              </p>
            )}
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setStatus('idle')}
              className="px-4 py-2 bg-[#7C3AED] text-[#FFFFFF] rounded-xl text-xs font-heading font-semibold hover:bg-[#6D28D9] transition-colors cursor-pointer shadow-2xs"
            >
              Back to Form
            </button>
            {contactEmail && (
              <a
                href={`mailto:${contactEmail}?subject=${encodeURIComponent(`[${reason}] Inquiry`)}&body=${encodeURIComponent(message)}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#FFFFFF] border border-[#EDE9FE] text-[#1E1035] rounded-xl text-xs font-heading font-semibold hover:bg-[#FAF9FE] transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[#7C3AED]" />
                <span>Open in Email Client</span>
              </a>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-[#FFFFFF] border border-[#EDE9FE] rounded-2xl p-5 sm:p-7 shadow-2xs">
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* Error banner if validation fails */}
            {errorMessage && (
              <div
                role="alert"
                className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" aria-hidden="true" />
                <span className="font-sans">{errorMessage}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Name field */}
              <div>
                <label
                  htmlFor={nameInputId}
                  className="block text-xs font-heading font-semibold text-[#1E1035] uppercase tracking-wider mb-1"
                >
                  Name
                </label>
                <input
                  id={nameInputId}
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full bg-[#FFFFFF] border border-[#EDE9FE] rounded-xl px-3 py-2 text-sm text-[#1E1035] placeholder-[#9D95B3] focus:outline-hidden focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/20 transition-all font-sans"
                />
              </div>

              {/* Email field */}
              <div>
                <label
                  htmlFor={emailInputId}
                  className="block text-xs font-heading font-semibold text-[#1E1035] uppercase tracking-wider mb-1"
                >
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  id={emailInputId}
                  type="email"
                  required
                  aria-required="true"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-[#FFFFFF] border border-[#EDE9FE] rounded-xl px-3 py-2 text-sm text-[#1E1035] placeholder-[#9D95B3] focus:outline-hidden focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/20 transition-all font-sans"
                />
              </div>
            </div>

            {/* Reason for contact */}
            <div>
              <label
                htmlFor={reasonInputId}
                className="block text-xs font-heading font-semibold text-[#1E1035] uppercase tracking-wider mb-1"
              >
                Reason <span className="text-red-500">*</span>
              </label>
              <select
                id={reasonInputId}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full bg-[#FFFFFF] border border-[#EDE9FE] rounded-xl px-3 py-2 text-sm text-[#1E1035] font-sans font-medium focus:outline-hidden focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/20 transition-all cursor-pointer"
              >
                <option value="Suggest a New Tool">Suggest a New Tool</option>
                <option value="Service Inquiry">Service Inquiry</option>
                <option value="Report a Calculation or Formula Error">Report a Calculation or Formula Error</option>
                <option value="General Feedback">General Feedback</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Message field */}
            <div>
              <label
                htmlFor={messageInputId}
                className="block text-xs font-heading font-semibold text-[#1E1035] uppercase tracking-wider mb-1"
              >
                Message <span className="text-red-500">*</span>
              </label>
              <textarea
                id={messageInputId}
                required
                aria-required="true"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={requestedService ? "Tell us what you want to build, improve or ask about. Include useful requirements and your preferred timeline." : "Describe your feedback, formula issue, or tool suggestion in detail..."}
                className="w-full bg-[#FFFFFF] border border-[#EDE9FE] rounded-xl p-3 text-sm text-[#1E1035] placeholder-[#9D95B3] focus:outline-hidden focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/20 resize-y leading-relaxed transition-all font-sans"
              />
            </div>

            {/* Privacy Notice */}
            <p className="text-xs text-[#6D6582] leading-relaxed font-sans">
              Please avoid including sensitive personal, financial, or confidential information in your message. See our{' '}
              <Link href="/privacy-policy" className="text-[#7C3AED] hover:underline font-heading font-semibold">
                Privacy Policy
              </Link>{' '}
              for more information.
            </p>

            {/* Submit Button & Response Note */}
            <div className="pt-1.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <button
                type="submit"
                disabled={status === 'submitting'}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#7C3AED] text-[#FFFFFF] rounded-xl text-xs font-heading font-semibold hover:bg-[#6D28D9] transition-colors cursor-pointer disabled:opacity-60 shadow-xs"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{status === 'submitting' ? 'Sending...' : requestedService ? 'Send project enquiry' : 'Send Message'}</span>
              </button>
              <span className="text-[11px] text-[#6D6582] font-sans">
                {requestedService ? 'Your project enquiry will be sent for review.' : 'We review submitted feedback and tool suggestions regularly.'}
              </span>
            </div>
          </form>
        </div>
      )}

      {/* 8. Optional CTA */}
      <div className="p-3.5 bg-[#FFFFFF] border border-[#EDE9FE] rounded-2xl flex items-center justify-between text-xs text-[#6D6582] shadow-2xs">
        <span className="font-sans">Looking for a tool?</span>
        <Link
          href="/tools"
          className="inline-flex items-center gap-1 font-heading font-semibold text-[#7C3AED] hover:underline"
        >
          Browse All Tools
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
