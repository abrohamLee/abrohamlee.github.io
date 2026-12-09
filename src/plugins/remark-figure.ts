// Turns a paragraph that holds only an image (optionally wrapped in a link) into
// <figure class="fig"> with a numbered caption taken from the image's alt text.
// The label text itself ("FIGURE 1" / "图 1") comes from CSS, keyed on data-fig.
import type { Root, Paragraph, Image, ImageReference, RootContent } from 'mdast';

type Node = { type: string; children?: Node[]; [key: string]: unknown };

function soleImage(p: Paragraph): Image | ImageReference | undefined {
  const kids = p.children.filter((c) => !(c.type === 'text' && !c.value.trim()));
  if (kids.length !== 1) return undefined;
  const only = kids[0];
  const isImage = (n: { type: string }): n is Image | ImageReference => n.type === 'image' || n.type === 'imageReference';
  if (isImage(only)) return only;
  if (only.type === 'link' && only.children.length === 1 && isImage(only.children[0])) return only.children[0];
  return undefined;
}

export function remarkFigure() {
  return (tree: Root) => {
    let n = 0;
    const walk = (parent: Node) => {
      parent.children?.forEach((child, i) => {
        if (child.type === 'paragraph') {
          const img = soleImage(child as unknown as Paragraph);
          if (img) {
            n += 1;
            const caption: Node[] = [{ type: 'figLabel', data: { hName: 'b', hProperties: { 'data-fig': String(n) } }, children: [] }];
            if (img.alt) caption.push({ type: 'figText', data: { hName: 'span' }, children: [{ type: 'text', value: img.alt }] });
            parent.children![i] = {
              type: 'figure',
              data: { hName: 'figure', hProperties: { className: ['fig'] } },
              children: [...(child.children as Node[]).filter((c) => c.type !== 'text'), { type: 'figcaption', data: { hName: 'figcaption' }, children: caption }],
            };
            return;
          }
        }
        walk(child);
      });
    };
    walk(tree as unknown as Node);
    return tree as unknown as { type: 'root'; children: RootContent[] };
  };
}
