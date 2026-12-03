export type Step<T extends string = string> = {
	id: T;
	title: string;
	subtitle?: string;
};

export type StepStatus = "pending" | "active" | "completed";

export type DefinedStep<T extends string = string> = Step<T> & {
	status: StepStatus;
};
