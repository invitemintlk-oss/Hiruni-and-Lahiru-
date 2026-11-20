import React, { useState } from 'react';
import { Copy, Link as LinkIcon, MessageCircle, CheckCircle } from 'lucide-react';
import { toast, Toaster } from 'sonner';
import {
  PREFIXES,
  type Prefix,
  COUPLE_TITLE,
  buildDisplayName,
  buildInviteLink,
  buildInviteMessage,
} from './config';

export function AdminPage() {
  const [prefix, setPrefix] = useState<Prefix>('Mr.');
  const [guestName, setGuestName] = useState('');
  const [generated, setGenerated] = useState<{ displayName: string; link: string; message: string } | null>(null);
  const [copiedWhat, setCopiedWhat] = useState<'link' | 'message' | null>(null);

  const handleGenerate = (e?: React.FormEvent) => {
    e?.preventDefault();
    const displayName = buildDisplayName(prefix, guestName);
    if (!displayName) return;
    const link = buildInviteLink(window.location.origin, displayName);
    setGenerated({ displayName, link, message: buildInviteMessage(displayName, link) });
    setCopiedWhat(null);
  };

  const copy = async (text: string, what: 'link' | 'message') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for browsers that block the async clipboard API
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopiedWhat(what);
    toast.success(what === 'link' ? 'Link copied!' : 'Message copied!');
    setTimeout(() => setCopiedWhat(null), 2000);
  };

  const inputClass =
    'w-full px-4 py-3 rounded-lg border border-brand-beige focus:ring-2 focus:ring-brand-beige-deep focus:border-transparent outline-none transition-all bg-white font-sans';

  return (
    <div className="min-h-screen bg-brand-ivory py-12 px-4 sm:px-6 font-sans text-stone-800 flex items-start sm:items-center justify-center">
      <Toaster position="top-center" />
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-[0_8px_30px_rgba(176,137,104,0.15)] border border-brand-beige/50">
        <div className="px-6 py-8 sm:px-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-display tracking-wide mb-2 text-stone-800">Invitation Links</h2>
            <p className="text-stone-500 text-xs uppercase tracking-[0.2em]">{COUPLE_TITLE} · Link Generator</p>
          </div>

          <form onSubmit={handleGenerate} className="space-y-5">
            <div>
              <label htmlFor="prefix" className="block text-sm font-medium text-stone-700 mb-1">Select Prefix</label>
              <select
                id="prefix"
                value={prefix}
                onChange={(e) => setPrefix(e.target.value as Prefix)}
                className={inputClass}
              >
                {PREFIXES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="guestName" className="block text-sm font-medium text-stone-700 mb-1">Guest Name</label>
              <input
                id="guestName"
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="e.g. Sanjaya"
                autoComplete="off"
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              disabled={!guestName.trim()}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-brand-beige-deep text-white text-sm tracking-[0.2em] uppercase shadow-lg hover:bg-stone-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <LinkIcon className="w-5 h-5" />
              Generate Link
            </button>
          </form>

          <div className="mt-8 space-y-4">
            <div className="p-4 bg-brand-ivory rounded-xl border border-brand-beige/50">
              <p className="text-xs text-stone-500 mb-2 font-semibold uppercase tracking-wider">Generated Link</p>
              <input
                type="text"
                readOnly
                value={generated?.link ?? ''}
                placeholder="Generate a link to see it here"
                onFocus={(e) => e.currentTarget.select()}
                className="w-full px-3 py-2 text-sm bg-white border border-brand-beige/50 rounded-md focus:outline-none text-stone-700"
              />
            </div>

            {generated && (
              <div className="p-4 bg-white rounded-xl border border-brand-beige/50">
                <p className="text-xs text-stone-500 mb-2 font-semibold uppercase tracking-wider">Message Preview</p>
                <pre className="whitespace-pre-wrap break-words font-sans text-sm text-stone-600 leading-relaxed max-h-64 overflow-y-auto">
                  {generated.message}
                </pre>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={!generated}
                onClick={() => generated && copy(generated.link, 'link')}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-full border border-brand-beige-deep text-brand-beige-deep text-xs tracking-[0.15em] uppercase hover:bg-brand-beige/20 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {copiedWhat === 'link' ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                Copy Link Only
              </button>
              <button
                type="button"
                disabled={!generated}
                onClick={() => generated && copy(generated.message, 'message')}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-stone-800 text-white text-xs tracking-[0.15em] uppercase hover:bg-stone-900 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {copiedWhat === 'message' ? <CheckCircle className="w-4 h-4" /> : <MessageCircle className="w-4 h-4" />}
                Copy Full Message
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
