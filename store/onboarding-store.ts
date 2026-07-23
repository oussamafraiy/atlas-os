'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface OnboardingState {
  completed: boolean;
  currentStep: number;
  welcomeDone: boolean;
  projectDone: boolean;
  roadmapDone: boolean;
  knowledgeDone: boolean;
  demoLoaded: boolean;

  setStep: (step: number) => void;
  completeWelcome: () => void;
  completeProject: () => void;
  completeRoadmap: () => void;
  completeKnowledge: () => void;
  setDemoLoaded: (v: boolean) => void;
  finish: () => void;
  reset: () => void;
}

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      completed: false,
      currentStep: 0,
      welcomeDone: false,
      projectDone: false,
      roadmapDone: false,
      knowledgeDone: false,
      demoLoaded: false,

      setStep: (step) => set({ currentStep: step }),
      completeWelcome: () => set({ welcomeDone: true, currentStep: 1 }),
      completeProject: () => set({ projectDone: true, currentStep: 2 }),
      completeRoadmap: () => set({ roadmapDone: true, currentStep: 3 }),
      completeKnowledge: () => set({ knowledgeDone: true, currentStep: 4 }),
      setDemoLoaded: (v) => set({ demoLoaded: v }),
      finish: () => set({ completed: true, currentStep: -1 }),
      reset: () => set({
        completed: false, currentStep: 0, welcomeDone: false,
        projectDone: false, roadmapDone: false, knowledgeDone: false, demoLoaded: false,
      }),
    }),
    { name: 'atlas-onboarding' }
  )
);
