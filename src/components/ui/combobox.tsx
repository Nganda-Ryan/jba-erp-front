"use client";

import { useLayoutEffect, useRef, useState } from "react";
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
  /** Contrôle externe de la recherche (recherche serveur). */
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  onOpenChange?: (open: boolean) => void;
  /** `false` quand le filtrage est fait côté serveur. */
  shouldFilter?: boolean;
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

/** One-line selection: chips that fit, then a +N for the rest. */
function MultipleValue({
  options,
  disabled,
  placeholder,
  onRemove,
}: {
  options: Option[];
  disabled?: boolean;
  placeholder: string;
  onRemove: (id: string) => void;
}) {
  const containerRef = useRef<HTMLSpanElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const [visibleCount, setVisibleCount] = useState(options.length);
  const selectionKey = options.map((option) => `${option.value}:${option.label}`).join("\0");

  useLayoutEffect(() => {
    const container = containerRef.current;
    const measure = measureRef.current;
    if (!container || !measure) return;

    const update = () => {
      const chips = [...measure.querySelectorAll<HTMLElement>("[data-combobox-chip]")];
      const badge = measure.querySelector<HTMLElement>("[data-combobox-overflow]");
      const available = container.clientWidth;
      if (chips.length === 0 || available <= 0) {
        setVisibleCount(chips.length);
        return;
      }
      const gap = Number.parseFloat(getComputedStyle(measure).columnGap) || 0;
      const badgeWidth = badge?.offsetWidth ?? 0;
      let used = 0;
      let fit = chips.length;
      for (let index = 0; index < chips.length; index += 1) {
        const width = chips[index]?.offsetWidth ?? 0;
        const next = used + (used > 0 ? gap : 0) + width;
        const hiddenAfter = chips.length - index - 1;
        const limit = hiddenAfter > 0 ? available - badgeWidth - gap : available;
        if (next > limit) {
          fit = index;
          break;
        }
        used = next;
      }
      if (fit === 0 && chips.length > 0) fit = 1;
      setVisibleCount((current) => (current === fit ? current : fit));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(container);
    return () => observer.disconnect();
  }, [selectionKey]);

  const hiddenCount = Math.max(options.length - visibleCount, 0);

  return (
    <span ref={containerRef} className="relative flex min-w-0 flex-1 items-center">
      <span
        ref={measureRef}
        className="pointer-events-none invisible absolute top-0 left-0 flex w-max gap-1"
        aria-hidden
      >
        {options.map((option) => (
          <ComboboxChip
            key={option.value}
            data-combobox-chip=""
            label={option.label}
            onRemove={() => undefined}
          />
        ))}
        <span
          data-combobox-overflow=""
          className="inline-flex shrink-0 items-center rounded-md bg-muted px-1.5 py-0.5 text-xs font-medium"
        >
          +{Math.max(options.length, 1)}
        </span>
      </span>
      {options.length === 0 ? (
        <span className="truncate text-muted-foreground">{placeholder}</span>
      ) : (
        <span className="flex min-w-0 flex-1 flex-nowrap items-center gap-1 overflow-hidden">
          {options.slice(0, visibleCount).map((option) => (
            <ComboboxChip
              key={option.value}
              label={option.label}
              disabled={disabled}
              className="min-w-0 shrink"
              removeLabel={`Retirer ${option.label}`}
              onRemove={() => onRemove(option.value)}
            />
          ))}
          {hiddenCount > 0 ? (
            <span className="inline-flex shrink-0 items-center rounded-md bg-muted px-1.5 py-0.5 text-xs font-medium text-muted-foreground">
              +{hiddenCount}
            </span>
          ) : null}
        </span>
      )}
    </span>
  );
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
    searchValue,
    onSearchChange,
    onOpenChange,
    shouldFilter = true,
  } = props;
  const multiple = props.multiple === true;
  const [open, setOpen] = useState(false);
  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    onOpenChange?.(next);
  };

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
    handleOpenChange(false);
  };

  const triggerClassName = cn(
    "w-full min-w-0 max-w-full justify-between overflow-hidden font-normal shadow-none text-base md:text-sm",
    multiple && "h-8 items-center overflow-hidden py-0 sm:h-8",
    className,
  );

  const triggerIcon = isLoading ? (
    <Loader2 className="ml-2 h-4 w-4 shrink-0 animate-spin opacity-50" />
  ) : (
    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
  );

  return (
    <Popover open={open} onOpenChange={handleOpenChange} modal>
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
            <MultipleValue
              options={selectedOptions}
              disabled={disabled}
              placeholder={placeholder}
              onRemove={toggleId}
            />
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
              title={singleSelected ? singleSelected.label : undefined}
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
          shouldFilter={shouldFilter}
          filter={(itemValue, search, keywords) => {
            const q = search.trim().toLowerCase();
            if (!q) return 1;
            const haystack = [itemValue, ...(keywords ?? [])]
              .join(" ")
              .toLowerCase();
            return haystack.includes(q) ? 1 : 0;
          }}
        >
          <CommandInput
            placeholder="Rechercher..."
            className="h-9"
            value={searchValue}
            onValueChange={onSearchChange}
          />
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
