const factSentences = new Intl.Segmenter('en', { granularity: 'sentence' });

function formatFact(fact) {
  const content = document.createDocumentFragment();
  const markup = (fact ?? '').replace(/#([^#<>\r\n]+)#/g, "<span class='important'>$1</span>");
  let parent = content;
  for (const part of markup.split(/(<strong>|<span class='important'>|<\/strong>|<\/span>)/)) {
    if (part === '<strong>' || part === "<span class='important'>") {
      const element = document.createElement(part === '<strong>' ? 'strong' : 'span');
      if (element.localName === 'span') element.className = 'important';
      parent.append(element);
      parent = element;
    } else if (part === `</${parent.localName}>`) {
      parent = parent.parentNode;
    } else {
      parent.append(part);
    }
  }
  const first = factSentences.segment(content.textContent)[Symbol.iterator]().next().value;
  let remaining = first?.segment.trimEnd().length ?? 0;
  if (remaining > 0) {
    const textNodes = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
    let end = textNodes.nextNode();
    while (remaining > end.length) {
      remaining -= end.length;
      end = textNodes.nextNode();
    }
    const firstSentence = document.createRange();
    firstSentence.setStart(content, 0);
    firstSentence.setEnd(end, remaining);
    const highlight = document.createElement('span');
    highlight.className = 'important fact-opening';
    highlight.textContent = firstSentence.toString();
    firstSentence.deleteContents();
    content.prepend(highlight);
  }
  return content;
}
