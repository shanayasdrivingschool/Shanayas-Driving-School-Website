import { render, cleanup } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { extractRenderedContent } from '@/lib/seo/capture';
afterEach(() => { cleanup(); window.history.replaceState({}, '', '/'); });
it('includes every collapsed FAQ answer during capture, while preserving ordinary accordion behaviour', () => {
  const Page = () => <div id="root"><main><h1>Questions about parking practice</h1><Accordion type="single" collapsible>{['First answer with useful details.', 'Second answer with different details.'].map((answer, i) => <AccordionItem value={String(i)} key={answer}><AccordionTrigger>Question {i}</AccordionTrigger><AccordionContent>{answer}</AccordionContent></AccordionItem>)}</Accordion></main></div>;
  const view = render(<Page />);
  expect(view.queryByText('Second answer with different details.')).not.toBeInTheDocument();
  window.history.replaceState({}, '', '/?seo_capture=1'); view.rerender(<Page />);
  const result = extractRenderedContent(document, window.location.origin);
  expect(result.html).toContain('First answer with useful details.');
  expect(result.html).toContain('Second answer with different details.');
  expect(result.html).toContain('Question 0');
});
