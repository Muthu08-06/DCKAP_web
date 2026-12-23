import { useState } from 'react';

/*
 * Lightweight controlled form hook for frontend-only demonstration forms.
 * Never persists or transmits personal data to storage or any server.
 */
export function useForm({ initialValues, validate }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  function setFieldValue(name, value) {
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setFieldValue(name, value);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);

    const firstErrorKey = Object.keys(validationErrors)[0];
    if (firstErrorKey) {
      const target = event.currentTarget.elements?.namedItem(firstErrorKey);
      if (target && typeof target.focus === 'function') {
        target.focus();
      }
      return;
    }

    setIsSubmitting(true);
    window.setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 450);
  }

  function resetForm(overrides = {}) {
    setValues({ ...initialValues, ...overrides });
    setErrors({});
    setIsSubmitting(false);
    setIsSubmitted(false);
  }

  return {
    values,
    errors,
    isSubmitting,
    isSubmitted,
    handleChange,
    handleSubmit,
    setFieldValue,
    resetForm,
  };
}
