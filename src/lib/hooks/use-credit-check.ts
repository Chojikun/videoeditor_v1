"use client"

import { useState, useCallback } from "react"
import { checkCreditsForOperation, type OperationType } from "@/lib/utils/credit-operations"

interface CreditCheckState {
  hasEnough: boolean;
  available: number;
  required: number;
  shortfall: number;
  loading: boolean;
  error: string | null;
}

/**
 * Custom hook for checking credit availability before operations
 * 
 * Usage:
 * const creditCheck = useCreditCheck('text-to-video');
 * 
 * await creditCheck.check(); // Check credits before operation
 * if (!creditCheck.hasEnough) {
 *   // Show insufficient credits UI
 * }
 */
export function useCreditCheck(operationType: OperationType, numberOfPrompts: number = 1) {
  const [state, setState] = useState<CreditCheckState>({
    hasEnough: true,
    available: 0,
    required: 0,
    shortfall: 0,
    loading: false,
    error: null,
  });

  const check = useCallback(async (prompts: number = numberOfPrompts) => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const result = await checkCreditsForOperation(operationType, prompts);
      
      setState({
        hasEnough: result.hasEnough,
        available: result.available,
        required: result.required,
        shortfall: result.shortfall,
        loading: false,
        error: null,
      });

      return result.hasEnough;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to check credits";
      
      setState({
        hasEnough: false,
        available: 0,
        required: 0,
        shortfall: 0,
        loading: false,
        error: errorMessage,
      });

      return false;
    }
  }, [operationType, numberOfPrompts]);

  return {
    ...state,
    check,
  };
}

