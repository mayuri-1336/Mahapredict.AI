'use client';

import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, HelpCircle, CheckCircle } from 'lucide-react';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) {
      alert('Please complete all mandatory fields.');
      return;
    }
    setLoading(true);
    // Simulate API request
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    }, 1000);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      
      {/* Title */}
      <div className="text-center max-w-xl mx-auto space-y-2 mb-12">
        <h1 className="text-3xl font-extrabold text-white light:text-slate-900 tracking-tight">Contact Our Admissions Support</h1>
        <p className="text-xs sm:text-sm text-slate-400 light:text-slate-500">
          Have queries about using the predictor, updating cutoffs, or marketing inquiries? Fill out the form below.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Contact info cards */}
        <div className="lg:col-span-1 space-y-6">
          
          <div className="glass-panel border border-white/5 rounded-2xl p-6 space-y-6 light:bg-white light:border-slate-200">
            <h3 className="text-sm font-bold text-white light:text-slate-900 border-b border-white/5 pb-2 light:border-slate-100">Get in Touch</h3>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-purple-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-slate-200 light:text-slate-800">Support Email</h4>
                  <p className="text-xs text-slate-400 light:text-slate-500 mt-0.5">support@mahapredict.ai</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-cyan-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-slate-200 light:text-slate-800">Helpline Phone</h4>
                  <p className="text-xs text-slate-400 light:text-slate-500 mt-0.5">+91 22 2840 9851 (10 AM - 6 PM)</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-slate-200 light:text-slate-800">Office Location</h4>
                  <p className="text-xs text-slate-400 light:text-slate-500 mt-0.5">Bhavan&apos;s Campus, Munshi Nagar, Andheri West, Mumbai, MH - 400058</p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/5 bg-slate-900/40 p-5 text-center text-xs text-slate-400 light:bg-slate-50 light:border-slate-200">
            💡 **Pro Tip**: If you are facing verification issues or slot-booking mismatches, check our official guidelines inside the AI counselor chat window.
          </div>

        </div>

        {/* Contact Form */}
        <div className="lg:col-span-2">
          <div className="glass-panel border border-white/5 rounded-2xl p-6 shadow-xl light:bg-white light:border-slate-200">
            <h3 className="text-sm font-bold text-white light:text-slate-900 mb-6">Send Message</h3>

            {success ? (
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-5 text-center space-y-3">
                <CheckCircle className="h-10 w-10 text-emerald-400 mx-auto" />
                <h4 className="text-sm font-bold text-slate-200 light:text-slate-800">Message Received!</h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Thank you for contacting MahaPredict support. Our admissions desk will reply to your registered email address within 24 business hours.
                </p>
                <button 
                  onClick={() => setSuccess(false)}
                  className="rounded-lg bg-white/5 border border-white/5 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/10"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Your Name</label>
                    <input
                      type="text"
                      placeholder="John Doe"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full text-xs rounded-xl border border-white/10 bg-slate-950 p-3 text-slate-200 outline-none focus:border-purple-500 light:border-slate-200 light:bg-white light:text-slate-800"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Email Address</label>
                    <input
                      type="email"
                      placeholder="john@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full text-xs rounded-xl border border-white/10 bg-slate-950 p-3 text-slate-200 outline-none focus:border-purple-500 light:border-slate-200 light:bg-white light:text-slate-800"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Subject</label>
                  <input
                    type="text"
                    placeholder="Inquiry about cutoff CSV uploads"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full text-xs rounded-xl border border-white/10 bg-slate-950 p-3 text-slate-200 outline-none focus:border-purple-500 light:border-slate-200 light:bg-white light:text-slate-800"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Message Content</label>
                  <textarea
                    rows={5}
                    placeholder="Enter details..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full text-xs rounded-xl border border-white/10 bg-slate-950 p-3 text-slate-200 outline-none focus:border-purple-500 light:border-slate-200 light:bg-white light:text-slate-800"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-purple-600 px-5 py-3 text-xs font-bold text-white shadow-md hover:bg-purple-700 disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  <span>{loading ? 'Sending...' : 'Send Message'}</span>
                </button>
              </form>
            )}

          </div>
        </div>

      </div>

    </div>
  );
}
