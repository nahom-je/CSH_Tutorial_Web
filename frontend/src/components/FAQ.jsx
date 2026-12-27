// src/components/FAQ.jsx
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQS = [
  {
    q: "How long does it take to get access after I pay?",
    a: "Approval usually happens within a few hours on business days (Mon–Fri, 8am–8pm Addis Ababa time). On weekends or public holidays it may take up to 24 hours. You will receive your access links automatically through the Telegram bot once your payment is confirmed.",
  },
  {
    q: "What is the refund policy?",
    a: "If your payment is not verified within 48 hours of sending the screenshot, contact @Umeribnukedir and we will either approve or fully refund you. Once access has been delivered, refunds are not available since the digital content has been accessed.",
  },
  {
    q: "What if I sent the wrong amount?",
    a: "Contact @Umeribnukedir immediately with your order code and a screenshot of the transaction. Do not send a new payment until you hear back. We will guide you on how to resolve the difference.",
  },
  {
    q: "How do I contact support?",
    a: "Message @Umeribnukedir directly on Telegram at any time. You can also use the 'Contact @Umeribnukedir' button in the bot. We aim to respond within a few hours.",
  },
  {
    q: "Can I buy Semester 1 now and Semester 2 later?",
    a: "Yes! Currently, registration is open for Semester 1 (399 ETB). Semester 2 courses are being prepared and will be announced as soon as they are ready.",
  },
  {
    q: "Will the materials expire?",
    a: "The Telegram invite links you receive expire after 48 hours, so join the channel promptly. Once you have joined, you will have permanent access to all materials posted there.",
  },
  {
    q: "I am not a freshman yet. Can I still buy?",
    a: "The bot will ask if you are a Year 1 student. If not, it will ask if you want to be notified when we add courses for higher years. You are welcome to purchase if you want to preview or prepare ahead.",
  },
];

export default function FAQ() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="border-b border-border bg-background py-14 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Badge
          variant="outline"
          className="mb-4 h-auto rounded-full border-[#C5D4EE] bg-[var(--primary-light)] px-3.5 py-1 text-xs font-bold text-primary"
        >
          ❓ FAQ
        </Badge>
        <h2
          id="faq-heading"
          className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl"
        >
          Frequently asked{" "}
          <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            questions
          </span>
        </h2>
        <p className="mt-3 max-w-2xl text-base text-muted-foreground">
          Can't find your answer? Message @Umeribnukedir directly on Telegram.
        </p>

        <Accordion className="mt-8 max-w-3xl gap-3">
          {FAQS.map((item, i) => (
            <AccordionItem
              key={item.q}
              value={`faq-${i}`}
              className="rounded-xl border border-border bg-card px-5 shadow-xs"
            >
              <AccordionTrigger className="py-4 text-left font-[var(--font-sans)] text-sm font-bold text-foreground hover:no-underline sm:text-base">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="pb-4 text-sm leading-relaxed text-muted-foreground">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
