'use client';

import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { cmsApi } from '../services/cmsApi';

const INQUIRY_SUBJECTS = [
  'Sunday Visit & Hospitality',
  'Pastoral Care & Prayer Request',
  'Holy Baptism or Marriage Inquiry',
  'Choir & Ministries Volunteer',
  'Historical Archive & Tours',
  'General Parish Office Inquiry',
] as const;

export function ContactInquiryForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState<string>(INQUIRY_SUBJECTS[0]);
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<{ referenceId: string; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    if (name.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please provide a valid email address so we may reply.');
      return;
    }
    if (message.trim().length < 10) {
      setFormError('Please enter a message of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await cmsApi.submitContactForm({
        name: name.trim(),
        email: email.trim(),
        subject,
        message: message.trim(),
      });
      setReceipt({
        referenceId: response.referenceId,
        message: response.message,
      });
      setName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to send your inquiry. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="lg:col-span-7 bg-[#FDFBF7] border border-[#DDD2BE] p-7 sm:p-10">
      <p className="text-xs tracking-[0.2em] uppercase text-[#766558]">
        Write to the Parish Office
      </p>
      <h2 className="mt-1 font-display text-3xl font-semibold text-[#2A1F18]">
        Send a Note or Prayer Request
      </h2>
      <p className="mt-2 text-sm text-[#5A493D] leading-relaxed">
        Messages submitted here are read directly by our clergy and parish secretary. All pastoral
        inquiries are held in strict confidence.
      </p>

      {receipt ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-8 p-6 bg-[#F8F4EC] border border-[#CBBBA0] space-y-3"
        >
          <div className="flex items-center gap-2.5 text-[#2A1F18]">
            <CheckCircle2 className="w-5 h-5 text-[#6B1D2A] shrink-0" aria-hidden="true" />
            <h3 className="font-display text-2xl font-semibold">Message Received</h3>
          </div>
          <p className="text-sm text-[#3F3128] leading-relaxed">{receipt.message}</p>
          <p className="text-xs font-mono text-[#766558]">
            Correspondence Reference: {receipt.referenceId}
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setReceipt(null)}
              className="text-sm font-medium text-[#6B1D2A] underline underline-offset-4 hover:text-[#4E131D]"
            >
              Send Another Note
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
          {formError && (
            <div
              role="alert"
              className="p-4 bg-[#6B1D2A]/8 border border-[#6B1D2A]/35 text-sm text-[#6B1D2A]"
            >
              {formError}
            </div>
          )}

          <div>
            <label htmlFor="contact-name" className="block text-sm font-medium text-[#2A1F18]">
              Full Name <span className="text-[#6B1D2A]">*</span>
            </label>
            <input
              id="contact-name"
              name="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Catherine Bellamy"
              className="mt-1.5 w-full px-4 py-2.5 text-sm bg-[#F8F4EC] border border-[#D4C7B0] text-[#2A1F18] placeholder:text-[#8E7D6E] focus:outline-none focus:bg-[#FDFBF7] focus:border-[#6B1D2A]"
            />
          </div>

          <div>
            <label htmlFor="contact-email" className="block text-sm font-medium text-[#2A1F18]">
              Email Address <span className="text-[#6B1D2A]">*</span>
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.org"
              className="mt-1.5 w-full px-4 py-2.5 text-sm bg-[#F8F4EC] border border-[#D4C7B0] text-[#2A1F18] placeholder:text-[#8E7D6E] focus:outline-none focus:bg-[#FDFBF7] focus:border-[#6B1D2A]"
            />
          </div>

          <div>
            <label htmlFor="contact-subject" className="block text-sm font-medium text-[#2A1F18]">
              Subject
            </label>
            <select
              id="contact-subject"
              name="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="mt-1.5 w-full px-4 py-2.5 text-sm bg-[#F8F4EC] border border-[#D4C7B0] text-[#2A1F18] focus:outline-none focus:bg-[#FDFBF7] focus:border-[#6B1D2A]"
            >
              {INQUIRY_SUBJECTS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="contact-message" className="block text-sm font-medium text-[#2A1F18]">
              Your Message <span className="text-[#6B1D2A]">*</span>
            </label>
            <textarea
              id="contact-message"
              name="message"
              rows={5}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="How may our clergy or parish office assist you?"
              className="mt-1.5 w-full px-4 py-2.5 text-sm bg-[#F8F4EC] border border-[#D4C7B0] text-[#2A1F18] placeholder:text-[#8E7D6E] focus:outline-none focus:bg-[#FDFBF7] focus:border-[#6B1D2A]"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-7 py-3 text-sm font-medium text-[#FDFBF7] bg-[#6B1D2A] hover:bg-[#4E131D] disabled:opacity-60 transition-colors whitespace-nowrap"
            >
              {submitting ? 'Sending Message…' : 'Send Message to Parish Office'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
