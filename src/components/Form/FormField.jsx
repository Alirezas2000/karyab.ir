import styles from "./FormField.module.css";

export default function FormField({
  id,
  label,
  as = "input",
  type = "text",
  value,
  onChange,
  onBlur,
  error,
  hint,
  rows = 5,
  placeholder,
  maxLength,
  ltr = false,
  autoComplete,
  inputMode,
  adornment,
}) {
  const Control = as === "textarea" ? "textarea" : "input";
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <div className={styles.inputWrap}>
        <Control
          id={id}
          name={id}
          type={as === "textarea" ? undefined : type}
          rows={as === "textarea" ? rows : undefined}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          placeholder={placeholder}
          maxLength={maxLength}
          autoComplete={autoComplete}
          inputMode={inputMode}
          dir={ltr ? "ltr" : undefined}
          className={`${styles.control} ${error ? styles.invalid : ""} ${
            adornment ? styles.hasAdornment : ""
          }`}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={describedBy}
        />
        {adornment && <span className={styles.adornment}>{adornment}</span>}
      </div>
      {error ? (
        <p id={`${id}-error`} className={styles.error}>
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className={styles.hint}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}