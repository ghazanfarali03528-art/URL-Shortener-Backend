"use client";

import * as React from "react";
import { DownloadIcon, QrCodeIcon, ShareIcon } from "lucide-react";
import QRCode from "react-qr-code";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export function QrCodeButton({
  value,
  label = "Show QR code",
  variant = "ghost",
  size = "icon-sm",
  showLabel = false,
  className,
}) {
  const qrRef = React.useRef(null);

  function makePngBlob() {
    return new Promise((resolve, reject) => {
      const svg = qrRef.current?.querySelector("svg");
      if (!svg) return reject(new Error("missing svg"));
      const xml = new XMLSerializer().serializeToString(svg);
      const blob = new Blob([xml], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, 512, 512);
        ctx.drawImage(img, 36, 36, 440, 440);
        URL.revokeObjectURL(url);
        canvas.toBlob((png) => (png ? resolve(png) : reject(new Error("png failed"))), "image/png");
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("image failed"));
      };
      img.src = url;
    });
  }

  async function handleDownload() {
    try {
      const blob = await makePngBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.download = "snip-qr.png";
      a.href = url;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("QR code downloaded");
    } catch {
      toast.error("Could not download QR code");
    }
  }

  async function handleShare() {
    try {
      const blob = await makePngBlob();
      const file = new File([blob], "snip-qr.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "snip QR code", text: value });
        return;
      }
      if (navigator.share) {
        await navigator.share({ title: "snip QR code", url: value });
        return;
      }
      await navigator.clipboard.writeText(value);
      toast.success("Link copied");
    } catch (error) {
      if (error?.name !== "AbortError") toast.error("Could not share QR code");
    }
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant={variant}
          size={size}
          aria-label={label}
          title={label}
          className={cn(
            "shrink-0",
            variant === "ghost" && "text-muted-foreground hover:text-foreground",
            className
          )}
        >
          <QrCodeIcon aria-hidden="true" />
          {showLabel ? <span>{label}</span> : null}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>QR code</DialogTitle>
          <DialogDescription className="truncate font-mono text-xs">{value}</DialogDescription>
        </DialogHeader>
        <div ref={qrRef} className="mx-auto w-full max-w-[220px] rounded-2xl bg-white p-4 ring-1 ring-foreground/10">
          <QRCode value={value} size={188} style={{ height: "auto", maxWidth: "100%", width: "100%" }} viewBox="0 0 256 256" />
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <Button type="button" variant="outline" onClick={handleDownload}>
            <DownloadIcon data-icon="inline-start" aria-hidden="true" />
            Download PNG
          </Button>
          <Button type="button" variant="outline" onClick={handleShare}>
            <ShareIcon data-icon="inline-start" aria-hidden="true" />
            Share
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
