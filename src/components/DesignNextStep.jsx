import React from 'react';
import { Copy, ExternalLink } from 'lucide-react';

const GEMINI_URL = 'https://gemini.google.com/app';

// The first ```prompt block of a design reply is the recommended image prompt.
export function firstImagePrompt(text) {
  const m = (text || '').match(/```[a-zA-Z]*\s*\n([\s\S]*?)\n```/);
  return m ? m[1].trim() : '';
}

// A design reply is not the final product: the image is. This box turns the
// reply into one obvious next action, so the user is not left with several
// prompts and no idea which to use.
export default function DesignNextStep({ text, t, showToast }) {
  const prompt = firstImagePrompt(text);
  if (!prompt) return null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      showToast(t.designPromptCopied);
    } catch {
      showToast(t.clipboardDenied);
    }
  };

  return (
    <div className="design-next-step">
      <strong>{t.designNextTitle}</strong>
      <ol className="quality-steps">
        <li>
          <button type="button" className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '0.84rem' }} onClick={copy}>
            <Copy size={14} />
            {t.designCopyPromptBtn}
          </button>
        </li>
        <li>
          {t.designStepOpen}{' '}
          <a href={GEMINI_URL} target="_blank" rel="noopener noreferrer">
            <ExternalLink size={13} /> Gemini
          </a>
        </li>
        <li>{t.designStepSave}</li>
      </ol>
    </div>
  );
}
