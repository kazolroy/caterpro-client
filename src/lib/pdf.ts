import { jsPDF } from "jspdf";
import type { Booking } from "./types";
import { date, label, paymentLabel } from "./format";

export function downloadQuotation(b: Booking) {
  const pdf = new jsPDF();
  let y = 20;
  const line = (text: string, size = 11, gap = 7) => {
    pdf.setFontSize(size);
    for (const part of pdf.splitTextToSize(text, 180) as string[]) {
      if (y > 280) { pdf.addPage(); y = 20; }
      pdf.text(part, 15, y);
      y += gap;
    }
  };
  pdf.setTextColor(20, 67, 47);
  line("CaterPro - Catering Quotation", 20, 12);
  pdf.setTextColor(30, 30, 30);
  line(`Reference: ${b.code}    Status: ${label(b.status)}    Payment: ${paymentLabel(b).replace("·", "-")}`);
  line(`Customer: ${b.customer?.name ?? ""} (${b.contactPhone})`);
  line(`Caterer: ${b.manager?.businessName ?? b.manager?.name ?? ""}`);
  line(`Event: ${b.eventType} on ${date(b.eventDate)} at ${b.eventTime}`);
  line(`Location: ${b.location}`);
  y += 4;
  line(`Package: ${b.packageSnapshot.name}`, 14, 9);
  b.packageSnapshot.menuItems.forEach((m) => line(`  - ${m.name} (${m.category})`));
  y += 4;
  line(`Price per person: BDT ${b.packageSnapshot.pricePerPerson.toLocaleString()}`);
  line(`Guests: ${b.guestCount}`);
  line(`Total amount: BDT ${b.totalAmount.toLocaleString()}`, 15, 10);
  line("Payable in full after the event is completed.", 9);
  pdf.save(`CaterPro-${b.code}.pdf`);
}
