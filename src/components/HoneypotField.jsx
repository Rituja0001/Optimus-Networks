import React, { useId } from 'react';

/**
 * Visually off-screen trap input ignored by human visitors and assistive tech,
 * catching automated bots that populate all rendered text fields.
 */
export default function HoneypotField({ value, onChange, name = 'website_url' }) {
  const inputId = useId();
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        left: '-9999px',
        top: '-9999px',
        width: '1px',
        height: '1px',
        overflow: 'hidden',
        opacity: 0,
        pointerEvents: 'none',
      }}
    >
      <label htmlFor={inputId}>Leave this field blank</label>
      <input
        id={inputId}
        type="text"
        name={name}
        value={value}
        onChange={onChange}
        tabIndex={-1}
        autoComplete="off"
      />
    </div>
  );
}
