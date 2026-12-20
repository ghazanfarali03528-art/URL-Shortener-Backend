"use client";

import * as React from "react";
import { CheckIcon, CopyIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function CopyLinkButton({
  value,
  label = "Copy short link",
  variant = "ghost",
  size = "icon-sm",
  showLabel = false,
  className,
}) {
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    if (!copied) return undefined;
    const timeout = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timeout);
  }, [copied]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success("Copied to clipboard", { description: value });
    } catch {
      toast.error("Couldn't copy automatically", {
        description: "Select the link and copy it manually.",
      });
    }
  }

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      onClick={handleCopy}
      aria-label={label}
      title={label}
      className={cn(
        "shrink-0",
        variant === "ghost" && "text-muted-foreground hover:text-foreground",
        className
      )}
    >
      {copied ? (
        <CheckIcon aria-hidden="true" />
      ) : (
        <CopyIcon aria-hidden="true" />
      )}
      {showLabel ? <span>{copied ? "Copied" : label}</span> : null}
    </Button>
  );
}
