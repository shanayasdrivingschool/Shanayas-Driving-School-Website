import {describe,it,expect} from 'vitest';
import {highlightMarks,safeFeedback} from './markers';
describe('preview-only Yoast marks',()=>{
  it('marks repeated sentences without changing the input or attributes',()=>{
    const html='<p>Long sentence.</p><p>Long sentence.</p><a title="Long sentence.">Link</a>';
    const output=highlightMarks(html,[{original:'Long sentence.',marked:'<mark>Long sentence.</mark>'}]);
    const doc=new DOMParser().parseFromString(output,'text/html');
    expect(doc.querySelectorAll('mark')).toHaveLength(2);expect(doc.querySelector('a')?.title).toBe('Long sentence.');expect(html).not.toContain('<mark>');
    expect(highlightMarks(html,[])).not.toContain('<mark>');
  });
  it('supports source offsets and safely removes hostile feedback and marks',()=>{
    expect(highlightMarks('<p>Sentence.</p>',[{original:'',marked:'',position:{startOffset:3,endOffset:12}}])).toContain('<mark class="yoast-text-mark">Sentence.</mark>');
    const output=highlightMarks('<p>Text</p>',[{original:'Text',marked:'<mark onclick="alert(1)">Text</mark><script>alert(1)</script>'}]);
    expect(output).not.toMatch(/onclick|script/);
    expect(safeFeedback('<a href="javascript:alert(1)">Bad</a><strong>Good</strong>')).toBe('<a>Bad</a><strong>Good</strong>');
  });
  it('renders actual Yoast wrappers while preserving repeated attribute values',()=>{
    const output=highlightMarks('<p>Running <a title="Running">Running</a></p>',[{original:'Running',marked:'<yoastmark class="yoast-text-mark">Running</yoastmark>'}]);
    const doc=new DOMParser().parseFromString(output,'text/html');
    expect(doc.querySelector('a')?.title).toBe('Running');
    expect(doc.querySelectorAll('mark')).toHaveLength(2);
    expect(doc.body.textContent).toBe('Running Running');
  });
});
