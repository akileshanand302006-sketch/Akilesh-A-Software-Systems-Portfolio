import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * ContactField — Floating-label liquid-glass input / textarea with
 * inline label icon, champagne focus ring, and optional character counter.
 */
export default function ContactField({
  id,
  name,
  label,
  icon: Icon,
  type = 'text',
  as = 'input',
  value,
  onChange,
  placeholder,
  autoComplete,
  disabled = false,
  error = '',
  required = true,
  maxLength,
  rows = 5,
  showCounter = false,
}) {
  const [focused, setFocused] = useState(false);
  const isFloating = focused || (typeof value === 'string' && value.length > 0);
  const errorId = `${id}-error`;
  const Tag = as === 'textarea' ? 'textarea' : 'input';

  return (
    <div
      className={[
        'contact-field-group',
        as === 'textarea' ? 'is-textarea' : 'is-input',
        focused ? 'is-focused' : '',
        isFloating ? 'is-floating' : '',
        error ? 'has-error' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="cfg-header-row">
        <label htmlFor={id} className="cfg-floating-label">
          {Icon && <Icon size={14} className="cfg-label-icon" aria-hidden="true" />}
          <span>{label}</span>
        </label>

        {showCounter && maxLength && (
          <span className="cfg-char-counter" aria-live="polite">
            {value.length}/{maxLength}
          </span>
        )}
      </div>

      <Tag
        id={id}
        name={name}
        type={as === 'textarea' ? undefined : type}
        rows={as === 'textarea' ? rows : undefined}
        maxLength={maxLength}
        value={value}
        onChange={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={isFloating ? placeholder : ''}
        autoComplete={autoComplete}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        required={required}
        className="cfg-control"
      />

      <AnimatePresence>
        {error && (
          <motion.span
            id={errorId}
            className="cfg-error-msg"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
          >
            {error}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
