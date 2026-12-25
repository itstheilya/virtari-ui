import { createContext } from "react";

/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * The part of react-hook-form's `useForm()` result that `Form` uses, described by
 * shape so this package never imports the library. `useLocalForm()` returns the
 * same shape for a form that does not need it. The members are loose on purpose:
 * react-hook-form's own generics must stay assignable to them.
 */
export interface FormMethods {
  register?: (name: any, options?: any) => { name: string; onChange: (event: any) => any; onBlur: (event: any) => any; ref: (instance: any) => void };
  watch?: (...args: any[]) => any;
  getValues?: (...args: any[]) => any;
  getFieldState?: (name: any, formState?: any) => FormFieldState;
  formState?: { errors?: any; submitCount?: number; isSubmitting?: boolean; [key: string]: any };
  /** react-hook-form 7.55 and later. Used to re-render a field without waiting for the form's owner. */
  subscribe?: (options: any) => () => void;
  [key: string]: any;
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export interface FormFieldError { type?: string; message?: string }
export interface FormFieldState {
  invalid: boolean;
  isDirty: boolean;
  isTouched: boolean;
  error?: FormFieldError;
}

export const FormMethodsContext = createContext<{ methods: FormMethods } | null>(null);

/** What a scroller offers the forms inside it. */
export interface FormScroll { reveal(node: unknown): void }
export const FormScrollContext = createContext<FormScroll | null>(null);

export interface FormFieldContextValue { name: string }
export const FormFieldContext = createContext<FormFieldContextValue | null>(null);

export interface FormItemContextValue {
  /** Stable id base. The label's `nativeID` derives from it. */
  id: string;
  required: boolean;
  disabled: boolean;
  requiredLabel: string;
  label: string;
  description: string;
  /** Words of a message given as children, when the form state has no error of its own. */
  message: string;
  setLabel(words: string): void;
  setDescription(words: string): void;
  setMessage(words: string): void;
}
export const FormItemContext = createContext<FormItemContextValue | null>(null);
