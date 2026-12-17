"use client";

import { useState } from "react";
import { Check, ChevronsUpDown, Loader2 } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { ComboboxChip } from "@/components/ui/combobox-chip";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export interface Option {
  label: string;
  value: string;
  disabled?: boolean;
  keywords?: string[];
}

type ComboboxBaseProps = {
  options: Option[];
  placeholder?: string;
  emptyMessage?: string;
  className?: string;
  popoverClassName?: string;
  disabled?: boolean;
  isLoading?: boolean;
};

export type ComboboxSingleProps = ComboboxBaseProps & {
  multiple?: false;
  value?: string | null;
  onChange: (value: string) => void;
};

export type ComboboxMultipleProps = ComboboxBaseProps & {
  multiple: true;
  value?: string[];
  onChange: (value: string[]) => void;
};

export type ComboboxProps = ComboboxSingleProps | ComboboxMultipleProps;

function selectedIdsFromValue(
  value: string | string[] | null | undefined,
  multiple: boolean,
): string[] {
  if (multiple) {
    return Array.isArray(value) ? value.filter(Boolean) : [];
  }
  return typeof value === "string" && value ? [value] : [];
}

export function Combobox(props: ComboboxProps) {
  const {
    options,
    placeholder = "Sélectionner...",
    emptyMessage = "Aucun résultat trouvé.",
    value,
    className,
    popoverClassName,
    disabled,
    isLoading = false,
  } = props;
  const multiple = props.multiple === true;
  const [open, setOpen] = useState(false);

  const selectedIds = selectedIdsFromValue(value, multiple);
  const selectedSet = new Set(selectedIds);
  const selectedOptions = selectedIds
    .map((id) => options.find((opt) => opt.value === id))
    .filter((opt): opt is Option => Boolean(opt));
  const singleSelected = !multiple ? selectedOptions[0] : undefined;

  const emitChange = (nextIds: string[]) => {
    if (multiple) {
      props.onChange(nextIds);
      return;
    }
    props.onChange(nextIds[0] ?? "");
  };

  const toggleId = (id: string) => {
    if (multiple) {
      emitChange(
        selectedSet.has(id)
          ? selectedIds.filter((item) => item !== id)
          : [...selectedIds, id],
      );
      return;
    }
    emitChange([id]);
    setOpen(false);
  };

  const triggerClassName = cn(
    "w-full min-w-0 max-w-full justify-between overflow-hidden font-normal shadow-none text-base md:text-sm",
    multiple && "h-auto min-h-9 items-start whitespace-normal py-1.5",
    className,
  );

  const triggerIcon = isLoading ? (
    <Loader2 className="ml-2 h-4 w-4 shrink-0 animate-spin opacity-50" />
  ) : (
    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
  );

  return (
    <Popover open={open} onOpenChange={setOpen} modal>
      <PopoverTrigger asChild disabled={disabled}>
        {multiple ? (
          <div
            role="combobox"
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-multiselectable
            aria-disabled={disabled || undefined}
            tabIndex={disabled ? -1 : 0}
            className={cn(
              buttonVariants({ variant: "outline" }),
              "cursor-pointer",
              disabled && "pointer-events-none opacity-50",
              triggerClassName,
            )}
            onKeyDown={(event) => {
              if (disabled) return;
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                setOpen((current) => !current);
              }
            }}
          >
            <span className="flex min-w-0 flex-1 flex-wrap items-center gap-1 text-left font-normal">
              {selectedOptions.length > 0 ? (
                selectedOptions.map((option) => (
                  <ComboboxChip
                    key={option.value}
                    label={option.label}
                    disabled={disabled}
                    removeLabel={`Retirer ${option.label}`}
                    onRemove={() => toggleId(option.value)}
                  />
                ))
              ) : (
                <span className="text-muted-foreground">{placeholder}</span>
              )}
            </span>
            {triggerIcon}
          </div>
        ) : (
          <Button
            variant="outline"
            type="button"
            role="combobox"
            aria-expanded={open}
            disabled={disabled}
            className={triggerClassName}
          >
            <span
              className={cn(
                "min-w-0 flex-1 truncate text-left font-normal",
                !singleSelected && "text-muted-foreground",
              )}
            >
              {singleSelected ? singleSelected.label : placeholder}
            </span>
            {triggerIcon}
          </Button>
        )}
      </PopoverTrigger>

      <PopoverContent
        align="start"
        style={{ width: "var(--radix-popover-trigger-width)" }}
        className={cn("z-[100010] max-w-none p-0", popoverClassName)}
        onOpenAutoFocus={(event) => event.preventDefault()}
        onWheel={(event) => event.stopPropagation()}
        onTouchMove={(event) => event.stopPropagation()}
      >
        <Command
          className="h-auto"
          shouldFilter
          filter={(itemValue, search, keywords) => {
            const q = search.trim().toLowerCase();
            if (!q) return 1;
            const haystack = [itemValue, ...(keywords ?? [])]
              .join(" ")
              .toLowerCase();
            return haystack.includes(q) ? 1 : 0;
          }}
        >
          <CommandInput placeholder="Rechercher..." className="h-9" />
          <CommandList
            className="max-h-[min(28rem,70vh)] overflow-y-auto overscroll-contain"
            onWheel={(event) => event.stopPropagation()}
          >
            {isLoading ? (
              <div className="flex items-center justify-center py-6 text-sm text-muted-foreground">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              </div>
            ) : (
              <>
                <CommandEmpty>{emptyMessage}</CommandEmpty>
                <CommandGroup>
                  {options.map((option, index) => {
                    const isSelected = selectedSet.has(option.value);
                    return (
                      <CommandItem
                        key={option.value || `empty-${index}`}
                        value={`${option.label} ${option.value}`}
                        keywords={[
                          option.value,
                          option.label,
                          ...(option.keywords ?? []),
                        ]}
                        disabled={option.disabled}
                        onSelect={() => {
                          if (option.disabled) return;
                          toggleId(option.value);
                        }}
                        className={cn(
                          "min-w-0 items-center font-normal",
                          option.disabled ? "cursor-not-allowed opacity-50" : null,
                        )}
                      >
                        <span
                          className="min-w-0 flex-1 truncate font-normal"
                          title={option.label}
                        >
                          {option.label}
                        </span>
                        <Check
                          className={cn(
                            "ml-auto h-4 w-4 shrink-0",
                            isSelected ? "opacity-100" : "opacity-0",
                          )}
                        />
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
