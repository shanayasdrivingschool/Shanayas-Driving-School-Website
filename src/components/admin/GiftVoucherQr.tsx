import { useRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { giftLink } from "@/lib/giftVoucherService";

export default function GiftVoucherQr({ code }: { code: string }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const url = giftLink(code);

  function downloadQr() {
    if (!svgRef.current) return;
    let objectUrl: string | undefined;
    const link = document.createElement("a");
    try {
      const svg = new XMLSerializer().serializeToString(svgRef.current);
      objectUrl = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
      link.href = objectUrl;
      link.download = `gift-voucher-${code.slice(-8)}-qr.svg`;
      document.body.appendChild(link);
      link.click();
    } catch {
      toast.error("Could not download the QR code. Please try again.");
    } finally {
      link.remove();
      // Let the browser start reading the file before releasing its object URL.
      if (objectUrl) window.setTimeout(() => URL.revokeObjectURL(objectUrl!), 1000);
    }
  }

  return (
    <div className="flex min-w-0 flex-col items-center gap-3">
      <QRCodeSVG
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        value={url}
        size={240}
        level="M"
        marginSize={4}
        bgColor="#ffffff"
        fgColor="#000000"
        title="Scan to view this gift voucher"
        aria-label="QR code for gift voucher"
        className="h-auto max-w-full rounded-md border border-slate-200"
      />
      <p className="max-w-xs text-center text-sm text-slate-600">
        Scan to open this voucher’s details directly.
      </p>
      <Button type="button" variant="outline" className="min-h-11" onClick={downloadQr}>
        <Download size={16} className="mr-2" aria-hidden="true" />
        Download QR code (SVG)
      </Button>
    </div>
  );
}
