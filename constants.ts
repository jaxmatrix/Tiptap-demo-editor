import { Reference } from './types';

export const MOCK_REFERENCES: Reference[] = [
  {
    id: 1,
    title: "React Documentation",
    url: "https://react.dev",
    sourceName: "React",
    author: "Meta Open Source",
    year: 2024
  },
  {
    id: 2,
    title: "Tiptap Headless Wrapper",
    url: "https://tiptap.dev",
    sourceName: "Tiptap",
    author: "Ubermetrics",
    year: 2023
  },
  {
    id: 3,
    title: "Tailwind CSS - Rapidly build modern websites",
    url: "https://tailwindcss.com",
    sourceName: "Tailwind Labs",
    author: "Adam Wathan",
    year: 2023
  },
  {
    id: 4,
    title: "Google Gemini API Overview",
    url: "https://ai.google.dev",
    sourceName: "Google AI",
    author: "Google",
    year: 2024
  },
  {
    id: 5,
    title: "MDN Web Docs: HTML5",
    url: "https://developer.mozilla.org",
    sourceName: "MDN",
    author: "Mozilla",
    year: 2024
  }
];

export const INITIAL_CONTENT = `
<h1>The Future of Web Editing</h1>
<p>
  Modern web development relies heavily on component-based architectures. React has established itself as a dominant force in this space [1]. 
  However, building rich text editors requires specialized tools. Tiptap provides a headless wrapper around ProseMirror, allowing for complete design control [2].
</p>
<p>
  When combined with utility-first CSS frameworks like Tailwind [3], developers can build rapid, responsive interfaces.
  Furthermore, integrating AI capabilities using the Gemini API [4] allows for semantic understanding of content, enabling features like auto-summarization and smart citations [1, 2, 4].
</p>
<p>
  Try adding a citation yourself! Just type a bracket followed by a number, like [5] or multiple numbers like [3, 5].
</p>
`;
