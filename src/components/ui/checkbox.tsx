"use client";

import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { Check } from "lucide-react";

import { cn } from "@/lib/cn";

interface CheckboxProps {
  checked: boolean;
  onCheckedChange: (marcado: boolean) => void;
  label: string;
  id?: string;
}

export function Checkbox({ checked, onCheckedChange, label, id }: CheckboxProps) {
  return (
    <div className="flex items-center gap-2">
      <CheckboxPrimitive.Root
        id={id}
        checked={checked}
        onCheckedChange={(valor) => onCheckedChange(valor === true)}
        className={cn(
          "flex h-5 w-5 items-center justify-center rounded-md border border-border-strong bg-surface",
          "data-[state=checked]:border-primary data-[state=checked]:bg-primary"
        )}
      >
        <CheckboxPrimitive.Indicator className="text-primary-fg">
          <Check className="h-3.5 w-3.5" strokeWidth={3} />
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
      {id ? (
        <label htmlFor={id} className="text-sm text-fg">
          {label}
        </label>
      ) : null}
    </div>
  );
}
