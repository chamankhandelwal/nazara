import React, { useId } from "react";
import { cn } from "@/lib/utils";

interface BaseFieldProps {
  label?: string;
  error?: string;
  hint?: string;
  containerClassName?: string;
}

const CONTROL_BASE =
  "w-full rounded-xl border border-taupe/60 bg-ivory px-3.5 py-2.5 text-sm text-walnut placeholder:text-olive/70 transition-colors focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30 disabled:cursor-not-allowed disabled:opacity-60";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement>,
    BaseFieldProps {}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, id, containerClassName, className, ...props }, ref) => {
    const generatedId = useId();
    const fieldId = id ?? generatedId;
    return (
      <div className={cn("flex flex-col gap-1.5", containerClassName)}>
        {label && (
          <label htmlFor={fieldId} className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={fieldId}
          aria-invalid={Boolean(error)}
          className={cn(CONTROL_BASE, error && "border-[#a63a2b] focus:border-[#a63a2b]", className)}
          {...props}
        />
        {error ? (
          <p className="text-xs text-[#a63a2b]" role="alert">
            {error}
          </p>
        ) : hint ? (
          <p className="text-xs text-olive">{hint}</p>
        ) : null}
      </div>
    );
  }
);
Input.displayName = "Input";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement>,
    BaseFieldProps {}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, hint, id, containerClassName, className, rows = 4, ...props }, ref) => {
    const generatedId = useId();
    const fieldId = id ?? generatedId;
    return (
      <div className={cn("flex flex-col gap-1.5", containerClassName)}>
        {label && (
          <label htmlFor={fieldId} className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={fieldId}
          rows={rows}
          aria-invalid={Boolean(error)}
          className={cn(CONTROL_BASE, "resize-y", error && "border-[#a63a2b]", className)}
          {...props}
        />
        {error ? (
          <p className="text-xs text-[#a63a2b]" role="alert">
            {error}
          </p>
        ) : hint ? (
          <p className="text-xs text-olive">{hint}</p>
        ) : null}
      </div>
    );
  }
);
Textarea.displayName = "Textarea";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement>,
    BaseFieldProps {
  options?: SelectOption[];
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, hint, id, options, children, containerClassName, className, ...props }, ref) => {
    const generatedId = useId();
    const fieldId = id ?? generatedId;
    return (
      <div className={cn("flex flex-col gap-1.5", containerClassName)}>
        {label && (
          <label htmlFor={fieldId} className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={fieldId}
          aria-invalid={Boolean(error)}
          className={cn(CONTROL_BASE, "cursor-pointer", error && "border-[#a63a2b]", className)}
          {...props}
        >
          {options
            ? options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))
            : children}
        </select>
        {error ? (
          <p className="text-xs text-[#a63a2b]" role="alert">
            {error}
          </p>
        ) : hint ? (
          <p className="text-xs text-olive">{hint}</p>
        ) : null}
      </div>
    );
  }
);
Select.displayName = "Select";

export interface DatePickerProps extends Omit<InputProps, "type"> {
  minDate?: string;
  maxDate?: string;
}

export const DatePicker = React.forwardRef<HTMLInputElement, DatePickerProps>(
  ({ minDate, maxDate, ...props }, ref) => {
    return <Input ref={ref} type="date" min={minDate} max={maxDate} {...props} />;
  }
);
DatePicker.displayName = "DatePicker";
