import { type Control, type FieldPath, type FieldValues, useController } from 'react-hook-form';

import { Field, type FieldProps } from '@/components/ui/field';

type FormFieldProps<Values extends FieldValues> = FieldProps & {
  control: Control<Values>;
  name: FieldPath<Values>;
};

/** A kit `Field` connected to React Hook Form. */
export function FormField<Values extends FieldValues>({
  control,
  name,
  ...props
}: FormFieldProps<Values>) {
  const { field, fieldState } = useController({ control, name });

  return (
    <Field
      // The line under the text runs on to the edge of the screen, as in the design.
      className="-me-8"
      error={fieldState.error?.message}
      onBlur={field.onBlur}
      onChangeText={field.onChange}
      ref={field.ref}
      value={field.value}
      {...props}
    />
  );
}
