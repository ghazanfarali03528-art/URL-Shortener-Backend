import { SectionHeading } from "@/components/shared/section-heading";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { faqs } from "@/lib/demo-data";

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-24 py-20 sm:py-24 lg:py-28">
      <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 lg:px-8">
        <SectionHeading title="Common questions." align="center" className="mb-10" />

        <Accordion type="single" collapsible className="w-full">
          {faqs.map((faq, index) => (
            <AccordionItem
              key={faq.question}
              value={`item-${index}`}
              className="border-b border-border/70 last:border-b-0"
            >
              <AccordionTrigger className="py-5 text-base font-medium hover:no-underline">
                <span className="flex-1 text-center">{faq.question}</span>
              </AccordionTrigger>
              <AccordionContent className="pb-5 text-center text-sm leading-relaxed text-muted-foreground">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
