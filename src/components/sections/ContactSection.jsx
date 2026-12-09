import { useEffect, useState } from 'react';
import { ArrowUp, ArrowUpRight, Check, Copy } from 'lucide-react';
import { UnicornScene } from '../unicorn/UnicornScene';
import { TextGenerateEffect } from '../aceternity/TextGenerateEffect';
import { MovingBorderButton } from '../aceternity/MovingBorder';
import { Magnet } from '../reactbits/Magnet';
import { DecryptedText } from '../reactbits/DecryptedText';
import { PROFILE } from '../../data/portfolio';

/**
 * Section 8: Contact (black #07080c with curved rise, Unicorn ambient shader,
 * clipboard email copy pill + toast, public links, script signature, live PKT clock & Back to top)
 */
export function ContactSection({ onBackToTop }) {
  const [copied, setCopied] = useState(false);
  const [pktTime, setPktTime] = useState('');

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Karachi',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(new Date());
        setPktTime(formatted);
      } catch {
        setPktTime('--:--:--');
      }
    };
    updateClock();
    const id = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(id);
  }, []);

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(PROFILE.email);
      } else {
        const area = document.createElement('textarea');
        area.value = PROFILE.email;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        area.remove();
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    }
  };

  return (
    <section
      id="contact"
      data-scene-section="true"
      className="relative bg-obsidian text-paper overflow-hidden pt-12 pb-12"
    >
      {/* Subtle Unicorn Studio WebGL2 Atmospheric Backdrop */}
      <UnicornScene id="unicorn-contact-scene" intensity={0.62} />

      <div className="relative z-10 mx-auto max-w-[1440px] px-6 pt-16 md:px-14 md:pt-24">
        <div className="mb-4 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.22em] text-blazer">
          <span className="h-2 w-2 rounded-full bg-blazer" aria-hidden="true" />
          <DecryptedText text="08 / CONTACT" />
        </div>

        <h2 className="max-w-[920px] font-serif text-[clamp(2.5rem,5.8vw,5rem)] font-normal leading-[1.03] tracking-tight text-paper">
          <TextGenerateEffect
            words="Have an idea? Let's build it calmly."
            highlightWords={["Let's", 'build', 'it', 'calmly.']}
            highlightClassName="italic text-blazer font-normal"
          />
        </h2>

        <p className="mt-5 max-w-[540px] font-sans text-base leading-relaxed text-dim">
          Available for freelance web builds, interactive landing pages, and applied AI collaborations.
          Direct replies from {PROFILE.location}.
        </p>

        {/* White Email Pill with Aceternity MovingBorder & React Bits Magnet */}
        <div className="mt-10 flex flex-wrap items-center gap-5">
          <Magnet padding={44} magnetStrength={3.2}>
            <MovingBorderButton
              type="button"
              onClick={handleCopyEmail}
              aria-label={`Copy email address ${PROFILE.email}`}
              className="gap-3 px-7 py-4 text-base font-medium text-ink"
            >
              <span>{PROFILE.email}</span>
              {copied ? (
                <Check className="h-4 w-4 text-blazer-deep" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4 text-ink/70" aria-hidden="true" />
              )}
            </MovingBorderButton>
          </Magnet>

          <a
            href={`mailto:${PROFILE.email}`}
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.16em] text-dim underline decoration-blazer/45 underline-offset-4 transition-colors hover:text-paper hover:decoration-blazer"
          >
            <span>Open mail client</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* Accessible Clipboard Toast */}
        <div role="status" aria-live="polite" className="mt-3 h-6">
          {copied && (
            <span className="inline-flex items-center gap-2 rounded-full border border-blazer/40 bg-panel px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-blazer-light">
              <Check className="h-3 w-3" aria-hidden="true" />
              Email copied to clipboard
            </span>
          )}
        </div>

        {/* Mono Links Row + Signature */}
        <div className="mt-12 flex flex-wrap items-end justify-between gap-8 pb-12">
          <div className="flex flex-wrap items-center gap-6 font-mono text-xs uppercase tracking-[0.18em]">
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-paper transition-colors hover:text-blazer"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-paper transition-colors hover:text-blazer"
            >
              <span>LinkedIn</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href={PROFILE.fiverr}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-paper transition-colors hover:text-blazer"
            >
              <span>Fiverr</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href={PROFILE.resumePath}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-blazer-light transition-colors hover:text-white"
            >
              <span>Resume</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="font-script text-[52px] leading-none text-blazer-light select-none">
            {PROFILE.name}
          </div>
        </div>

        {/* Hairline Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 font-mono text-[11px] uppercase tracking-[0.18em] text-dim">
          <span>&copy; 2026 {PROFILE.name}</span>

          <span className="text-blazer-light tabular-nums">PKT &bull; {pktTime}</span>

          <Magnet padding={30} magnetStrength={3.5}>
            <button
              type="button"
              onClick={onBackToTop}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-panel px-4 py-1.5 text-paper transition-colors hover:border-blazer hover:text-blazer"
            >
              <span>Back to top</span>
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </Magnet>
        </footer>
      </div>
    </section>
  );
}
