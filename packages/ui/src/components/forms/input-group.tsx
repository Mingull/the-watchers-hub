import { FormBase, FormControlProps } from "@mingull/ui/c/forms/base";
import { InputGroup, InputGroupInput } from "@mingull/ui/c/input-group";
import { useFieldContext } from "@mingull/ui/hooks/forms";
import { ComponentProps } from "react";

export function FormInputGroup({ label, description, children, ...props }: FormControlProps & ComponentProps<"input">) {
	const field = useFieldContext<string>();

	return (
		<FormBase label={label} description={description}>
			{(isInvalid) => (
				<InputGroup>
					<InputGroupInput
						id={field.name}
						name={field.name}
						value={field.state.value}
						onBlur={field.handleBlur}
						onChange={(e) => field.handleChange(e.target.value)}
						aria-invalid={isInvalid}
						{...props}
					/>
					{children}
				</InputGroup>
			)}
		</FormBase>
	);
}
