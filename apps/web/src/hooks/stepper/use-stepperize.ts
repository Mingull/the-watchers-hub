"use client";

import { useState } from "react";
import type { DefinedStep, Step, StepStatus } from "./types";

export function useStepperize<const T extends Step[]>(steps: T) {
	const [currentIndex, setCurrentIndex] = useState(0);
	const [definedSteps, setDefinedSteps] = useState<DefinedStep<T[number]["id"]>[]>(
		steps.map((step, index) => ({ ...step, status: index === currentIndex ? "active" : "pending" })),
	);

	const canNext = currentIndex < steps.length - 1;
	const next = () => {
		const newIndex = Math.min(currentIndex + 1, steps.length - 1);
		setCurrentIndex(newIndex);
		// Update the status of the current and new steps
		setStatus(steps[currentIndex]!.id, "completed");
		setStatus(steps[newIndex]!.id, "active");
	};

	const canPrev = currentIndex > 0;
	const prev = () => {
		const newIndex = Math.max(currentIndex - 1, 0);
		setCurrentIndex(newIndex);
	};

	const goTo = (stepId: T[number]["id"]) => {
		const index = steps.findIndex((step) => step.id === stepId);
		if (index >= 0 && index < steps.length) {
			setCurrentIndex(index);
		}
	};

	const setStatus = (stepId: T[number]["id"], status: StepStatus) => {
		const index = definedSteps.findIndex((step) => step.id === stepId);
		if (index >= 0 && index < definedSteps.length) {
			setDefinedSteps((prev) => {
				return prev.map((step, i) => (i === index ? { ...step, status } : step));
			});
		}
	};

	return {
		index: currentIndex,
		count: definedSteps.length,
		data: definedSteps,
		current: definedSteps[currentIndex],
		canNext,
		next,
		canPrev,
		prev,
		goTo,
		setStatus,
	};
}
